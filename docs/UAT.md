# Trading Grounds: User Acceptance Testing (UAT) Plan

## Project overview
This plan checks that the live web app meets its user stories and is ready for real traders, from the user's side. It follows the department's UAT template: environment and scope, an execution log, detailed test cases, a defect log and sign-off.

| Project detail | Information |
|---|---|
| Project name | Trading Grounds. The beta app still shows its old name, The Trading Floor; renaming waits for a trademark search. |
| Lead developer | Arjun |
| Testing mentor | PJ |
| UAT dates | Developer pre-check 2026-11-16, 2026-12-05 and 2026-12-20; PJ's production test at the next session; tester rounds from December 2026 |
| Link to production | https://the-trading-floor-green.vercel.app |
| GitHub repository | https://github.com/whisperingotter29/The-Trading-Floor |
| Version under test | `main` at ee2efcc (app code from 252bc6a, deployed 2026-12-05: Report a bug, Sentry wiring, the phone Replays fix) |
| Feedback form | https://docs.google.com/forms/d/e/1FAIpQLSeJ0w3AAMrQ9xkamegBcJvvmDU-46kA9L7X72-eOEIjG69C9A/viewform |
| Bug report form | https://docs.google.com/forms/d/e/1FAIpQLScW1G_BEU1HncIMEmhNXgvM4h-dt8T1VzZAq55mcKiSbFe_XQ/viewform (also linked from every page of the app) |

## 1. Test environment and scope
Testing runs on the hosted production app only, with the production database. Everything a tester posts is public.

**Browsers and devices**

| | Version (2026-12-20 run) | How it is tested |
|---|---|---|
| Chrome | 159 (Linux, GitHub Actions; also macOS locally) | Automated signed-out run, plus manual signed-in cases |
| Safari | 27.2 (macOS, GitHub Actions) | Automated signed-out run, plus manual signed-in cases |
| Edge | 159 (Linux, GitHub Actions) | Automated signed-out run, plus manual signed-in cases |
| Firefox | 162 (Linux, GitHub Actions) | Automated signed-out run, plus manual signed-in cases |
| Phone browsers | Safari on iPhone, Chrome on Android | Manual, by testers (UAT-14); layout also checked automatically at 390 px (Firefox: 500 px, its smallest window) |

The automated run is `tests/uat/run.py`. GitHub Actions (`.github/workflows/uat.yml`) runs it in all four browsers after each production deploy, every day, and on demand; each run's summary lists every check with its result.

**Integrations under test:** Supabase Auth (Google sign-in and email code), the Postgres database with row-level security, Supabase Storage for uploads (50 MB limit), the `fetch-news` Edge Function (RSS and YouTube, every 15 minutes), Google Forms (bug reports and feedback). Sentry crash reporting is wired in but stays off until its DSN is added.

**Excluded:** localhost and the staging environment (paused); the iPhone app (no TestFlight build yet); features built only on staging (settings and private accounts, the following feed, Trending, the new look); features not built (direct messages, notifications, verified P/L).

**Entry criteria (before inviting testers)**
- [x] Live site up; every page loads (section 2). The production database was paused from 2026-12-15 and restored on 2026-12-20 (D4).
- [x] Feedback form and bug report form accepting responses.
- [ ] Google sign-in works for an account outside the project team (Google Cloud, Google Auth Platform, Audience: publishing status **In production**).
- [ ] The Floor has content: at least 5 real trades (1 screen recording) and 1 strategy. Today it has none.
- [ ] Form responses linked to Google Sheets.

**Exit criteria (acceptance).** Across a round of testers: 80% complete UAT-02, 04, 06 and 08 without help; no open critical or high defect in the core loop (sign up, post, see it, interact); average sign-up ease and posting ease at least 4 out of 5; average usefulness at least 3.5 out of 5; every reported bug logged with a severity and a decision.

