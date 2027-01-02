# Primosmusings PWA — Changelog

All notable changes to the app are recorded here. Most recent first.

---

## v77 — 2027-01-01
- **Publishing security tidy-up.** Nothing looks different in the app.
  - `firebase.json`: only app files go on the website now. Hidden files and folders, the notes (`*.md`) and the sign-in file GitHub makes while publishing (`gha-creds-*.json`) used to be included, and are now left out.
  - New Google account for GitHub to publish with: **github-deploy-620**, role **Firebase Hosting Admin** only, so it can't touch the database or sign-ins. The old account and its key are deleted. A publish with the new key worked on Jan 1.
  - Docs: WORKFLOW.md has a new section, **The key GitHub publishes with**.

## v76 — 2027-01-01
- **Security fix: strangers can no longer plant code in the admin page.** Anyone could write titles into the episode cache and play counts, and admin showed them as raw web code. A check of the live data on Jan 1 found no code-like text in the play counts, episode cache, guest tags, newsletters, sport series or polls.
  - `admin.html` shows all stored text as plain text, and loads its episode list (newest 100) straight from the podcast feed helper instead of the Firestore copy.
  - `index.html` no longer writes that copy. Transcript search results are shown as plain text too.
  - `firestore.rules`: only Primo's own account (by User UID) can publish, edit or delete, not just anyone signed in. A listener can only add one play at a time. Only the admin can read the play counts. The episode cache is closed.
- **Go-live order:** push first (new admin page), check admin works, then deploy the rules from the PC.

## v75 — 2026-12-30
- **The Substack job rides out Substack's busy spells instead of failing.** On Dec 30 at 11:57 UTC a run failed: Substack told our Cloudflare helper "Too Many Requests" through every retry (the runs before and after were fine, and the app kept showing new posts).
  - `scripts/update-substack.mjs` now tries the helper 4 times over about 2½ minutes, not twice in 15 seconds.
  - If Substack still refuses, the run ends with a yellow warning and changes nothing. The next run, 2 hours later, catches up (the feed always holds the newest 20 posts).
  - It still fails, and GitHub emails, if the newest saved post is 3 days old, because then something is really wrong.
  - `substack.json`: 97 posts (adds News Bites Dec 30).

## v74 — 2026-12-29
- **New Substack posts now reach the app within minutes, and the 2-hourly update works again.** Substack turned out to block GitHub's servers (error 403), so the v73 job never ran; it was paused on Dec 27.
  - New Cloudflare helper **primosmusings-substack**, next to the podcast feed helper. It reads only Primo's Substack feed (newest 20 posts) and hands it on. Code: `workers/substack-helper.js`. Substack's full post list says "Too Many Requests" to Cloudflare, but the feed answers, and the helper retries when it doesn't.
  - The app shows `substack.json` first, then adds any newer posts from the helper. If the helper is down, nothing changes for the reader.
  - `scripts/update-substack.mjs` reads the feed through the helper when Substack refuses, so the GitHub job can keep `substack.json` up to date again. The job is switched back on.
  - `substack.json` now has 96 posts (3 new since v73: News Bites Dec 28 and 29, NFL Week 16 Recap).
- **Docs brought up to date for the whole app.**
  - New `CLAUDE.md`: the project's rules (push = deploy, ask first, pull first, bump `sw.js`, database rules from the PC with the checklist, SEO rules, Substack helper, keep docs in step).
  - `FILE-INVENTORY.md` rewritten: it still described May 2026 (deploy by hand, a `main` branch, auto-deploy "not set up yet"). Now it covers every file, the automatic jobs, both Cloudflare helpers, the services around the app, and where to find things in `index.html` without line numbers.
  - `WORKFLOW.md`: Substack section for the helper, a Quick Reference row for new Substack posts, Bites' two views, and where the play count lives.
  - `README.md`: links to the other docs, the series and College pages in `page_view`, and the database-rules exception to "don't deploy by hand".

