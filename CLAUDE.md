# Primosmusings PWA — rules for Claude

Primo's podcast app. Plain HTML/JS PWA on Firebase. Live at **https://primosmusings.web.app**.
Firebase project **`primosmusings-b47f7`** (pinned in `.firebaserc`). Repo **Primo-Sri/primosmusings-pwa** (public), branch **`master`**.

Read `FILE-INVENTORY.md` for what each file is and `WORKFLOW.md` for how things get published.

## Deploying — read before every push or deploy

- **Pushing to `master` is deploying.** `.github/workflows/deploy.yml` deploys hosting on every push. So ask Primo before every push, every time; one "yes" covers that one push only.
- **Never run `firebase deploy` for hosting by hand.** Bots commit and deploy too (nightly SEO job, 2-hourly Substack job), so a deploy from this folder can put files live that GitHub doesn't have.
- **`git pull origin master` before every push.** The bots commit to `master` on their own.
- **Bump `CACHE_NAME` in `sw.js`** (`primosmusings-vNN`) with every change that ships, and use the same number in the `CHANGELOG.md` entry.
- **Database rules (`firestore.rules`) are the exception:** the GitHub account can't deploy them (403), so they go from this PC. Checklist, no exceptions:
  1. Run `firebase projects:list` and show which project is "(current)".
  2. Say which project we're deploying to and why (always `primosmusings-b47f7`).
  3. Stop and get an explicit "yes".
  4. `NODE_OPTIONS=--use-system-ca firebase deploy --only firestore:rules --project primosmusings-b47f7` (the `NODE_OPTIONS` part is needed because security software on this PC intercepts secure connections).
- **Admin = one account.** `isAdmin()` in `firestore.rules` checks Primo's User UID. Never go back to `request.auth != null` for writes: that lets in anyone with an account. Public writes are limited to one play or one vote at a time.
- **Never loosen the `ignore` list in `firebase.json`.** Hosting publishes this whole folder, and the GitHub job writes its Google sign-in file (`gha-creds-*.json`) into it. Keep `gha-creds-*.json`, `**/.*`, `**/.*/**` and `*.md` ignored. GitHub publishes as **github-deploy-620** (Firebase Hosting Admin only); don't give it more roles. Never open, print or paste a key.
- **Show stored text with `escHtml()`** (or `textContent`), never raw in `innerHTML`, in both `admin.html` and `index.html`.
- Before starting a preview or dev server, ask which project to launch. Don't touch `.claude/launch.json` or other shared settings without asking.

## SEO — don't break search

- Never edit or delete `google0e92640586a1d1a5.html` (Search Console ownership).
- Never change `slugify()` or how episode page addresses are made. Old addresses must keep working.
- SEO changes are additive only. `episodes/` and `sitemap.xml` are rebuilt nightly by `scripts/generate-episodes.mjs`; don't edit them by hand.

## Substack in the app

- `substack.json` holds every post; the 2-hourly job adds new ones. Don't edit it by hand.
- Substack blocks GitHub's servers, so the job and the app read the newest 20 posts through the Cloudflare helper **primosmusings-substack**. Its code is `workers/substack-helper.js`; changing it means pasting that file into Cloudflare → Workers & Pages → primosmusings-substack → Edit code → Deploy. Ask first: it's live the moment it's deployed.
- The podcast feed helper **primosmusings-rss** is in the same Cloudflare account. Don't touch it unless asked.
- Primo signs in to Cloudflare in Edge; Claude in Chrome can't see that, so ask for a sign-in in Chrome.

## Docs — keep them in step, unprompted

With every change, update whatever it touches: `CHANGELOG.md` (new version entry), `WORKFLOW.md` (anything Primo does differently), `FILE-INVENTORY.md` (new or changed files), `README.md` (analytics events), and this file (new rules or gotchas).

## Other things to know

- Never type passwords. Primo does every sign-in.
- The Today play count is `MANUAL_TOTAL_PLAYS` / `MANUAL_TOTAL_DATE` in `index.html`. The Sunday scheduled task `primosmusings-weekly-plays` updates it from Spotify for Creators (needs Spotify signed in in Claude's browser).
- Primo is new to coding: plain English, short sentences, explain why, one step at a time.
