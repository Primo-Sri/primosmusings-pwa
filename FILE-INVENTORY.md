# Primosmusings PWA — File Inventory

## Live App

| URL | Purpose |
|---|---|
| https://primosmusings.web.app | Podcast PWA — primary live URL |
| https://primos-apps.web.app | Primo's App Store — separate app, separate folder |

> The App Store lives at `C:\Users\padik\Claude\Primos-Apps` and deploys to the `primos-apps` Firebase project. Keep these two projects completely separate.

---

## Local Project Directory

**Path:** `C:\Users\padik\Claude\Podcast\primosmusings-pwa\`

| File | Purpose | Last Modified |
|---|---|---|
| `index.html` | Entire app — all HTML, CSS, and JavaScript in one file | May 2026 |
| `admin.html` | Admin page (sign-in required). Material-style layout in the app's colours, with four sections switched from a bottom bar (side rail on a computer): Bites (publish newsletters), Polls, Guests (tag guests, upload transcripts), Top Played (in-app plays) | Nov 2026 |
| `analytics.js` | Google Analytics 4 (page views, episode plays, Spotify embed plays, outbound streaming clicks). The measurement ID (G-C7JG53MTFV) is the line at the top of the file. See README.md | Oct 2026 |
| `README.md` | How to turn on Google Analytics and where to read the numbers | Oct 2026 |
| `sw.js` | Service worker — caching strategy, push notifications | May 2026 |
| `manifest.json` | PWA manifest — app name, icons, shortcuts, theme color | — |
| `firebase.json` | Firebase Hosting config — deploy target; `no-cache` for sw.js, substack.json and every page (`.html` and folder addresses) so people always get the latest version; rewrites so `/nfl/` and `/college/` serve the newsletter page, and `/golf/`, `/cricket/`, `/f1/` and `/tennis/` serve the series page | Dec 2026 |
| `.firebaserc` | Firebase project binding — links to `primosmusings-b47f7` | — |
| `logo.jpg` | Podcast logo image used in header | — |
| `icon-192.png` | App icon 192×192 (Android home screen, notification badge) | — |
| `icon-512.png` | App icon 512×512 (splash screen, install prompt) | — |
| `apple-touch-icon.png` | iOS home screen icon | — |
| `index-redirect.html` | Redirect page (legacy, not part of main app) | — |
| `github-upload.html` | GitHub upload utility page (excluded from Firebase deploy) | — |
| `episodes/` | One crawlable page per episode plus an index, for Google. Rebuilt nightly by the GitHub job — don't edit by hand | Oct 2026 |
| `scripts/generate-episodes.mjs` | Rebuilds `episodes/` and `sitemap.xml` from the podcast RSS feed. Run by the nightly job, not by hand. Refuses to run if the feed returns fewer episodes than we have pages | Oct 2026 |
| `.github/workflows/daily-seo-refresh.yml` | Nightly job (~10 PM ET): rebuilds the SEO pages, and if any changed, commits them to `master` and deploys. Has a "Run workflow" button in GitHub → Actions | Oct 2026 |
| `substack.json` | Every post on primosmusings.substack.com (title, subtitle, date, link, small picture), newest first. The app reads it for Bites → All posts and the "Read the newsletter" buttons. Written by the job below — don't edit by hand | Dec 2026 |
| `scripts/update-substack.mjs` | Rebuilds `substack.json` from Substack's full post list (falls back to its RSS feed, keeping saved posts). Only rewrites the file when a post was added, changed or removed | Dec 2026 |
| `.github/workflows/substack-refresh.yml` | Every 2 hours: runs `update-substack.mjs`; commits and deploys only if the list changed or the live site has an older one. Has a "Run workflow" button in GitHub → Actions | Dec 2026 |
| `daily/index.html` | Newsletter page. At `/daily/` it shows the News Bites newsletter (with that day's episode player). At `/nfl/` (via the firebase.json rewrite) it shows the NFL Recap and NFL Preview. At `/college/` it shows College & Other Sports. Reads Firestore `newsletters/{daily, nflRecap, nflPreview, collegeOther}` (date, headline, Substack link) and `newsletterImages/{…}` (the image), which are published from admin.html. Only the latest issue of each is kept | Dec 2026 |
| `sports.js` | The list of multi-episode sports (Golf, Cricket, F1, Tennis). One new line here adds a sport to the admin form, the Bites cards and the series page | Dec 2026 |
| `sports/index.html` | Series page. `/golf/`, `/cricket/`, `/f1/` and `/tennis/` are rewrites to this file. Lists every episode of that sport, grouped by series, in order. Reads `sportEpisodes` and `sportEpisodeImages`, published from admin.html. Adding an episode does not replace the others | Dec 2026 |
| `sitemap.xml` | Lists the home page, `/episodes/` and every episode page for search engines. Rewritten by the generator | Oct 2026 |
| `robots.txt` | Lets search engines crawl everything and points them to the sitemap | Oct 2026 |
| `google0e92640586a1d1a5.html` | Google Search Console ownership check. Do not delete or Search Console loses access | Oct 2026 |
| `CHANGELOG.md` | Change history for this project | May 2026 |
| `FILE-INVENTORY.md` | This file | May 2026 |

---

## Firebase Project

| Property | Value |
|---|---|
| Project ID | `primosmusings-b47f7` |
| Hosting target | `primosmusings` |
| Public directory | `.` (root of project folder) |
| Firebase Console | https://console.firebase.google.com/project/primosmusings-b47f7 |

**Deploy command:**
```
firebase deploy --only hosting
```
Run from: `C:\Users\padik\Claude\Podcast\primosmusings-pwa\`

**Files excluded from deploy** (defined in `firebase.json`):
- `firebase.json`
- All dotfiles (`.*`)
- `github-upload.html`

---

## Git Repository

| Property | Value |
|---|---|
| GitHub repo | https://github.com/Primo-Sri/primosmusings-pwa |
| Default branch | `main` |
| Local branch | `master` (tracks `origin/main`) |
| Last synced | May 2026 |

**Local path:** `C:\Users\padik\Claude\Podcast\primosmusings-pwa\`

**Standard workflow (from PC):**
1. Make changes to files locally
2. `git add <filename>`
3. `git commit -m "description"`
4. `git push origin master:main`
5. `firebase deploy --only hosting`

---

## Mobile Management (Pending Setup)

**Goal:** Edit and deploy the app from a phone, no PC required.

**Status:** GitHub Mobile is ready to use for browsing and editing files. Auto-deploy to Firebase is not yet configured — changes committed from mobile do not go live until `firebase deploy` is run manually on the PC.

### What works today on mobile

- Browse all files in the repo via the GitHub app
- Edit files and commit directly from the phone
- Changes appear on GitHub immediately

**GitHub Mobile app:**
- iPhone: App Store → "GitHub"
- Android: Play Store → "GitHub"
- Sign in as `Primo-Sri`

### Pending: GitHub Actions auto-deploy

Once set up, every commit pushed to GitHub (including from mobile) will automatically deploy to Firebase — no terminal needed.

**One-time setup steps (do from PC when ready):**

1. Run this command in the project folder to get a Firebase deploy token:
   ```
   firebase login:ci
   ```
   It opens a browser, you log in, and it prints a long token string. Copy it.

2. Go to: https://github.com/Primo-Sri/primosmusings-pwa/settings/secrets/actions
   - Click **New repository secret**
   - Name: `FIREBASE_TOKEN`
   - Value: paste the token from step 1
   - Click **Add secret**

3. Ask Claude Code to create `.github/workflows/deploy.yml` — this is the file that triggers the auto-deploy on every push to `main`.

4. Commit and push the workflow file. From that point on, any commit to `main` (including edits made on GitHub Mobile) will automatically deploy to Firebase within ~2 minutes.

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

**What the skill automates after every new episode:**
1. Bumps `CACHE_NAME` version in `sw.js`
2. Updates episode count in all three locations in `index.html`
3. Appends guest episode data (if applicable)
4. Reminds to run Firebase deploy

---

## Related External Services

| Service | URL / ID | Purpose |
|---|---|---|
| Spotify Podcast | https://open.spotify.com/show/primosmusings | Primary episode platform |
| Amazon Music | `26244d08-ef1b-430e-8e03-38f33efb7adb` | Secondary episode platform |
| Substack | https://substack.com/@primosmusings | Primo's writing. Linked from More → Substack (replaced the old Blog, Oct 2026) |
| Firebase Hosting | `primosmusings-b47f7` | Podcast app deployment |

---

## Key Sections Inside `index.html`

| What | Where to find it |
|---|---|
| Episode count | Search for `stat-number` — appears in 3 spots (lines ~728, ~834, ~851) |
| GUESTS array | Line 1304 — `const GUESTS = [` |
| Service worker registration | Near end of file — search `serviceWorker` |
| Help / FAQ tab HTML | `id="page-help"` section |
| `toggleFaq()` function | Search `toggleFaq` |
| `switchTab()` function | Search `function switchTab` |
| `enrichGuestsFromRSS()` | Search `enrichGuestsFromRSS` |
| Nav bar buttons | Search `class="nav-btn"` |