## v73 — 2026-12-27
- **Substack in the app.** Every post on primosmusings.substack.com is now in the app, and the list updates itself.
  - **Bites → All posts:** a switch at the top of Bites (Latest issues / All posts). All posts lists every Substack post, newest first, with its picture, a Subscribe button, search, and filters (All, News Bites, NFL, Series, Other). Tapping a post opens it on Substack. Latest issues is the newsletter images, as before.
  - **"Read the newsletter" on episodes:** any episode with a matching post gets an orange button, on Today's Recent list and in Episodes. News Bites match by day, NFL Recaps and Previews by week (the Agenda counts as a preview), and one-off posts when the titles clearly line up. 64 of the latest 70 episodes match; the LIV Golf episodes don't, as they have one series post rather than one each.
  - **Today:** "Read Primo's newsletter" box in About the show, with **Subscribe free** and **All posts**.
  - **Menu → Substack** now opens All posts in the app, instead of the Substack profile page.
  - How it stays current: Substack doesn't let a phone read its feed, so a new GitHub job (`.github/workflows/substack-refresh.yml`, every 2 hours) reads every post and saves the list as `substack.json`, then commits and deploys only if it changed. `sw.js` and `firebase.json` always fetch that file fresh.
  - Clicks to Substack now count in Google Analytics as `outbound_click` with platform **Substack**.
- **Fix: "Show more" showed when there was nothing more** (Episodes filters since v69, and the new All posts list). A style overrode the hidden setting.

## v72 — 2026-12-21
- **Polls: Cricket and F1 added.** Admin → Polls now offers 🏈 NFL, ⛳ Golf, 🎾 Tennis, 🏏 Cricket and 🏎 F1. The app labels those polls "🗳 Poll · 🏏 Cricket" and "🗳 Poll · 🏎 F1".
- **Fix: Sport series couldn't be saved.** The database permissions for Golf, Cricket, F1 and Tennis series (v71) never went live, because the GitHub "Deploy Firestore rules" job isn't allowed to change rules. Deployed them from the PC on Dec 21 (`firebase deploy --only firestore:rules --project primosmusings-b47f7`). WORKFLOW.md now has a **Database permissions** section on how rules go live.

## v71 — 2026-12-15
- **Sport series: Golf, Cricket, F1 and Tennis.** Admin → Bites has a Sport series form under the newsletters. Adding an episode keeps every episode. Each sport with at least one episode gets a card on the Bites tab and a page (`/golf/`, `/cricket/`, `/f1/`, `/tennis/`) that lists the series in order. News Bites, NFL Recap, NFL Preview and College & Other Sports still keep only their latest issue.

## v70 — 2026-12-15
- **Fourth newsletter: College & Other Sports.** In admin → Bites, "Which newsletter?" now includes College & Other Sports (college football, golf, tennis, chess and similar one-offs), alongside News Bites, NFL Recap and NFL Preview. It keeps only its latest issue, the same way the other three do, in `newsletters/collegeOther` and `newsletterImages/collegeOther`. The app shows it on Today and in Bites with its own label, and the share page is `/college/`. News Bites, NFL Recap and NFL Preview are unchanged.

## v69 — 2026-12-12
- **Redesign: "Listen-first" (Option B).** Less clutter, the same content.
  - **Four tabs:** Today, Episodes, Bites, Guests. The Primo tab is gone (its bio is in Menu → About Me and on the Guests tab). More became a **☰ menu** button at the top right.
  - **Today:** the date, one big card for the newest episode (sport, length, guest, a big **Play episode** button, and a share button for other apps), the newest newsletter, any polls, and a **Recent** list of the next four episodes. The show's description, the episode count, the plays total and the episode archive link moved to an "About the show" section at the bottom. The stats box, the "Also today" cards, the sport chips and the "Trending" list (which showed only a couple of plays each) are gone.
  - **Episodes:** compact rows (title, date, length, guest) with a play button, a search box, and **sport filters that work** (All, News Bites, NFL, Tennis, Golf, Cricket, Soccer, F1, NBA, College, Cycling). They search the whole feed, not just the latest 20, with **Show more**. The Spotify player embed, the platform tiles and the Recent/By Sport toggle are gone.
  - **"Listen on your app" sheet:** the six "Also on" chips under every episode are replaced by one ⋯ button that opens a sheet with every app (Apple opens the exact episode) plus the YouTube channel.
  - **Bites** (the newsletters) is now its own tab instead of being hidden under More.
  - Guests and the menu got page titles; the Top Guests podium shows "Daniel" instead of "Dr".
  - New icons in the tab bar (drawn, not emoji). The tab bar highlights in green.
