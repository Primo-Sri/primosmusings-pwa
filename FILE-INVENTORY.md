# Primosmusings PWA — File Inventory

What every file is, where the app lives, and the services around it. Last full review: v74, Dec 29 2026.

## Live App

| URL | Purpose |
|---|---|
| https://primosmusings.web.app | Podcast PWA — primary live URL |
| https://primosmusings.web.app/admin.html | Admin page (sign-in required): newsletters, sport series, polls, guest tags, Top Played |
| https://primos-apps.web.app | Primo's App Store — separate app, separate folder |

> The App Store lives at `C:\Users\padik\Claude\Primos-Apps` and deploys to the `primos-apps` Firebase project. Keep these two projects completely separate.

---

## Docs in this folder

| File | What it's for |
|---|---|
| `CLAUDE.md` | The rules Claude follows in this project: deploy safety, version bump, SEO rules, docs |
| `WORKFLOW.md` | How to publish things: episodes, newsletters, sport series, polls, Substack, SEO pages, database rules |
| `README.md` | Google Analytics: what's tracked and where to read the numbers |
| `CHANGELOG.md` | Every version, newest first |
| `FILE-INVENTORY.md` | This file |
| `ENHANCEMENTS.md` | Ideas parked for later |

---

## Local Project Directory

**Path:** `C:\Users\padik\Claude\Podcast\primosmusings-pwa\`

### The app

| File | Purpose | Last Modified |
|---|---|---|
| `index.html` | The whole app in one file: HTML, CSS and JavaScript. Four tabs at the bottom (**Today**, **Episodes**, **Bites**, **Guests**) and a ☰ menu at the top right (About Me, Podcast Links, Contact, Substack, Help, Full Website). Episodes come from the podcast feed helper; Substack posts from `substack.json` plus the Substack helper | Dec 2026 (v74) |
| `admin.html` | Admin page (sign-in required). Sections switched from a bottom bar (side rail on a computer): Bites (publish newsletters and sport-series episodes), Polls, Guests (tag guests, upload transcripts), Top Played (in-app plays) | Dec 2026 |
| `sw.js` | Service worker. `CACHE_NAME` at the top is the app version (bump it on every deploy). Pages are network-first; `analytics.js`, `sports.js` and `substack.json` are network-first so they're never stuck; images are cache-first; other sites (podcast feed, Substack helper, Spotify) are never cached | Dec 2026 (v74) |
| `manifest.json` | PWA manifest — app name, icons, shortcuts, theme colour | — |
| `analytics.js` | Google Analytics 4: page views, episode plays, Spotify embed plays, outbound clicks to listening apps and Substack. The measurement ID (G-C7JG53MTFV) is the line at the top. See README.md | Dec 2026 |
| `sports.js` | The list of multi-episode sports (Golf, Cricket, F1, Tennis). One new line here adds a sport to the admin form, the Bites cards and the series page | Dec 2026 |
| `daily/index.html` | Newsletter page. At `/daily/` it shows the News Bites newsletter (with that day's episode player). At `/nfl/` (via the firebase.json rewrite) it shows the NFL Recap and NFL Preview. At `/college/` it shows College & Other Sports. Reads Firestore `newsletters/{daily, nflRecap, nflPreview, collegeOther}` (date, headline, Substack link) and `newsletterImages/{…}` (the image), published from admin.html. Only the latest issue of each is kept | Dec 2026 |
| `sports/index.html` | Series page. `/golf/`, `/cricket/`, `/f1/` and `/tennis/` are rewrites to this file. Lists every episode of that sport, grouped by series, in order. Reads `sportEpisodes` and `sportEpisodeImages`, published from admin.html. Adding an episode does not replace the others | Dec 2026 |
| `logo.jpg` | Podcast logo used in the header | — |
| `og-image-1200x630.jpg` | The picture shown when the site is shared on social media | — |
| `icon-192.png` · `icon-512.png` · `apple-touch-icon.png` | App icons (Android, splash/install, iPhone home screen) | — |
| `index-redirect.html` | Redirect page (legacy, not part of the main app) | — |
| `github-upload.html` | GitHub upload utility page (excluded from Firebase deploy) | — |

### Substack in the app (v73–v74)

| File | Purpose | Last Modified |
|---|---|---|
| `substack.json` | Every post on primosmusings.substack.com (title, subtitle, date, link, small picture), newest first. The app reads it for Bites → All posts and the "Read the newsletter" buttons. Written by the job below — don't edit by hand | Dec 2026 |
| `scripts/update-substack.mjs` | Updates `substack.json`. On this PC it reads Substack's full post list; on GitHub (where Substack refuses) it reads the newest 20 through the Cloudflare helper and adds new ones to the saved list. Only rewrites the file when a post was added, changed or removed. If the helper can't get through for about 2½ minutes it skips that run with a warning; it only fails when the newest saved post is 3 days old | Dec 2026 (v75) |
| `.github/workflows/substack-refresh.yml` | Every 2 hours: runs `update-substack.mjs`; commits and deploys only if the list changed or the live site has an older one. Has a "Run workflow" button in GitHub → Actions | Dec 2026 |
| `workers/substack-helper.js` | Master copy of the Cloudflare helper **primosmusings-substack** (primosmusings-substack.primosmusings.workers.dev). It reads only Primo's Substack feed: `/latest` gives the app the newest 20 posts, `/feed` gives the GitHub job the feed. Not deployed by push: paste it into Cloudflare → Workers & Pages → primosmusings-substack → Edit code → Deploy (see WORKFLOW.md) | Dec 2026 |

### SEO episode pages

| File | Purpose | Last Modified |
|---|---|---|
| `episodes/` | One crawlable page per episode plus an index, for Google. Rebuilt nightly by the GitHub job — don't edit by hand | nightly |
| `scripts/generate-episodes.mjs` | Rebuilds `episodes/` and `sitemap.xml` from the podcast feed. Run by the nightly job, not by hand. Refuses to run if the feed returns fewer episodes than we have pages | Oct 2026 |
| `.github/workflows/daily-seo-refresh.yml` | Nightly job (~10 PM ET): rebuilds the SEO pages, and if any changed, commits them to `master` and deploys. Has a "Run workflow" button in GitHub → Actions | Oct 2026 |
| `sitemap.xml` | Lists the home page, `/episodes/` and every episode page for search engines. Rewritten by the generator | nightly |
| `robots.txt` | Lets search engines crawl everything and points them to the sitemap | Oct 2026 |
| `google0e92640586a1d1a5.html` | Google Search Console ownership check. **Never edit or delete it**, or Search Console loses access | Oct 2026 |

### Settings and deploy

| File | Purpose | Last Modified |
|---|---|---|
| `firebase.json` | Firebase Hosting settings: `no-cache` for sw.js, substack.json and every page so people always get the latest version; rewrites so `/nfl/` and `/college/` serve the newsletter page, and `/golf/`, `/cricket/`, `/f1/` and `/tennis/` serve the series page; and the list of files that must never go on the website | Jan 2027 |
| `.firebaserc` | Links this folder to the Firebase project `primosmusings-b47f7` | — |
| `firestore.rules` | Who may read and write each part of the database. **Not deployed by push** — deployed from this PC (see WORKFLOW.md → Database permissions) | Dec 2026 |
| `.github/workflows/deploy.yml` | Every push to `master` deploys hosting to `primosmusings-b47f7` | — |
| `.github/workflows/deploy-firestore-rules.yml` | Manual "Run workflow" for the database rules. It fails with a permission error (the GitHub account can't deploy rules), so rules are deployed from the PC instead | Dec 2026 |

---

## Firebase Project

| Property | Value |
|---|---|
| Project ID | `primosmusings-b47f7` |
| Public directory | `.` (root of project folder) |
| Firebase Console | https://console.firebase.google.com/project/primosmusings-b47f7 |

**Deploying the app:** push to `master` on GitHub. `deploy.yml` deploys hosting within about a minute. **Don't run `firebase deploy` for hosting by hand.** The nightly SEO job and the Substack job also commit and deploy, and a hand deploy from this folder can put files live that GitHub doesn't have.

**Deploying database rules** (`firestore.rules`) is the one thing done from this PC, by Claude, after the deploy checklist in `CLAUDE.md`:
```
firebase deploy --only firestore:rules --project primosmusings-b47f7
```
On this PC, Firebase commands need `NODE_OPTIONS=--use-system-ca` first (security software on the PC intercepts secure connections).

**Files excluded from deploy** (defined in `firebase.json`): `firebase.json`, all hidden files and folders (`.*`, `**/.*`, `**/.*/**`, so `.git/`, `.github/` and `.firebaserc`), `gha-creds-*.json` (the sign-in file GitHub makes while publishing), the notes (`*.md`), `github-upload.html`, `firestore.rules`.

---

## Git Repository

| Property | Value |
|---|---|
| GitHub repo | https://github.com/Primo-Sri/primosmusings-pwa (public) |
| Branch | `master` (the only branch; pushing to it deploys) |

**Local path:** `C:\Users\padik\Claude\Podcast\primosmusings-pwa\`

**Standard workflow (Claude does this, after asking you):**
1. Make the change and test it.
2. Bump `CACHE_NAME` in `sw.js` and update the docs.
3. `git pull origin master` first. The nightly SEO job and the Substack job commit to `master` on their own.
4. Commit and `git push origin master`. GitHub deploys it.

**From a phone:** edit a file in the GitHub app (signed in as `Primo-Sri`) and commit to `master`. It deploys the same way.

---

## Automatic jobs

| Job | When | What it does |
|---|---|---|
| Deploy to Firebase (`deploy.yml`) | Every push to `master` | Deploys hosting |
| Daily SEO episode pages (`daily-seo-refresh.yml`) | Nightly, ~10 PM ET | Rebuilds `episodes/` and `sitemap.xml`; commits and deploys if anything changed |
| Substack posts for the app (`substack-refresh.yml`) | Every 2 hours | Adds new Substack posts to `substack.json`; commits and deploys if anything changed |
| Weekly plays (Claude scheduled task `primosmusings-weekly-plays`) | Sundays, 8 PM | Reads the all-platform play total from Spotify for Creators and updates `MANUAL_TOTAL_PLAYS` / `MANUAL_TOTAL_DATE` in `index.html`. Needs Spotify signed in in Claude's browser |

---

## Claude Code Skill

**Skill name:** `podcast-update`

**Skill location:**
```
C:\Users\padik\AppData\Roaming\Claude\local-agent-mode-sessions\skills-plugin\
  03a0a14a-df8e-4cbe-acdd-3f92018bde00\
  93f6d0b8-a9e9-4675-a497-4db2cf046767\
  skills\podcast-update\SKILL.md
```

| File | Purpose |
|---|---|
| `SKILL.md` | Skill instructions — workflow, file paths, edge cases |
| `evals/evals.json` | Three test cases for validating the skill |

**What the skill automates after a new episode:** bumps `CACHE_NAME` in `sw.js`, updates the episode count in `index.html`, adds guest data if needed, and reminds you that pushing is what deploys.

---

## Related External Services

| Service | URL / ID | Purpose |
|---|---|---|
| Spotify for Creators | https://open.spotify.com/show/primosmusings | Where episodes are published. Its total plays include Apple, Amazon, iHeart and Pocket Casts |
| Podcast feed helper (Cloudflare) | https://primosmusings-rss.primosmusings.workers.dev/ | Cloudflare Worker `primosmusings-rss`. The app and the SEO job read every episode from it |
| Substack helper (Cloudflare) | https://primosmusings-substack.primosmusings.workers.dev/latest | Cloudflare Worker `primosmusings-substack` (v74). Code in `workers/substack-helper.js` |
| Cloudflare dashboard | https://dash.cloudflare.com → Workers & Pages | Where both helpers live. Sign in with the Primosmusings Google account. When Claude is doing it, sign in in Chrome (Claude can't see Edge sign-ins) |
| Substack | https://primosmusings.substack.com | Primo's newsletters and articles. In the app: Bites → All posts, "Read the newsletter" on episodes, Today's Subscribe box, Menu → Substack |
| YouTube | https://www.youtube.com/@primosmusings | Channel, linked from the Listen sheet and Podcast Links |
| Amazon Music | `26244d08-ef1b-430e-8e03-38f33efb7adb` | Listening platform (show claimed at podcasters.amazon.com) |
| Firebase Hosting + Firestore | `primosmusings-b47f7` | The app, its pages and its database |
| Google Analytics | G-C7JG53MTFV | Visits and plays on the site. See README.md |

---

## Key places inside `index.html`

Line numbers move, so search for these instead.

| What | Search for |
|---|---|
| Play count shown on Today | `MANUAL_TOTAL_PLAYS` (and `MANUAL_TOTAL_DATE` beside it) |
| Guest list | `const GUESTS = [` |
| Podcast feed address | `const RSS_URL` |
| Loading episodes | `async function loadEpisodes` |
| One episode row (with its Read button) | `function epRowHtml` |
| Substack posts (All posts, Read buttons) | `Substack posts ──` (the block starts there); helper address `SUBSTACK_LATEST` |
| Listening app links | `PLATFORMS` |
| Tabs | `function switchTab`; pages are `id="page-home"`, `page-listen` (Episodes), `page-daily` (Bites), `page-guests`, `page-more` (Menu), `page-help` |
| Bottom bar buttons | `class="nav-btn"` |
| Help / FAQ | `id="page-help"` and `toggleFaq` |
| Service worker registration | `serviceWorker` near the end |
