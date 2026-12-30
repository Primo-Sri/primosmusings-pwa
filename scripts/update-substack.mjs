// Builds substack.json: every post on Primo's Substack, newest first.
// The app reads it for Bites → All posts and for the "Read the newsletter" buttons.
// Run by .github/workflows/substack-refresh.yml every 2 hours. Safe to run by hand:
//   node scripts/update-substack.mjs
//
// Substack doesn't let the app read its feed from a phone (no CORS), so this job
// saves the list into the site instead.
//   On this PC it reads Substack's full post list (every post).
//   On GitHub, Substack refuses, so it reads the feed (newest 20) through our Cloudflare
//   helper and adds any new posts to the saved list.
// It only rewrites the file when the list of posts actually changed.

import { readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://primosmusings.substack.com';
const OUT_FILE = new URL('../substack.json', import.meta.url);
const MAX_PAGES = 300;  // 12 posts a page, so room for 3,600 posts
// Substack turns away requests that don't look like a browser (HTTP 403), so say what a browser says.
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'Accept': 'application/json, application/rss+xml, text/xml;q=0.9, */*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

// A small square picture for the list, made by Substack's own image service.
function thumbnail(coverUrl) {
  if (!coverUrl) return '';
  // Substack's cover links look like .../image/fetch/<settings>/<original address>.
  const match = coverUrl.match(/\/image\/fetch\/[^/]*\/(https?%3A.*)$/i);
  const original = match ? match[1] : encodeURIComponent(coverUrl);
  return `https://substackcdn.com/image/fetch/w_160,h_160,c_fill,g_north,f_auto,q_auto:good/${original}`;
}

function cleanPost(post) {
  return {
    title: (post.title || '').trim(),
    subtitle: (post.subtitle || post.description || '').trim(),
    date: post.post_date,
    url: post.canonical_url || `${SITE}/p/${post.slug}`,
    image: thumbnail(post.cover_image),
  };
}

// Every post, page by page. Each page says where the next one starts (nextCursor).
async function fromArchive() {
  const posts = [];
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const address = `${SITE}/api/v1/archive?sort=new&limit=12` + (cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');
    const res = await fetch(address, { headers: HEADERS });
    if (!res.ok) throw new Error(`archive page ${page + 1}: HTTP ${res.status}`);
    const data = await res.json();
    const batch = Array.isArray(data) ? data : (data.posts || []);
    posts.push(...batch);
    cursor = Array.isArray(data) ? null : data.nextCursor;
    if (!cursor || !batch.length) break;
  }
  return posts.map(cleanPost);
}

// Where to read the RSS feed. Substack blocks GitHub's servers, so on GitHub the feed is
// read through our Cloudflare helper (code: workers/substack-helper.js). Substack sometimes
// tells Cloudflare "Too Many Requests" for a few minutes, so the helper is tried several
// times, waiting longer each time (about 2½ minutes in all).
const HELPER_FEED = 'https://primosmusings-substack.primosmusings.workers.dev/feed';
const FEED_TRIES = [
  { address: `${SITE}/feed`, waitFirst: 0 },
  { address: HELPER_FEED, waitFirst: 0 },
  { address: HELPER_FEED, waitFirst: 20 },
  { address: HELPER_FEED, waitFirst: 45 },
  { address: HELPER_FEED, waitFirst: 90 },
];
const STALE_DAYS = 3;  // Primo posts daily, so no new post for this long means something's wrong

function decodeEntities(text) {
  return text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'");
}

async function readFeedXml() {
  const problems = [];
  for (const { address, waitFirst } of FEED_TRIES) {
    if (waitFirst) {
      console.log(`Waiting ${waitFirst}s before trying the helper again…`);
      await new Promise(done => setTimeout(done, waitFirst * 1000));
    }
    try {
      const res = await fetch(address, { headers: HEADERS });
      if (res.ok) {
        console.log(`Read the feed from ${address}`);
        return res.text();
      }
      problems.push(`${address}: HTTP ${res.status}`);
    } catch (e) {
      problems.push(`${address}: ${e.message}`);
    }
  }
  throw new Error(`feed: ${problems.join('; ')}`);
}

// Backup: the public RSS feed only has the latest 20 posts, so it's merged with the saved list.
async function fromFeed() {
  const xml = await readFeedXml();
  const field = (item, tag) => {
    const m = item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`));
    return m ? decodeEntities(m[1].trim()) : '';
  };
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const image = (item.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1] || '';
    return {
      title: field(item, 'title'),
      subtitle: field(item, 'description'),
      date: new Date(field(item, 'pubDate')).toISOString(),
      url: field(item, 'link'),
      image: thumbnail(image),
    };
  });
}

async function readSaved() {
  try {
    const saved = JSON.parse(await readFile(OUT_FILE, 'utf8'));
    return Array.isArray(saved.posts) ? saved.posts : [];
  } catch (e) {
    return [];
  }
}

const saved = await readSaved();
let fresh = [];
let complete = false;  // true when we read the whole archive, not just the latest 20
try {
  if (process.env.SUBSTACK_FEED_ONLY) throw new Error('feed-only test run');
  fresh = await fromArchive();
  complete = true;
  console.log(`Read ${fresh.length} posts from the Substack archive.`);
} catch (e) {
  console.log(`The archive didn't answer (${e.message}). Using the RSS feed instead.`);
  try {
    fresh = await fromFeed();
  } catch (feedError) {
    // Usually Substack refusing Cloudflare for a while. The feed holds the newest 20 posts,
    // so the next run (2 hours later) picks up anything missed. Only fail (which emails Primo)
    // when the saved list has also gone stale, because then something is really wrong.
    const newest = saved.length ? Math.max(...saved.map(p => Date.parse(p.date) || 0)) : 0;
    const daysOld = (Date.now() - newest) / 86400000;
    if (daysOld < STALE_DAYS) {
      console.log(`::warning::Couldn't read Substack this time (${feedError.message}). ` +
        `Newest saved post is ${daysOld.toFixed(1)} days old, so leaving substack.json as it is; the next run will catch up.`);
      process.exit(0);
    }
    console.log(`Couldn't read Substack, and the newest saved post is ${daysOld.toFixed(1)} days old.`);
    throw feedError;
  }
  console.log(`Read ${fresh.length} posts from the RSS feed.`);
}

fresh = fresh.filter(p => p.title && p.url && p.date);
if (!fresh.length) {
  console.log('Substack returned no posts. Leaving substack.json as it is.');
  process.exit(1);
}

// The full archive is the truth (a deleted post drops off). But if it suddenly has far
// fewer posts than we saved, something's off at Substack, so keep the old ones too.
const suspicious = complete && fresh.length < saved.length * 0.8;
if (suspicious) console.log(`Only ${fresh.length} posts now vs ${saved.length} saved. Keeping the saved ones too.`);
const byUrl = new Map();
if (!complete || suspicious) saved.forEach(p => byUrl.set(p.url, p));
// The feed words a post slightly differently from the archive, so from the feed only
// brand-new posts are added. Otherwise the file would flip back and forth for nothing.
fresh.forEach(p => { if (complete || !byUrl.has(p.url)) byUrl.set(p.url, p); });
const posts = [...byUrl.values()].sort((a, b) => b.date.localeCompare(a.date));

if (JSON.stringify(posts) === JSON.stringify(saved)) {
  console.log(`No change: still ${posts.length} posts.`);
} else {
  const json = JSON.stringify({ updated: new Date().toISOString(), count: posts.length, posts }, null, 1);
  await writeFile(OUT_FILE, json + '\n');
  console.log(`Saved ${posts.length} posts to substack.json (was ${saved.length}).`);
}