- **All-time plays updated to 12,627** (from Spotify for Creators, was 11,970).

## v68 — 2026-12-07
- **YouTube channel link added** (youtube.com/@primosmusings, created for branding). It appears as a full-width "YouTube Channel" tile under All Platforms on the Listen tab, and as a row in both "Listen on" link lists. It's also added to the site's search-engine profile list (`sameAs`), so Google can tie the channel to the podcast. The existing YT Music playlist links stay as they were

## v67 — 2026-11-21
- **"Also on" platform links under every episode.** The Home Latest Episode card and each card in the Listen tab's episode list now have a row of small buttons: Spotify, Apple, Amazon, YT Music, iHeart, Pocket Casts. **Apple opens the exact episode** (looked up from Apple's free podcast lookup, latest 200 episodes). Spotify searches for the episode title. Amazon, YouTube Music, iHeart and Pocket Casts have no public way to look up a single episode, so they open the show, where the newest episode is at the top. Clicks are counted by the existing outbound-click tracking

## v66 — 2026-11-20
- **Fix — new guests missing from their sport filter.** A guest tagged in admin who isn't in the app's guest list yet (like Carlos Badiola Jr) got no sport, so they didn't appear under e.g. ⛳ Golf, and their Spotify button had no link. New guests now get their sport from the episode title (golf, tennis, cricket, F1, NBA, NFL, soccer, baseball) and a Spotify search link for their name
- **Added Carlos Badiola Jr** (Golf) to the app's guest list and the admin name list

## v65 — 2026-11-20
- **Admin page redesigned in Material style, in the app's gold-and-black colours.** One section at a time instead of one long scroll: **Bites** (newsletters), **Polls**, **Guests** (tag a guest, transcripts) and **Top Played**, switched from a bar at the bottom of the phone (a side rail on a computer). The page remembers the last section you used. Same fields, buttons and behaviour as before; only the look and layout changed

## v64 — 2026-11-16
- **All-time plays updated to 11,970** (from Spotify for Creators, was 10,677). From now on a weekly job (Sundays 8 PM) reads the number and asks before pushing

## v63 — 2026-11-03
- **Fix — Primo tab episode count.** It was stuck at "647+" because only the Home count got updated when the episode list loaded. The Primo tab now gets the same live number as Home. The starting number shown before the list loads goes from 647+ to 770+ everywhere

## v62 — 2026-10-27
- **Usage analytics, now on (ID G-C7JG53MTFV).** Visits, episode plays (in the app, on episode pages, and inside the Spotify embed), and clicks out to Spotify, Apple Podcasts, and the other listening apps can be counted in Google Analytics 4. See README.md. The Home tab's play list is unchanged

## v61 — 2026-10-27
- **Fix — "Also today" episodes appear right away.** The Home tab used to wait for the newsletters to load from the database before drawing the other episodes from the same day. On a slow connection that wait can be 10 seconds or more, so the second episode (e.g. the Week 7 NFL Recap next to News Bites) seemed to be missing. The cards now show as soon as the episode list loads, and their newsletter buttons fill in when the newsletters arrive

