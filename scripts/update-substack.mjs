// Builds substack.json: every post on Primo's Substack, newest first.
// The app reads it for Bites → All posts and for the "Read the newsletter" buttons.
// Run by .github/workflows/substack-refresh.yml every 2 hours. Safe to run by hand:
//   node scripts/update-substack.mjs
//
// Substack doesn't let the app read its feed from a phone (no CORS), so this job
// reads it on GitHub and saves the list into the site instead.
// It only rewrites the file when the list of posts actually changed.
//
// GitHub's servers currently get HTTP 403 from Substack, so a hand run has to
// happen on a machine Substack still answers. If even that is blocked, point
// the script at saved snapshots:
//   SUBSTACK_ARCHIVE_FILE=archive.json SUBSTACK_FEED_FILE=feed.xml node scripts/update-substack.mjs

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
  const cleaned = {
    title: (post.title || '').trim(),
    subtitle: (post.subtitle || post.description || '').trim(),
    date: post.post_date,
    url: post.canonical_url || `${SITE}/p/${post.slug}`,
    image: thumbnail(post.cover_image),
  };
  if (post.id) cleaned.id = post.id;
  return cleaned;
}

function archiveBatch(data) {
  return Array.isArray(data) ? data : (data.posts || []);
}

// Every post, page by page. Each page says where the next one starts (nextCursor).
// Substack now rejects offset=0, and the first page is `{ posts, nextCursor }`.
async function fromArchive() {
  const posts = [];
  let cursor = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const address = `${SITE}/api/v1/archive?sort=new&limit=12` + (cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');
    const res = await fetch(address, { headers: HEADERS });
    if (!res.ok) throw new Error(`archive page ${page + 1}: HTTP ${res.status}`);
    const data = await res.json();
    const batch = archiveBatch(data);
    posts.push(...batch);
    cursor = Array.isArray(data) ? null : data.nextCursor;
    if (!cursor || !batch.length) break;
  }
  return posts.map(cleanPost);
}

function parseFeed(xml) {
  const field = (item, tag) => {
    const m = item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`));
    return m ? m[1].trim() : '';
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

// Backup: the public RSS feed only has the latest 20 posts, so it's merged with the saved list.
async function fromFeed() {
  const res = await fetch(`${SITE}/feed`, { headers: HEADERS });
  if (!res.ok) throw new Error(`feed: HTTP ${res.status}`);
  return parseFeed(await res.text());
}

async function fromArchiveFile(path) {
  const data = JSON.parse(await readFile(path, 'utf8'));
  return archiveBatch(data).map(cleanPost);
}

async function fromFeedFile(path) {
  return parseFeed(await readFile(path, 'utf8'));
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
  if (process.env.SUBSTACK_ARCHIVE_FILE) {
    fresh = await fromArchiveFile(process.env.SUBSTACK_ARCHIVE_FILE);
    console.log(`Read ${fresh.length} posts from ${process.env.SUBSTACK_ARCHIVE_FILE}.`);
  } else {
    fresh = await fromArchive();
    complete = true;
    console.log(`Read ${fresh.length} posts from the Substack archive.`);
  }
} catch (e) {
  console.log(`The archive didn't answer (${e.message}). Using the RSS feed instead.`);
  try {
    fresh = await fromFeed();
    console.log(`Read ${fresh.length} posts from the RSS feed.`);
  } catch (feedError) {
    if (!process.env.SUBSTACK_FEED_FILE) throw feedError;
    console.log(`The feed didn't answer (${feedError.message}). Using ${process.env.SUBSTACK_FEED_FILE}.`);
    fresh = await fromFeedFile(process.env.SUBSTACK_FEED_FILE);
    console.log(`Read ${fresh.length} posts from ${process.env.SUBSTACK_FEED_FILE}.`);
  }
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
