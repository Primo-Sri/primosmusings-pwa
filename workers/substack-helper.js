// Primosmusings Substack helper (Cloudflare Worker "primosmusings-substack").
// A phone can't read Substack directly (no CORS), and Substack blocks GitHub's servers,
// so this small helper reads Primo's Substack feed and passes it on.
// It only ever reads primosmusings.substack.com/feed (the newest 20 posts):
//   /latest   those posts, tidied up as JSON, for the app
//   /feed     the feed itself, for the GitHub job that keeps substack.json up to date
// (Substack's full post list answers Cloudflare with "Too Many Requests", so only the feed is used.)
// The master copy of this code is workers/substack-helper.js in the primosmusings-pwa repo.

const FEED = 'https://primosmusings.substack.com/feed';
const CACHE_SECONDS = 300;  // ask Substack at most once every 5 minutes

// A small square picture for the list, made by Substack's own image service.
function thumbnail(coverUrl) {
  if (!coverUrl) return '';
  const match = coverUrl.match(/\/image\/fetch\/[^/]*\/(https?%3A.*)$/i);
  const original = match ? match[1] : encodeURIComponent(coverUrl);
  return `https://substackcdn.com/image/fetch/w_160,h_160,c_fill,g_north,f_auto,q_auto:good/${original}`;
}

function decodeEntities(text) {
  return text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'");
}

function postsFromFeed(xml) {
  const field = (item, tag) => {
    const m = item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`));
    return m ? decodeEntities(m[1].trim()) : '';
  };
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
    title: field(item, 'title'),
    subtitle: field(item, 'description'),
    date: new Date(field(item, 'pubDate')).toISOString(),
    url: field(item, 'link'),
    image: thumbnail((item.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1] || ''),
  })).filter(p => p.title && p.url);
}

// Substack sometimes answers "Too Many Requests" (429), because many Cloudflare
// helpers share the same addresses. Trying again a moment later almost always works.
async function readFeed() {
  let res;
  for (let attempt = 1; attempt <= 3; attempt++) {
    res = await fetch(FEED, {
      headers: {
        'User-Agent': 'PrimosmusingsApp/1.0 (+https://primosmusings.web.app)',
        'Accept': 'application/rss+xml, application/xml, */*',
      },
      cf: { cacheTtlByStatus: { '200-299': CACHE_SECONDS, '400-599': 0 }, cacheEverything: true },
    });
    if (res.ok) return res;
    if (attempt < 3) await new Promise(done => setTimeout(done, attempt * 700));
  }
  return res;
}

function reply(body, status, type) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': type,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': status === 200 ? `public, max-age=${CACHE_SECONDS}` : 'no-store',
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/latest' && url.pathname !== '/feed') {
      return reply('Primosmusings Substack helper. Try /latest', 404, 'text/plain');
    }
    try {
      const res = await readFeed();
      if (!res.ok) return reply(JSON.stringify({ error: `Substack answered ${res.status}` }), 502, 'application/json');
      const xml = await res.text();
      if (url.pathname === '/feed') return reply(xml, 200, 'application/rss+xml; charset=utf-8');
      return reply(JSON.stringify({ updated: new Date().toISOString(), posts: postsFromFeed(xml) }), 200, 'application/json');
    } catch (e) {
      return reply(JSON.stringify({ error: String(e) }), 502, 'application/json');
    }
  },
};