## v60 — 2026-10-24
- **Auto-update when people open the app.** Coming back to the app after 30+ seconds away now counts as opening it (phones usually resume an installed app rather than restart it), so a waiting update applies silently with a quick reload instead of showing the banner. The quiet-update window after opening goes from 5 to 15 seconds, so slow connections still qualify
- **Never interrupts listening:** if an episode is playing, the app shows the "New version available" banner instead of reloading
- **Fix — today's episodes missing from Home (Oct 27).** The NFL Recap was titled "2026-27 Week 7 Recap" with no "NFL", so it wasn't recognized. A numbered week ("Week 7") now counts as NFL too, unless the title names another sport (tennis, golf, an Open, cricket, NBA, F1, soccer, World Cup, baseball). The same rule is used by the SEO page generator, which re-labels 6 old episode pages that also left out "NFL"
- **"Also today" shows every other episode from the same day**, with Listen Now, even before its newsletter is published (the newsletter buttons appear once it is). It used to show only episodes whose newsletter was already up. At most two cards
- **Pages always check for the latest version** (`firebase.json`): `.html` pages and folder addresses (`/`, `/daily/`, `/nfl/`, `/episodes/`) are served with `Cache-Control: no-cache`, replacing Firebase's default one-hour cache. That cache was why phones could show an old version for up to an hour after a deploy. Images, icons, the manifest and the sitemap keep normal caching

## v59 — 2026-10-22
- **News tab removed from the tab bar** (it repeated what Home already shows). The bar is now 5 tabs: Home, Listen, Guests, Primo, More
- The newsletter page is now called **Newsletters** and has a **‹ Back** button. It opens from Home (📰 See the newsletter, or the newsletter card), keeps Home lit, and Back returns there
- **More → 📰 Newsletters** lists every live newsletter, so one without a matching episode on Home (like an NFL Preview before its episode is out) is still reachable
- Old links to `?tab=daily` and `?tab=help` still work

## v58 — 2026-10-22
- **New: Polls** for NFL, golf and tennis events. In admin → **Polls**, pick the sport, type a question with 2 to 4 answers and a closing time, then Publish. It's live on the app's Home tab instantly
- **On Home:** a 🗳 Poll card. Listeners tap a pick and then see live results (bars, percentages, vote count, and their own pick marked). Results stay hidden until they vote. After closing it shows **Final results** with the leader 🏆, and it disappears from the app 2 days after closing
- **One vote per phone:** the choice is remembered on the device, and a new database rule (`polls`) only accepts exactly one +1 at a time, only while voting is open. Only the admin can create, edit or remove polls
- **Admin:** "Your polls" lists every poll with vote counts and its state (open / showing final results / hidden), each with Remove
- **Rules fix (same day):** the first polls rule rejected every vote. It compared a set with a list, which the rules language treats as an error. It now compares the answer lists before and after the vote. Checked live on a throwaway poll: a normal vote is allowed, and blocked are +2 at once, voting for both answers, taking a vote away, fake answers, setting a count, editing the question, moving the closing time, deleting, creating a poll, and voting after closing

## v57 — 2026-10-22
- **Home shows every newsletter episode of the day.** The Latest Episode card keeps its newsletter buttons. Each other episode from the same Eastern day that has a newsletter (for example News Bites alongside an NFL Recap or Preview) gets its own **"Also today"** card with Listen Now, 📰 See the newsletter and Read on Substack. That's up to three cards on a big NFL day
- The separate newsletter card hides whenever any episode card already links to that newsletter. On a guest-only day it still shows the latest News Bites
- **One name: Primos News Bites.** The daily newsletter (formerly "Daily Bite") is now called News Bites everywhere people see it: the app, the News tab, the Home cards, the admin picker and the public `/daily/` page title. The web address `/daily/` and the internal database names are unchanged, so shared links keep working
- The play box on the News Bites card now reads "🎧 The episode" (matching the NFL cards), so it isn't confused with the newsletter's own name

