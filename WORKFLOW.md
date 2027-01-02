# Primosmusings — Episode Publishing Workflow

> **SEO episode pages update themselves every night.** You don't do anything for them.
> See **SEO Pages — Automatic, Nothing To Do** near the bottom.
>
> **Newsletters (News Bites, NFL Recap, NFL Preview, College & Other Sports):** publish them from your phone in admin.html. See **Newsletters**.
>
> **Polls (NFL, golf, tennis, cricket, F1):** create them in admin.html. See **Polls**.
>
> **Substack posts show up in the app on their own** (Bites → All posts, and "Read the newsletter" on episodes), within about 5 minutes of posting. See **Substack posts in the app**.
>
> **Finding things in admin.html:** use the bar at the bottom of the screen: **Bites** (newsletters), **Polls**, **Guests** (tag a guest) and **Top Played**. On a computer it is a rail down the left side.

---

## Polls — NFL, Golf, Tennis, Cricket, F1

Ask listeners a question about a big event. It shows on the app's **Today** tab.

To create one:
1. Open **primosmusings.web.app/admin.html** and sign in.
2. In **Polls**: pick the **sport** → type the **question** → fill in **2 to 4 answers** →
   set **Voting closes** (your local time — e.g. kickoff, or the first tee time) → **Publish poll**.

It's live the moment you tap Publish. No push, no deploy, no Claude needed.