## 2. Test execution log
Latest automated run: 2026-12-20 15:25 UTC, GitHub Actions, signed out, against production, after the database was restored: every browser passed all 12 checks ([run 50643562982](https://github.com/whisperingotter29/The-Trading-Floor/actions/runs/50643562982)). An earlier run that day ([run](https://github.com/whisperingotter29/The-Trading-Floor/actions/runs/50581377013)) found the database paused (D4): UAT-01, 10, 11 and the sign-in step of UAT-21 were blocked. "Manual" means it needs a signed-in person (PJ or a tester).

| Test ID | User story | Expected result | Chrome | Safari | Edge | Firefox | Phone |
|---|---|---|---|---|---|---|---|
| UAT-01 | Browse without an account | Every main page loads in under 5 s with no error | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-02 | Join with Google and set up a profile | Profile created; lands on the Floor | Sign-in sheet: Pass (auto). Rest: Manual | Sign-in sheet: Pass (auto). Rest: Manual | Sign-in sheet: Pass (auto). Rest: Manual | Sign-in sheet: Pass (auto). Rest: Manual | Manual |
| UAT-03 | Sign in with an email code | Email arrives within a minute and signs in | Fail (D3) | Fail (D3) | Fail (D3) | Fail (D3) | Fail (D3) |
| UAT-04 | Post a trade from a screenshot | Post at the top of the Floor with the right P/L stamp | Manual | Manual | Manual | Manual | Manual |
| UAT-05 | Post a screen recording | Uploads, plays, appears in Replays | Manual | Manual | Manual | Manual | Manual |
| UAT-06 | Like, comment, save and share a post | Counts update; share link opens the post | Manual | Manual | Manual | Manual | Manual |
| UAT-07 | Follow a trader | Button shows Following; counts change | Manual | Manual | Manual | Manual | Manual |
| UAT-08 | Build and publish a strategy | Own page; listed in Discover | Manual | Manual | Manual | Manual | Manual |
| UAT-09 | Search Explore | Right results; clear "No matches" message | Pass (auto, no-match case) | Pass (auto, no-match case) | Pass (auto, no-match case) | Pass (auto, no-match case) | Manual |
| UAT-10 | Read News | Videos play; Headlines filter; publisher links | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-11 | Watch Replays | Clip plays; creator credit links to YouTube | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-12 | Report and block | Report confirmed; blocked trader hidden | Manual | Manual | Manual | Manual | Manual |
| UAT-13 | Delete a post and the account | Post gone everywhere; account removed | Manual | Manual | Manual | Manual | Manual |
| UAT-14 | Use it on a phone | Nothing cut off; no sideways scroll | Pass (auto, 390 px) | Pass (auto, 390 px) | Pass (auto, 390 px) | Pass (auto, 500 px) | Manual |
| UAT-15 | Read Terms and Privacy | Both pages load and read well | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-16 | Report a bug | Form opens with page, device and browser filled in | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-17 | Find, follow and fork a strategy | Following count changes; fork opens the builder | Manual | Manual | Manual | Manual | Manual |
| UAT-18 | Edit your profile and add a picture | "Profile saved"; changes stay after reload | Manual | Manual | Manual | Manual | Manual |
| UAT-19 | Stay signed in, then sign out | Still signed in on return; "Signed out" | Manual | Manual | Manual | Manual | Manual |
| UAT-20 | Filter the Floor and load more | Each filter matches; next 20 load | Manual | Manual | Manual | Manual | Manual |
| UAT-21 | Sign in when asked and carry on | Sign-in sheet on a write action; back on the same page after | Sign-in step: Pass (auto). Rest: Manual | Sign-in step: Pass (auto). Rest: Manual | Sign-in step: Pass (auto). Rest: Manual | Sign-in step: Pass (auto). Rest: Manual | Manual |
| UAT-22 | Edit your own strategy | "Strategy saved"; no Edit on others' strategies | Manual | Manual | Manual | Manual | Manual |
| UAT-23 | Open a shared post link | The post opens on top of the Floor | Manual | Manual | Manual | Manual | Manual |
| UAT-24 | See the landing page and enter the app | Intro plays; Enter the floor opens the Floor | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-25 | Find the app from the Trading Grounds landing page | Page loads; app and form links work; fits a phone | Pass (auto) | Pass (auto) | Pass (auto) | Pass (auto) | Manual |
| UAT-26 | Use the iPhone app | Sign-in, camera, share and back gesture work | Not in scope (no TestFlight build) | Not in scope (no TestFlight build) | Not in scope (no TestFlight build) | Not in scope (no TestFlight build) | Not in scope |

**2026-12-20 details.** Load times in all four browsers: the Floor under 1.2 s, Replays up to 1.0 s, News, Explore and Discover under 0.8 s, builder and Profile instant. News showed 24 videos and 7 source chips, and the CNBC chip showed only CNBC. Every Replays clip had a creator credit linking to YouTube. The bug form opened with the right browser chosen in each (Chrome, Safari, Edge, Firefox). News had not updated since 2026-12-15 while the database was paused; the first fetch after the restore ran at 15:30 UTC.

## 3. Detailed test cases (user stories)
Each case gives the user story, what has to be true first, the exact inputs, the steps and the expected result. A case passes only if every expected result is met.

### UAT-01: Browse without an account
- **User story:** As a trader who has never heard of the site, I want to look around before signing up, so that I can decide whether it is worth joining.
- **Prerequisites:** Signed out (private window). Internet connection.
- **Inputs:** none.
- **Steps:**
  1. Open https://the-trading-floor-green.vercel.app.
  2. Scroll the landing page to the footer.
  3. Click Enter the floor, then open each tab: The Floor, Replays, News, Explore, Strategy builder, Profile. Open Discover from the Floor's side panel or the landing footer.
- **Expected result:** Each page shows its content (or its empty state) in under 5 seconds with no "Could not load this" message. Nothing asks you to sign in until you try to post, like, comment, follow or save.
- **Remarks:** 2026-12-05 Chrome load times: Floor 1.5 s, Replays 0.6 s, News 0.4 s, Explore 0.4 s, Discover 0.2 s, builder and Profile instant.

### UAT-02: Join with Google and set up a profile
- **User story:** As a new trader, I want to join with my Google account and pick a handle and badge, so that my trades are credited to me.
- **Prerequisites:** Signed out. A Google account that has never used the site. Google sign-in published for outside users (section 1).
- **Inputs:** Display name `Test Trader`; handle `test.trader01`; badge `TTR`; badge colour Ticket paper; markets MES and MGC; bio `Testing for UAT`; optional profile picture (PNG under 50 MB).
- **Steps:**
  1. Click Post a trade. The sign-in sheet opens.
  2. Click Continue with Google and finish Google's screens.
  3. In Set up your profile, enter the inputs above and click Save profile.
  4. Negative checks before saving: a handle of `ab` (too short); a handle with a swear word; a badge of `T1` (letters only).
- **Expected result:** The toast says "Welcome to the floor, @test.trader01" and you are on the Floor; the rail shows your badge. Handle `ab` gives "Handles are 3 to 20 characters: lowercase letters, numbers, dots and underscores." An offensive handle is refused. The badge field only accepts letters and needs exactly three. In Edit profile the handle cannot be changed.

### UAT-03: Sign in with an email code
- **User story:** As a trader without a Google account, I want to sign in with my email, so that I can still join.
- **Prerequisites:** Signed out. An email inbox you can open.
- **Inputs:** Your email address; the 6-digit code from the email.
- **Steps:** Open the sign-in sheet, type the email, click Email me a sign-in link, then click the link in the email or type the code and click Sign in with code.
- **Expected result:** The email arrives within a minute; the link or code signs you in; first-time users see profile setup.
- **Remarks:** Fails today for anyone outside the project team (D3). Testers should use Google until custom SMTP is set up.

### UAT-04: Post a trade from a chart screenshot
- **User story:** As a trader, I want to post a trade I took with its chart and result, so that others see the trade and the reasoning, not just a P/L number.
- **Prerequisites:** Signed in with a profile. A chart screenshot (PNG or JPG, under 50 MB).
- **Inputs:** Market `MGC`; timeframe `5m`; session `New York`; side Long; result Profit; amount `420`; risk:reward `2.5`; caption `London low swept, entered on the 5m FVG retest.`
- **Steps:**
  1. Click Post a trade and upload the screenshot.
  2. Fill in the inputs above. Watch the line under the ticket.
  3. Click Post to the floor.
  4. Negative checks: post with no file; amount `abc`; risk:reward `-1`; a 60 MB file; a .pdf file.
- **Expected result:** The preview shows the image; the line reads "Shows on your post as +$420, risk:reward 1:2.5". After posting, the toast says "Posted to the floor", and the post is at the top of the Floor and on your profile with that P/L stamp and MGC 5m, New York, Long. Negative checks show: "Add a screenshot or screen recording of the trade."; "Enter the profit or loss as a dollar amount…"; "Write risk:reward as a number…"; "That file is over 50 MB…"; "That file type is not supported…".

### UAT-05: Post a screen recording of a trade
- **User story:** As a trader, I want to post a screen recording of my trade, so that people can watch how it played out.
- **Prerequisites:** Signed in. An MP4 or MOV under 50 MB.
- **Inputs:** The recording; market `MES`; side Short; result Loss; amount `150`; caption `Stopped out above the Asia high.`
- **Steps:** Post a trade, upload the video, fill in the inputs, post. Then open Replays.
- **Expected result:** The button shows "Uploading video…" while it uploads. The post plays muted in the Floor when in view and shows a −$150 stamp. The recording appears in Replays.

### UAT-06: Like, comment, save and share a post
- **User story:** As a trader, I want to react to other people's trades, so that I can join the conversation.
- **Prerequisites:** Signed in. At least one post by someone else on the Floor.
- **Inputs:** Comment `Clean entry. What was your stop?`
- **Steps:** On another trader's post: click like (or double-tap the media), type the comment and click Post, click save, click share.
- **Expected result:** The like count goes up by one at once and the heart fills; the comment appears under the post; save shows "Saved" and the bookmark fills (saved posts are private to you); share copies a link ("Link copied") that opens that post. Clicking like or save again undoes it.

### UAT-07: Follow a trader
- **User story:** As a trader, I want to follow traders I learn from, so that I can keep up with their trades.
- **Prerequisites:** Signed in. Another trader exists.
- **Inputs:** The other trader's handle.
- **Steps:** Search the handle in Explore, open their profile, click Follow. Check both profiles' follower and following counts. Click again to unfollow.
- **Expected result:** The button changes to Following; their follower count and your following count each go up by one, and back down after unfollowing.

### UAT-08: Build and publish a strategy
- **User story:** As a trader, I want to write my strategy step by step and publish it, so that others can follow it and I can tag my trades with it.
- **Prerequisites:** Signed in. One chart image for a step.
- **Inputs:** Name `London Sweep to FVG`; one-line summary `Fade the London sweep of the Asia range into a 5m fair value gap`; market MES; session London; timeframe 5m; style ICT; page look Ticket paper. Steps: (1) Setup "Mark the Asia range" with checklist item `Asia high and low marked`; (2) Trigger "London sweeps one side"; (3) Entry "Enter on the 5m FVG retest" with the step image.
- **Steps:**
  1. Open Strategy builder and fill in the inputs, using Add step for each step and Add for the checklist item.
  2. Negative checks: a name of `abc`; only one step; a step with no title.
  3. Click Publish strategy.
  4. Open Discover and search `London`.
- **Expected result:** The live preview updates as you type. Negative checks show "Give the strategy a name of at least 4 characters.", "Add at least 2 steps." and "Step 3 needs a title.". After publishing, the toast says "Strategy published" and the strategy opens as its own page in the chosen look with all three steps, the checklist and the image. It is listed in Discover. Your next trade can pick it under Strategy used.

### UAT-09: Search Explore
- **User story:** As a trader, I want to search for traders, markets and strategies, so that I can find what is relevant to me.
- **Prerequisites:** Content exists (at least one trader, an MGC post and a strategy).
- **Inputs:** A trader's handle; `MGC`; a strategy name; `zzqqxx` (no match).
- **Steps:** Type each input into the Explore search box; switch between the result filters.
- **Expected result:** Results update as you type and show the matching trader, the MGC trades and the strategy. `zzqqxx` shows "No matches." with a hint to try a handle, a market like MGC, or a strategy name.

### UAT-10: Read market News
- **User story:** As a trader, I want market news and video in one place, so that I do not have to leave the site before a session.
- **Prerequisites:** none (signed in or out).
- **Inputs:** none.
- **Steps:** Open News, play a video, switch to Headlines, pick one source chip, click a headline.
- **Expected result:** Videos play; Headlines shows source chips (8 on 2026-12-05, 7 on 2026-12-20) and headline cards; picking a source shows only that source; a headline opens the publisher's page in a new tab. News is no more than about 15 minutes old.

### UAT-11: Watch Replays
- **User story:** As a trader, I want a vertical feed of trade recordings and creator clips, so that I can learn from how other people trade.
- **Prerequisites:** none.
- **Steps:** Open Replays, scroll through a few clips, turn sound on, click the creator's name.
- **Expected result:** The clip in view plays and the others pause; sound turns on and off; the creator credit opens their video on YouTube. On a phone the clip and its buttons fit the screen (fixed 2026-12-05, D1).

### UAT-12: Report and block
- **User story:** As a trader, I want to report bad content and block people, so that the floor stays useful and safe.
- **Prerequisites:** Signed in. Two accounts (A and B); B has a post.
- **Inputs:** Reason "Spam or misleading"; detail `UAT test report, please ignore`.
- **Steps:** As A, open B's post menu, Report post, pick the reason, add the detail, Send report. Then Block this trader and confirm. Check the Floor as A and as B. Then unblock from B's profile.
- **Expected result:** "Report sent. Thank you." While blocked, A does not see B's posts or comments and B does not see A's. After unblocking, both appear again.

### UAT-13: Delete a post, then the account
- **User story:** As a trader, I want to delete what I posted and my whole account, so that I stay in control of my data.
- **Prerequisites:** Signed in with a test account that has a post. Run the account part last.
- **Inputs:** The account's handle, typed exactly.
- **Steps:** Delete one of your posts from its menu. Then on Profile choose Delete account, type a wrong handle once, then the right one, and click Delete my account.
- **Expected result:** "Post deleted" and the post is gone from the Floor, Replays and your profile. A wrong handle gives "Type your handle exactly to confirm." The right one signs you out with "Your account has been deleted." and the profile no longer opens.
- **Remarks:** Uploaded files stay in storage after account deletion (defect #3).

### UAT-14: Use it on a phone
- **User story:** As a trader on my phone, I want every page to fit the screen, so that I can use the site on the go.
- **Prerequisites:** A phone (iPhone Safari or Android Chrome).
- **Steps:** Repeat UAT-01, UAT-04, UAT-06 and UAT-11 on the phone.
- **Expected result:** No page needs sideways scrolling; nothing is cut off; buttons are easy to tap; the bottom tab bar and the top bar (with the Report a bug icon) stay visible.
- **Remarks:** 2026-12-05, Chrome at 390 px: no sideways overflow on the Floor, Replays, News, Explore, Discover or the builder; the Replays clip fits exactly.

### UAT-15: Read the Terms and Privacy pages
- **User story:** As a trader, I want to read the terms and how my data is used, so that I know what I am agreeing to.
- **Steps:** From the landing page footer open Privacy, then Terms.
- **Expected result:** Both load and are readable on desktop and phone. Privacy is dated 5 December 2026 and lists Supabase, Vercel, Sentry and Google Forms.

### UAT-16: Report a bug
- **User story:** As a tester, I want to report a problem from the page where it happened, so that the developer can reproduce and fix it.
- **Prerequisites:** none (signed in or out).
- **Inputs:** What went wrong `Test report from UAT, please ignore`; steps `1. Opened Replays 2. Clicked Report a bug`; expected `Nothing, this is a test`; severity Low.
- **Steps:** Open Replays. Click Report a bug (bottom of the left rail on a laptop; the bug icon at the top on a phone). Fill in the inputs and submit.
- **Expected result:** The bug form opens in a new tab with "Where in the app?" set to Replays, Device and Browser already chosen, and Page link and Technical details filled in. Submitting shows the thank-you message, and the response appears in the form's Responses tab.
- **Remarks:** 2026-12-05 Chrome: the link carried area Replays, browser Chrome, device Laptop or desktop, and the form showed them selected.

### UAT-17: Find, follow and fork a strategy
- **User story:** As a trader, I want to find strategies other people published and follow or copy them, so that I can learn and adapt them.
- **Prerequisites:** Signed in. A strategy published by someone else.
- **Steps:** Open Discover, sort by Most followed, Most forked and Newest, filter by a market, open a strategy, click Follow strategy, then Fork into builder.
- **Expected result:** Sorting and filtering change the order and list. Follow strategy changes to Following and the following count goes up by one. Fork opens the builder with a copy of the steps; publishing it makes a new strategy credited to you, and the original's fork count goes up.

### UAT-18: Edit your profile and add a picture
- **User story:** As a trader, I want to change how my profile looks after joining, so that it stays accurate.
- **Prerequisites:** Signed in with a profile. A square-ish photo (PNG or JPG).
- **Inputs:** Display name `Test Trader Two`; bio `Edited during UAT`; markets add MNQ; badge colour changed; the photo.
- **Steps:** Open Profile, click Edit profile, change the inputs and add the picture, click Save changes. Reload the page.
- **Expected result:** The toast says "Profile saved". The new name, bio, markets and picture show on your profile and on your posts, and they are still there after reloading. The picture replaces the three-letter badge. The handle field cannot be changed.

### UAT-19: Stay signed in, then sign out
- **User story:** As a trader, I want to stay signed in between visits and be able to sign out, so that I do not have to log in every time but can leave a shared computer safely.
- **Prerequisites:** Signed in with a profile.
- **Steps:**
  1. Close the tab, open the site again from a new tab.
  2. On Profile, click Sign out.
  3. Click Post a trade.
- **Expected result:** Step 1: still signed in (your badge is in the rail). Step 2: the toast says "Signed out" and the Floor shows Join instead of your badge. Step 3: the sign-in sheet opens.

### UAT-20: Filter the Floor and load more
- **User story:** As a trader, I want to filter the feed to what interests me and keep scrolling, so that I can find relevant trades quickly.
- **Prerequisites:** At least 25 posts on the Floor, with photos, videos, wins and losses (R1).
- **Steps:** On the Floor click each filter chip: For you, Following, Photos, Videos, Wins, Losses. On For you, scroll to the bottom.
- **Expected result:** Each chip highlights and the list changes to match it (Photos shows only images, Wins only positive P/L, and so on). An empty filter says "No posts match this filter yet." (Following with nobody followed: "No posts from people you follow yet."). Scrolling to the bottom loads the next 20 posts with no duplicates.

### UAT-21: Sign in when asked and carry on
- **User story:** As a visitor, I want to be asked to join only when I try to do something, and then have that action finish, so that joining does not lose what I was doing.
- **Prerequisites:** Signed out, with an existing account.
- **Steps:**
  1. In Replays, click like on a clip. The sign-in sheet opens.
  2. Sign in with Google.
  3. Separately: in the Strategy builder, type a strategy name and two steps while signed out, click Publish strategy, then sign in.
- **Expected result:** Step 1 opens "Sign in to the floor". After Google sign-in you come back to the page you were on (Replays), signed in, and one more click on like counts. The builder draft comes back after signing in with its name and steps (step images need adding again) and publishes.
- **Remarks:** The signed-out part (step 1) is automated as UAT-21a.

### UAT-22: Edit your own strategy
- **User story:** As a trader, I want to fix or improve a strategy I published, so that followers see the current version.
- **Prerequisites:** Signed in; a strategy you published (UAT-08).
- **Inputs:** New summary `Updated during UAT`; a fourth step, Stop, "Stop above the sweep high".
- **Steps:** Open your strategy page, click Edit strategy, change the inputs, click Save changes. Then open someone else's strategy.
- **Expected result:** The toast says "Strategy saved" and the page shows the new summary and four steps. Someone else's strategy has no Edit strategy button, only Follow and Fork.

### UAT-23: Open a shared post link
- **User story:** As someone who was sent a link to a trade, I want it to open that trade straight away, so that I can see what my friend posted.
- **Prerequisites:** A share link copied in UAT-06. A second browser that is signed out.
- **Steps:** Paste the link into the signed-out browser.
- **Expected result:** The Floor opens with that post on top in a window, with its chart or video, ticket and comments. Liking or commenting asks to sign in.

### UAT-24: See the landing page and enter the app
- **User story:** As a first-time visitor, I want a short introduction to what the site is, so that I know what I am looking at before I enter.
- **Prerequisites:** none. To check reduced motion, turn on Reduce motion in the operating system's accessibility settings.
- **Steps:** Open the site's home page. Wait for the opening bell. Scroll to the bottom. Click Enter the floor.
- **Expected result:** The opening bell plays once and clears within a few seconds; the candle scene, strategy book and replays play as you scroll; the tab title is "The Trading Floor"; Enter the floor opens the Floor. With Reduce motion on, the page appears without the animations.

### UAT-25: Find the app from the Trading Grounds landing page
- **User story:** As someone who heard about Trading Grounds, I want a simple page that explains it and links to the app and the beta forms, so that I can try it and give feedback.
- **Prerequisites:** none.
- **Steps:** Open https://whisperingotter29.github.io/trading-grounds/ on a laptop and on a phone. Read the page. Click the link to the app, then the feedback form and bug form links.
- **Expected result:** The page loads with the title "Trading Grounds: a social network for day traders", fits the phone screen with no sideways scroll, the app link opens https://the-trading-floor-green.vercel.app, and both form links open their Google Forms.

### UAT-26: Use the iPhone app
- **User story:** As a trader on an iPhone, I want an app with camera upload and native sharing, so that posting from my phone is quick.
- **Prerequisites:** A TestFlight build (not yet available).
- **Steps:** Install from TestFlight; sign in with Google (returns to the app); post a trade with the camera button; share a post; swipe back.
- **Expected result:** Google sign-in returns to the app signed in; the camera and photo library open; sharing uses the iPhone share sheet; swiping back goes to the previous screen.
- **Remarks:** Out of scope until there is a TestFlight build. Listed so every user story has a case.

## 4. Defect log
Severity: **critical** blocks the core loop for everyone; **high** blocks a core task for some testers; **medium** works but is wrong or confusing; **low** is cosmetic.

| Defect ID | Severity | Description | Steps to reproduce | Status |
|---|---|---|---|---|
| D1 | Medium | Replays: on phones the creator clip was pushed right and cut off and the action row ran off the screen. | Open Replays at 375 px wide. | Fixed, live 2026-12-05 (252bc6a). Verified at 390 px in Chrome. |
| D2 | Low | Signed out, Profile kept the previous page's tab title. | Open the builder, then Profile, signed out. | Fixed, live 2026-12-05. Verified in Chrome. |
| D3 | High (for testers) | Email sign-in only reaches the project team, so a tester without Google cannot join. | Sign in with an outside email address; no email arrives. | Open. Testers use Google; custom SMTP in Supabase before round 2. |
| #3 | Medium | Deleting an account leaves its uploaded files in the public media bucket, though the Privacy page says they are deleted. | Delete an account that posted media; the file URL still opens. | Open. Fix before round 2. |
| #4 | Low | Notification and display preferences can be read through the API. | Query the preferences table with the public key. | Later. |
| D4 | Critical | The production Supabase project was paused for inactivity (free plan), so the Floor, Replays and News showed "Could not load this." and Explore and Discover came back empty, each after about 7 seconds. News stopped updating after 2026-12-15. Found by the automated run on 2026-12-20 in all four browsers. | Open any data page. | Fixed 2026-12-20: project restored (Daybook's Supabase project was paused to free a free-plan slot); all four browsers pass 12 of 12 and news updates again. Prevention: the daily UAT workflow visits the site every day. |
| R1 | Readiness | The Floor is empty: 0 posts, 0 strategies. | Open the Floor. | Open. Seed before round 1. |

New bugs come in through the bug report form. Copy each one here with the next D-number, a severity and a decision (fix now, fix later or won't fix).

## 5. How feedback is collected and analysed
- **Collect:** each tester gets the site link, the task list (section 3, in plain words), the feedback form and the bug form. Track them in the tester tracker (name, device, invited, signed up, posted, form done). See `docs/USER_TESTING.md`.
- **Tag** every free-text answer as bug, usability, feature request or praise. Bugs get a severity and a D-number here.
- **Measure:** averages for sign-up ease, posting ease, usefulness and look; NPS (% of 9-10 minus % of 0-6); votes for what to build next.
- **Minor fixes** go in before the MVP is final only if they block or confuse a core task or were raised by at least 2 testers, take under a day, and do not change the database design.

## 6. Results by round
| Round | Testers | Core tasks completed | Sign-up ease | Posting ease | Usefulness | NPS | New bugs | Accepted? |
|---|---|---|---|---|---|---|---|---|
| 1 (5 testers) | 0 / 5 | | | | | | | |
| 2 (at least 10) | | | | | | | | |
| 3 (30-40) | | | | | | | | |

## 7. Final sign-off
The system is acceptable for wider testing once every case above has run in Chrome, Safari, Edge and Firefox and no critical or high defect is open, apart from D3, which has a workaround (Google sign-in).

| Role | Name | Signature | Date |
|---|---|---|---|
| Student developer | Arjun | | |
| Project mentor | PJ | | |
| Strategist | | | |