## v56 — 2026-10-21
- **No duplicate newsletter on Home.** The newsletter card hides when the Latest Episode card above already links to that same newsletter (for example today's News Bites and today's Daily Bite). It still shows when the latest episode is something else (an NFL Recap, a guest episode, or before today's Daily Bite is published)
- The Home newsletter card and the Latest Episode buttons now read the same newsletter list (one database read instead of two)

## v55 — 2026-10-20
- **Episodes link to their newsletter.** When the Home **Latest Episode** has a matching newsletter, the card shows **📰 See the newsletter** (opens the News tab and scrolls to its image) and **Read on Substack →**
- **NFL cards in News** get a **▶ Play episode** button for their matching episode, which plays in the mini player. If there's no match, nothing is shown
- **Matching:** "News Bites" episodes ↔ the Daily Bite on the same day; "NFL" + "Recap" / "Preview" episodes ↔ the NFL Recap / Preview within 3 days. An older newsletter never attaches to a newer week's episode
- WORKFLOW.md: added the show-notes lines to paste into Spotify for Creators (Substack link + the `/nfl/` or `/daily/` image page)

## v54 — 2026-10-20
- **Three newsletters: Daily Bite, NFL Recap and NFL Preview.** Each has its own slot and keeps only its latest issue, and publishing one never touches the others
- **Admin "Newsletters":** pick which newsletter, then image, headline, an optional **Substack article link** (must be https), date and Publish. Live now lists all three, each with View and Remove
- **App:** the tab is renamed **📰 News**. It shows every live newsletter, Daily Bite first (with its News Bites Play button), then the NFL ones newest first, each with "Read on Substack →" and Share. The Home card shows whichever newsletter is newest
- **Public pages:** `/daily/` (Daily Bite) and the new `/nfl/` (NFL Recap + Preview). They're one page file, and `firebase.json` rewrites `/nfl/` to it
- **Database:** new `newsletters` and `newsletterImages` collections (anyone can read, only the admin can write; needs a rules deploy). The first Daily Bite publish tidies away the old-style `dailyBites` records
- Sitemap: `/nfl/` added

## v53 — 2026-10-19
- **Daily Bite keeps only the latest issue.** Publishing in admin now takes down every older issue in the same all-or-nothing step, so there's no manual cleanup
- "Past issues" is removed from the `/daily/` page and the app's Daily tab. Share links point to `/daily/`, and old `?d=` links land on the latest issue
- Admin: "Recent issues" is now "Live now", and there's no "replace?" prompt (publishing always replaces)

## v52 — 2026-10-19
- **Blog removed.** The More → Blog item, the Blog page, its loader (the primosmusings.com/blogs feed), its styles, and blog posts in search are all gone
- **Substack added.** More → Substack opens https://substack.com/@primosmusings in a new tab
- Search wording no longer mentions blog. The Help FAQ offline note no longer mentions blog posts

## v51 — 2026-10-17
- **New 📰 Daily tab** (second in the tab bar). It shows the latest Daily Bite inside the app with a Play button for that day's News Bites, which plays in the mini player. Past issues are listed by month and open in place, and Share uses the public `/daily/` link
- **Help moved into More** as "Help & FAQ", to keep the tab bar at 6. Old `?tab=help` links still open it, with More lit
- The Home Daily Bite card now opens the Daily tab instead of leaving the app. The More "Daily Bite" item was removed (it's a tab now)
- The Daily tab waits for the fresh episode feed before saying an episode isn't out yet, so it doesn't misread the saved list

## v50 — 2026-10-17
- **New: Primos Daily Bite** at `/daily/`, the morning newsletter. Today's issue is on top and past issues are listed by month, each with its own shareable link and a player for that day's News Bites episode (matched by publish date)
- **Admin: Daily Bite section.** Pick the image, type a one-line headline, Publish. It's live instantly, with no deploy. The image is shrunk automatically, admin asks before replacing an existing date, and Recent issues has View and Remove
- **App:** a "Primos Daily Bite" card on the Home tab (latest date + headline, hidden until the first issue) and a Daily Bite item at the top of More
- **Firestore rules:** `dailyBites` and `dailyBiteImages`, which anyone can read and only the signed-in admin can write
- **Service worker fix:** folder pages like `/daily/` and `/episodes/` now always load fresh. Before this, they were cached until the next app version
- **Sitemap:** `/daily/` added (takes effect on the next nightly SEO run)

## Nightly SEO refresh — 2026-10-16
- **New GitHub job** (`.github/workflows/daily-seo-refresh.yml`) rebuilds the `/episodes/` pages every night at ~10 PM Eastern. If any page changed, it commits the pages to `master` and deploys. Otherwise it does nothing. It has a manual "Run workflow" button
- Checks that `sitemap.xml`, `robots.txt`, the Google check file and the episodes index exist before it commits or deploys
- Generator script: refuses to rebuild if the feed returns fewer episodes than we have pages (stops a feed glitch wiping the archive); 30-second feed timeout; exits cleanly on errors (fixes a Node crash on Windows)
- Brought the pages generated and deployed by hand on Oct 15 into git (Oct 14 News Bites, renamed Week 5 recap), so a normal push no longer removes them
- WORKFLOW.md: the SEO section is now "automatic, nothing to do"; push commands no longer include `episodes/` or `sitemap.xml`

## v49 — 2026-10-13
- Updated all-time plays total to 10,677 (manual figure)

## SEO pages + docs — 2026-10-13
- **Fixed "Listen on Spotify" on all 743 episode pages.** They linked to podcasters.spotify.com, which sends listeners to a creator login page. The generator now uses a real open.spotify.com link when there is one, otherwise a Spotify search for the episode title (same rule the app uses)
- WORKFLOW.md: added the "Refresh the SEO Pages" step for every new episode, and added `episodes/` + `sitemap.xml` to the push commands
- FILE-INVENTORY.md: listed the SEO files (`episodes/`, generator script, sitemap, robots.txt, Search Console check file)
- Confirmed the generator is repeatable: a rerun with no new episodes changes nothing in git

## v48 — 2026-10-13
- Added a crawlable "Episode archive" link block at the bottom of the Home tab, pointing to /episodes/ so search engines can discover every episode page
- SEO head tags (description, canonical, Open Graph, Twitter card, PodcastSeries JSON-LD) now ship with this release

## v47 — 2026-09-14
- Updated all-time plays total to 8,969 (weekly manual figure)

## admin — 2026-09-07
- Added a "↻ Refresh" button on admin.html's Tag a Guest section
- Pulls episodes live from the RSS feed on demand, instead of waiting for the main app to refresh the Firestore cache
- Fixes the "new episode doesn't show up in admin" issue right after publishing

## v46 — 2026-09-06
- Updated all-time plays total to 8,826 (weekly manual figure)

## v45 — 2026-06-17
- Updated all-time plays total to 8,491 (weekly manual figure)
- Trending label now reads "plays & downloads" to match how Sri tracks the number
- Added ENHANCEMENTS.md — backlog of parked ideas (batch episode tagging, Home tab shelves)

## v44 — 2026-06-17
- **Admin: tag multiple guests on one episode** — each episode now shows removable guest chips instead of one text field
- Type a name and hit "Add guest" (or Enter) to add another guest to the same episode
- Header badge shows "✓ 3 guests" when an episode has more than one
- Main app already supported multiple guest tags per episode — this closes the gap on the admin side

## v43 — 2026-06-17
- **Trending section on Home tab** — visible to all users
  - All-time total plays badge (manual figure, update via `MANUAL_TOTAL_PLAYS` in index.html — Sri updates weekly)
  - Live Top 5 most-played episodes pulled from in-app playStats, tap to play
- Same play data now powers both the public Trending section and the admin Top Played view

## v42 — 2026-06-17
- **In-app play analytics** — every play in the app is counted per episode in Firestore (playStats collection)
- Admin page shows "Top Played" — top 10 episodes by in-app plays with play count and last-played date
- Firestore rules updated for the playStats collection (needs manual rules deploy)

## v41 — 2026-06-17
- Search results now play episodes in the in-app player instead of opening a generic Spotify page
- Applies to episode results, guest episode results, and transcript results
- Episodes not found in the feed still fall back to a Spotify link

## v40 — 2026-06-17
- Listen tab "By Sport" view now sorts episodes by actual air date (matched from the RSS feed), newest first
- Episode cards show the full air date instead of just the year when available

## v39 — 2026-06-17
- Follow button now adapts on narrow screens (installed app): icon-only circle so it never gets squeezed

## v38 — 2026-06-17
- Added "Follow" button (Spotify green) to the mini player — drives Spotify follows while users listen in-app

## v37 — 2026-06-17
- **Native audio player** — episodes now play directly in the app from the podcast feed's own audio files (same files Spotify plays)
- Works for ALL episodes, not just ones with Spotify episode links
- Player bar: play/pause, ±15s skip, scrubber, episode title, close button
- Lock-screen / notification controls on phones via Media Session API
- Audio keeps playing while browsing other tabs
- Replaces the v36 Spotify embed approach (which only covered a handful of episodes)

## v36 — 2026-06-17
- **New: In-app mini player** — tapping Play on an episode with a Spotify episode link now opens an embedded player above the nav bar; audio plays inside the app while browsing other tabs
- Episodes without a direct Spotify episode URL still open Spotify search as before
- Close button (✕) dismisses the player and stops playback

## v35 — 2026-06-17
- Guest list now sorted by most recent episode year (most recently active guest first)
- Top Guests podium still ranked by total appearances

## v34 — 2026-06-17
- Moved platform note ("Episode links open in Spotify…") to top of guest list
- Note includes a tap-through link to the Listen tab for other platforms

## v33 — 2026-06-17
- Added platform note at bottom of Guests tab pointing users to Listen tab for non-Spotify platforms

## v32 — 2026-06-17
- Sport filter pills now wrap to multiple rows instead of horizontal scroll (better mobile UX)

## v31 — 2026-06-17
- Restored sport filter pills on Guests tab (All · NFL · F1 · Golf · Tennis · etc.)
- Guests ranked by appearances; tap a pill to filter by sport

## v30 — 2026-06-16
- **New: Primo tab (⭐)** — dedicated host profile with stats, bio, sport chips, and all 6 platform links
- **Blog moved to More** — Blog is now a menu item under More, alongside About Me and Podcast Links
- Guests tab redesigned with sport sections grouped by category

## v29 — 2026-06-16
- Added David Janson as new guest (F1 expert)
- Added to GUESTS array with F1 sport category and datalist dropdown in admin.html

## v28 — 2026-06-15
- Smarter service worker updates:
  - Silent auto-activate on fresh app open (no banner)
  - "New version available" banner shown only during active sessions
  - Update check triggered when user returns to the app (visibilitychange)
  - Update check interval reduced from 30 min to 10 min

## v27 — 2026-06-15
- Added "New version available" banner with Refresh button
- Users mid-session see the banner; tapping Refresh activates the new version instantly

## v26 — 2026-06-15
- Admin portal RSS feed switched to Cloudflare Worker proxy (all episodes now load)

## v25 — 2026-06-15
- Main app RSS feed switched to Cloudflare Worker (primosmusings-rss.primosmusings.workers.dev)
- All 647+ episodes now load reliably — no more third-party CORS proxy dependency

## v24 — 2026-06-14
- Fixed episode links: broken `podcasters.spotify.com` URLs now fall back to Spotify search
- Added `spotifyLink()` helper used across episode cards, guest links, and search results

## v23 — 2026-06-14
- Added more CORS proxies to restore full episode list after rss2json 10-item cap
- Direct RSS fetch now tried first; rss2json is last resort only

## v22 — 2026-06-14
- Fixed episode count toggling to "10+" — now only updates count display when 15+ episodes load
- Fixed episode list showing only 10 — CORS proxies now tried before rss2json

## Earlier
- Phase 3: Transcript search — SRT upload in admin.html, Firestore word-index search in main app
- Guest name dropdown (datalist) added to admin.html to prevent name mismatches
- WORKFLOW.md created — step-by-step guide for publishing new episodes
- Firebase Auth added to admin.html (replaced hardcoded password)
- Cloudflare Worker set up as permanent CORS proxy for RSS feed

---

## How versions work
Each deploy bumps the service worker cache version (`sw.js`). Users automatically receive the update on their next app open or when they return to the app.