Good to know:
- Listeners tap their pick, then see the results (bars, percentages, how many voted). Results stay hidden until they vote, so nobody just follows the crowd.
- **One vote per phone.** The app remembers each phone's vote, and the database only accepts one vote at a time. Someone determined could still vote twice by clearing their browser, which is normal for fun polls.
- When voting closes, the poll shows **Final results** with the leader marked 🏆.
- **It disappears from the app on its own 2 days after closing.** You don't have to do anything.
- **Remove** a poll any time under **Your polls** in admin (it deletes the votes too, and can't be undone).
- Your News Bites image can now say "Vote in the Primosmusings app" instead of "Reply with your pick".

---

## Scenario A: New Episode with a NEW Guest

Use this when you publish an episode featuring someone who has never been on the show before.

---

### Step 1 — Publish on Spotify for Podcasters

Record and publish the episode as you normally do. Nothing changes here.

---

### Step 2 — Open Claude Code and update the episode count

Tell Claude something like:

> "New episode 649, solo" or "New episode 649 with a new guest, just need the count updated."

Claude will:
- Update the episode count in `index.html`
- Bump the cache version in `sw.js`

---

### Step 3 — Push to GitHub

```
git add index.html sw.js
git commit -m "Episode 649"
git push origin master
```

Auto-deploys in about 1 minute.

---

### Step 4 — Tag the episode in admin.html

1. Open **primosmusings.web.app/admin.html** on your phone
2. Sign in
3. Find the new episode → tap to expand
4. Type the guest's name in the field (free text — new guest, so no dropdown match yet)
5. Tap **Save** → ✓ Saved!

The guest will now appear automatically in the main app's Guests tab on the next load.
Their card will show their name and this episode, under the sport named in the episode title (e.g. "Golf" puts them under ⛳ Golf). No code needed.

---

### Step 5 — Tell Claude about the new guest (when ready)

When you want the guest fully set up with sports categories and proper filtering, just say:

> "New guest: Joshua Smith, plays NFL. Add him properly."

Claude will add them to the `GUESTS` array in `index.html` and to the dropdown in `admin.html`.
Until then, the tag alone is enough for them to show up in the app.

---

### Step 4 — Tag the episode in admin.html

Once the deploy is live:

1. Open **primosmusings.web.app/admin.html** on your phone
2. Sign in with your Firebase credentials
3. Find the new episode in the list (it'll be near the top — most recent first)
4. Tap the episode card to expand it
5. Tap the guest name field → your new guest appears in the dropdown
6. Select their name → tap **Save**
7. You'll see: ✓ Saved! Guest tagged successfully.

---

### Step 5 — Verify

Reload **primosmusings.web.app** and go to the **Guests** tab.
You should see the new guest card with their episode listed.
The "Guests" and "Guest Episodes" stat counts should both go up.

---

## Scenario B: New Episode with a RETURNING Guest

Use this when a guest has been on the show before and already exists in the app.

---

### Step 1 — Publish on Spotify for Podcasters

Same as always.

---

### Step 2 — Open Claude Code and update the app

Tell Claude something like:

> "New episode 650 with Amit Duvedi. Here's the Spotify link: ..."

Claude will:

**In `index.html`:**
- Add the new episode to that guest's existing entry in the `GUESTS` array
- Update the episode count

**In `sw.js`:**
- Bump the cache version

No changes needed to `admin.html` — the guest name is already in the dropdown.

---

### Step 3 — Push to GitHub

```
git add index.html sw.js
git commit -m "Add episode [number] — [Guest Name]"
git push origin master
```

---

### Step 4 — Tag in admin.html (optional but recommended)

Even for returning guests, tagging the new episode ensures the main app picks it up
automatically on load — without waiting for you to manually update the code every time.

1. Open **admin.html** on your phone
2. Sign in
3. Find the episode → select the guest from the dropdown → Save

---

### Step 5 — Verify

Reload the main app and check the Guests tab. The returning guest's episode count should go up by 1.

---

## Scenario C: Solo Episode (no guest)

No app changes needed. Just publish on Spotify for Podcasters and tell Claude to bump the episode count:

> "Solo episode 651 just dropped."

Claude will update the count and bump the cache. Push to deploy.

---

## Newsletters — News Bites, NFL Recap, NFL Preview, College & Other Sports

You have four newsletters. Each is one image plus one Substack article, and each keeps only its
latest issue:

| Newsletter | When | Public page |
|---|---|---|
| 📰 **News Bites** | Every day | primosmusings.web.app/daily/ |
| 🏈 **NFL Recap** (the Aftermath) | Recap days | primosmusings.web.app/nfl/ |
| 🏈 **NFL Preview** | Preview days | primosmusings.web.app/nfl/ |
| 🏟️ **College & Other Sports** | College football, golf, tennis, chess and similar one-offs | primosmusings.web.app/college/ |

**Publishing one replaces only that newsletter's previous issue.** The others are never touched.
A normal day is one publish (News Bites). An NFL day is one more for each NFL newsletter.
A college, golf, tennis, or chess one-off is one more for College & Other Sports.

To publish (do it once per newsletter):
1. **Save the image from Grok.** Phone: press and hold the image → Save to Photos. PC: download it.
2. Open **primosmusings.web.app/admin.html** and sign in.
3. In **Newsletters**: pick **which newsletter** → **Choose image** → type the **one-line headline** →
   paste the **Substack article link** (optional) → check the date (already set to today) → **Publish**.
4. Tap **View it →** to see it live.

That's it. It goes live the moment you tap Publish. No push, no deploy, no Claude needed.

Good to know:
- **The headline matters.** Google can't read the words inside an image. The headline is what it reads.
- **The Substack link** becomes a "Read on Substack →" button. Copy the article's link from Substack (Share → Copy link). It must start with `https://`.
- **News Bites links its episode itself.** It gets a player for that day's News Bites episode, found by publish date. If the newsletter goes up before the episode, the player appears on its own once the episode is in the feed.
- **Made a mistake?** Publish again with the same newsletter picked. It replaces what's live. Or under **Live now** in admin, tap **Remove** next to that newsletter (can't be undone).
- An old NFL Preview, or an old College & Other Sports issue, stays up until you publish the next one of that same newsletter or tap **Remove**.
- The image is shrunk automatically (admin shows the before and after size) so it loads fast.
- **In the app (since v69):** newsletters have their own **Bites** tab, which lists every newsletter that's live, News Bites first with its Play button. On **Today**, the big episode card carries its newsletter's buttons (**📰 See the newsletter**, which opens the Bites tab at that image, and **Read on Substack →**). Below it, a **Bite card** shows the newest newsletter, unless the big card already links that same one. Today's other episodes are in the **Recent** list under it.
- **Share links:** `/daily/` for News Bites, `/nfl/` for the NFL ones, and `/college/` for College & Other Sports, so people without the app can read them.
- **Episodes and newsletters link to each other in the app, automatically.** When the newest episode has a matching newsletter, the big card on **Today** gets **📰 See the newsletter** (opens its image in Bites) and **Read on Substack →**. Each newsletter card in Bites other than News Bites gets a **▶ Play episode** button. Matching is by title and date:
  - an episode with "News Bites" in the title ↔ the News Bites newsletter on the **same day**
  - "Recap" with "NFL" **or** a week number ("Week 7") in the title ↔ the NFL Recap, **within 3 days**
  - "Preview" with "NFL" **or** a week number in the title ↔ the NFL Preview, **within 3 days**
  - a title about college football, CFP, golf, tennis, or chess ↔ College & Other Sports, **within 3 days**, unless the title already matched News Bites or NFL above

  So keep "Recap"/"Preview" and either "NFL" or "Week N" in NFL titles ("2026-27 Week 7 Recap : …" works).
  A title that names another sport ("French Open Tennis Week 1 Recap") is *not* treated as NFL. A college football, golf, tennis, or chess title that is not a News Bites or NFL episode links to College & Other Sports. Put "college football", "CFP", "golf", "tennis", or "chess" in that episode's title.
- **In Spotify for Creators** (the episode description), paste the links so listeners on Spotify and Apple can find them. Podcast apps can't show the image itself, so link to the page that shows it:
  ```
  📰 Read the full recap: <paste the Substack article link>
  🖼 See the newsletter: primosmusings.web.app/nfl/
  ```
  For a News Bites episode, use `primosmusings.web.app/daily/` instead. For a College & Other Sports episode, use `primosmusings.web.app/college/`.
- Help lives in **More → Help & FAQ**.

---

## Sport series — Golf, Cricket, F1, Tennis

A series keeps every episode. Adding one does not replace the others, and it does not touch News Bites, NFL Recap, NFL Preview or College & Other Sports.

| Sport | Public page |
|---|---|
| ⛳ **Golf** | primosmusings.web.app/golf/ |
| 🏏 **Cricket** | primosmusings.web.app/cricket/ |
| 🏎 **F1** | primosmusings.web.app/f1/ |
| 🎾 **Tennis** | primosmusings.web.app/tennis/ |

To add an episode:
1. Open **admin.html** and sign in. Stay on **Bites** and scroll to **Sport series**.
2. Pick the **sport**, name the **series** (for example LIV Golf), set the **episode number**, choose the **image**, type the **headline**, paste the **Substack link** if you have one, check the **date**, and tap **Add episode**.
3. The new episode is added to the list. Edit changes that one episode. Remove asks you to confirm first.

The Bites tab shows a card for each sport that has at least one episode. The card links to that sport's page, which lists every episode in order, with Play and Read on Substack.

Play finds the episode in the podcast feed when the title contains the series name and the episode number, such as "LIV Golf" and "Episode 5".

A new sport later is one line in `sports.js`, plus its address in `firebase.json`.

## Substack posts in the app — automatic, nothing to do

Every post on **primosmusings.substack.com** appears in the app by itself:
- **Bites → All posts**: every post, newest first, with search and filters (All, News Bites, NFL, Series, Other).
- **"Read the newsletter"** under an episode that has a matching post, on Today and in Episodes.
- **Today → About the show**: Subscribe free and All posts. **Menu → Substack** opens All posts too.

How it works, in two parts:
1. **Within minutes — the Cloudflare helper.** A phone can't read Substack directly, so the app asks a small helper on Cloudflare, **primosmusings-substack** (https://primosmusings-substack.primosmusings.workers.dev/latest), for the newest 20 posts. It sits next to the podcast feed helper in the same Cloudflare account (Workers & Pages). It only ever reads Primo's Substack feed. A new post shows up in the app within about 5 minutes.
2. **For keeps — the GitHub job.** **Substack posts for the app** (`.github/workflows/substack-refresh.yml`) runs every 2 hours and adds new posts to `substack.json` in the site, so older posts stay in the app after they drop off the newest 20. Substack blocks GitHub's servers, so the job reads the feed through the same helper. It commits and deploys only when there's something new.

If the helper ever stops answering, the app still shows everything in `substack.json`; new posts just wait for the job.

- **Need it sooner?** GitHub → Actions → **Substack posts for the app** → **Run workflow**. Or ask Claude to trigger it.
- **A yellow warning on a run is fine.** Substack sometimes refuses the helper for a few minutes ("Too Many Requests"). The job tries for about 2½ minutes, then gives up for that run without changing anything; the next run catches up. It only fails (red, and GitHub emails you) if the newest saved post is 3 days old. Then ask Claude to look.
- **Changing the helper:** its code is `workers/substack-helper.js` in this repo. To change it, edit that file, then in Cloudflare → Workers & Pages → **primosmusings-substack** → **Edit code**, paste the whole file over the old code and press **Deploy**. Sign in to Cloudflare in **Chrome** if Claude is doing it (Edge sign-ins aren't visible to Claude).
- **Matching episodes to posts** happens in the app, from the titles. To keep it working, keep titles as you write them now:
  - News Bites: "News Bites" and the date ("Dec 27") in both the episode and the post. Same day matches.
  - NFL: "Recap" or "Preview" and the week ("Week 15") in both. A post that starts with "Agenda" and names the week counts as that week's preview.
  - Anything else matches when the post's title is inside the episode's title, or a one-off post shares two or more story words with an episode from the same day or two.
- Don't edit `substack.json` by hand. The next run rewrites it.
- Run by hand on this PC (`node scripts/update-substack.mjs`), the script reads Substack's full post list, so it can rebuild every post from scratch if `substack.json` is ever lost. On GitHub it can only add from the newest 20.

## Database permissions (firestore.rules)

`firestore.rules` says who may read and write each part of the database. It is **not** sent by the normal push. A change to it goes live only when Claude deploys it from this PC, after the deploy checklist and your "yes":

```
firebase deploy --only firestore:rules --project primosmusings-b47f7
```

That command changes only the permissions, never the website. The GitHub job **Deploy Firestore rules** can't do it: Google refuses it ("The caller does not have permission"), because the GitHub robot account isn't allowed to change rules. That is why Sport series didn't save from Dec 15 until the rules went out on Dec 21.

**Who counts as the admin:** one exact account, listed by its User UID in `isAdmin()` at the top of `firestore.rules`. If you ever make a new admin login, its UID has to go there and the rules have to be deployed, or publishing fails with a permission error. The UID is in the Firebase console → Authentication → Users. It is not a password.

## The key GitHub publishes with

GitHub signs in to Google with a key to publish the site. You don't need to do anything with it day to day.

- **Where it is:** GitHub repo → Settings → Secrets and variables → Actions → `FIREBASE_SERVICE_ACCOUNT`. GitHub never shows it again once it's saved.
- **Whose key it is:** the Google account **github-deploy-620** in the Firebase project `primosmusings-b47f7`. Its only role is **Firebase Hosting Admin**, so it can publish the website and nothing else.

**To change the key** (do it straight away if it might have been seen by anyone):

1. Google Cloud console → IAM & Admin → Service Accounts → **github-deploy-620** → **Keys**. If the key may have been seen, delete it first. The site stays up; only publishing stops until step 3.
2. **Add key** → **Create new key** → **JSON**. A file downloads. Never put it in this folder, and never paste it into a chat.
3. Open the file in Notepad, copy everything, and paste it into the GitHub secret above → **Update secret**.
4. Delete the downloaded file, and any old key still on the Keys tab.
5. Ask Claude to test a publish.

Delete the **key**, not the whole account.

## SEO Pages — Automatic, Nothing To Do

Every episode has its own page at `primosmusings.web.app/episodes/`, so Google can find it.
**A GitHub job rebuilds those pages every night at about 10 PM Eastern** (9 PM after the clocks
change on Nov 1). It is the file `.github/workflows/daily-seo-refresh.yml`.

Each night it:
1. Reads the podcast feed and rebuilds every episode page
2. Does nothing if no episode page changed (no commit, no deploy)
3. If there are new episodes: checks that `sitemap.xml`, `robots.txt`, the Google check file and the episodes index are all still there, commits the new pages to `master`, and deploys

**Do not run `node scripts/generate-episodes.mjs` or `firebase deploy` by hand.** Deploying from
your folder puts pages on the live site that git doesn't have, and the next normal push removes
them. That already happened once (Oct 15). Let the job do it.

Good to know:
- A new episode appears in `/episodes/` the night it is published, not instantly.
- Need it sooner? GitHub → Actions → **Daily SEO episode pages** → **Run workflow**. Or ask Claude to trigger it.
- If a run fails, GitHub emails you and the log is in the Actions tab. A failed run never deploys.
- The script refuses to rebuild if the feed returns fewer episodes than we already have pages for. That stops a feed glitch from wiping the archive. If episodes were really removed, run it with `ALLOW_SHRINK=1`.
- Because the job commits to `master`, Claude pulls before pushing app changes.
- When you edit an episode title on Spotify, its page address changes and the old address stops working.
- Once in a while, open Google Search Console and resubmit `sitemap.xml` so Google rereads it sooner.

---

## Quick Reference

| What changed | Files to update | Also do |
|---|---|---|
| Any new episode (SEO pages) | Nothing — built automatically every night (~10 PM ET) | Don't run the generator or `firebase deploy` by hand |
| Newsletter (News Bites / NFL Recap / NFL Preview / College & Other Sports) | Nothing — publish in admin.html → Newsletters | Live instantly at /daily/, /nfl/, or /college/ |
| Sport series episode (Golf, Cricket, F1, Tennis) | Nothing — add in admin.html → Bites → Sport series | Adds to the list at /golf/, /cricket/, /f1/ or /tennis/. Does not replace other episodes |
| Poll for a big event | Nothing — create in admin.html → Polls | Live instantly on Home; gone 2 days after closing |
| New Substack post | Nothing — publish on Substack as usual | In the app within about 5 minutes (Bites → All posts, and the matching episode's "Read the newsletter" button) |
| New guest | `index.html` (count) · `sw.js` | Tag in admin.html — guest appears automatically |
| Returning guest | `index.html` (count) · `sw.js` | Tag in admin.html to add the new episode |
| Solo episode | `index.html` (count) · `sw.js` | Nothing — no tagging needed |
| Add full guest profile later | `index.html` (GUESTS array) · `admin.html` (datalist) · `sw.js` | Tell Claude: "New guest: Name, Sport" |

---

## Important Notes

- **Guest name must match exactly** between `index.html` and what you type/select in `admin.html`.
  The dropdown keeps this safe — always pick from the list for existing guests.
- **Firestore tags are the source of truth for new episodes** — once tagged, the main app reads
  them from Firestore automatically on every load. No redeploy needed just to show new tags.
- **Never push to GitHub without asking Claude to bump the SW cache version** (`sw.js`).
  If you forget, some users will see stale content until their browser refreshes on its own.
- **Admin page URL:** primosmusings.web.app/admin.html (bookmark this on your phone)
- **"Listen on your app" is automatic.** Every episode's ⋯ button (and the share button on Today's
  big card) opens one sheet with Spotify / Apple Podcasts / Amazon Music / YouTube Music / iHeart /
  Pocket Casts, plus the YouTube channel. Nothing to do per episode. The show links live in the
  `PLATFORMS` list in `index.html`; edit there if a platform's show address ever changes.
- **App layout (since v69):** four tabs at the bottom: **Today**, **Episodes**, **Bites**, **Guests**.
  The ☰ button at the top right opens the menu: About Me, Podcast Links, Contact, Substack, Help,
  Full Website. Old `?tab=listen` and `?tab=daily` links still open Episodes and Bites.
  **Bites** has two views (since v73): Latest issues (the newsletter images) and All posts (every
  Substack post). Menu → Substack and Today's "All posts" button open All posts.
- **The play count on Today** is `MANUAL_TOTAL_PLAYS` in `index.html` (12,627 as of Dec 12). The
  Sunday 8 PM scheduled task updates it from Spotify for Creators, if Spotify is signed in in
  Claude's browser. Or tell Claude the new number.
- **Platform stats live in different places:** Spotify for Creators total already includes
  Apple, Amazon, iHeart and Pocket Casts downloads. YouTube is separate (YouTube Studio).
  Amazon's own dashboard: podcasters.amazon.com (show claimed Feb 2023). Followers can be added
  up across platforms; plays should not (they'd be counted twice).
