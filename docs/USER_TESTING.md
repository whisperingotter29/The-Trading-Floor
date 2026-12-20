# User testing plan: 5, then 10, then 30-40 testers

Testers use the **live site**, https://the-trading-floor-green.vercel.app, and give feedback through the [feedback form](https://docs.google.com/forms/d/e/1FAIpQLSeJ0w3AAMrQ9xkamegBcJvvmDU-46kA9L7X72-eOEIjG69C9A/viewform). What counts as a pass, and the defects found so far, are in `docs/UAT.md`.

| Round | Goal | Due |
|---|---|---|
| 1 | 5 selected testers, 5 forms | Start now (2026-11-16) |
| 2 | Feedback from at least 10 users | Checkpoint 5, mid-December 2026 |
| 3 | 30-40 unique users, feedback analysed | End of 2026 / early 2027 |

## Once, before the first invite
1. **Google sign-in for outsiders.** Open Google Cloud Console, then Google Auth Platform, then Audience, and check the publishing status:
   - If it says "Testing", click **Publish app**. The app only asks for name, email and picture, so Google does not need to review it.
   - Or keep "Testing" and add each tester's Gmail under Test users (up to 100).
2. **Test it with someone outside the team.** Ask one friend to sign in with Google on the live site before you invite all five.
3. **Seed the Floor.** The posts and strategy from the MVP recording do this. Aim for at least 5 real trades and 1 strategy.
4. **Link responses to a sheet.** In the form's edit view, open Responses and click **Link to Sheets**.
5. Fill the [tester tracker](https://docs.google.com/spreadsheets/d/1X_lD9bCQk2W8Z4qL1hFcDQfwZE-5VIyFrS6YaNsLq80/edit) (Google Sheet, private to you) as you go.

## Round 1: five testers
**Who:** people who day-trade or are learning to, ideally:
- 2 or more on a phone
- 1 or more who has never seen the app
- 1 who trades futures and 1 who trades something else (forex, stocks or crypto)
- no more than 2 close friends, since they are too kind

**Invite** (send it yourself; edit to taste):

> Hey [name], I'm building Trading Grounds (the app still shows its old name, The Trading Floor), a social network where day traders post the trades they took (screenshot or screen recording, P/L, R:R) and the strategy behind them. Would you test it for about 15 minutes this week?
>
> 1. Go to https://the-trading-floor-green.vercel.app and sign in with **Google** (email sign-in isn't switched on for everyone yet).
> 2. Set up your profile, then post one real trade (a chart screenshot is enough).
> 3. Like or comment on someone's trade, follow a trader, and look at Replays and News.
> 4. Optional: write a strategy in the Strategy builder.
> 5. Fill in this form (3 minutes): https://docs.google.com/forms/d/e/1FAIpQLSeJ0w3AAMrQ9xkamegBcJvvmDU-46kA9L7X72-eOEIjG69C9A/viewform
>
> If something breaks, tap **Report a bug** (bottom of the left menu, or the bug icon at the top on a phone): it fills in your device and page for you. What it is: https://whisperingotter29.github.io/trading-grounds/
>
> Everything you post is public on the site. Anything that breaks or confuses you is exactly what I need to hear. Thanks!

**Follow-up after 2 days** if they haven't filled in the form:

> Quick nudge on The Trading Floor test: even 5 minutes and the form helps a lot. Anything confusing so far?

**Watch one in person (or on a call).** Ask one tester to share their screen and think aloud while doing the tasks. Don't help; just note where they hesitate. This finds more usability problems than any form.

## Round 2: at least 10 users (Checkpoint 5)
- Before inviting: ship the D1 and D2 fix (ready on branch `fix/phone-replays`) and fix issue #3 (account deletion leaves files). Set up custom email so people without Google can join:
  - Supabase dashboard (project The-Trading-Floor), Authentication, Emails, SMTP Settings
  - Host `smtp.gmail.com`, port `465`, username your Gmail address
  - Password: a Google **app password** (Google Account, Security, 2-Step Verification, App passwords). Type it into Supabase yourself; it never goes in a note or the repo.
- Sources: round 1 testers each bring 1-2 trader friends; a school or uni trading or investing club; one trading Discord you already belong to (read its self-promotion rules first).
- Count only people who signed in **and** sent the form.

## Round 3: 30-40 unique users
- Same invite, posted to 2-3 communities, plus everyone from rounds 1 and 2 sharing it once.
- Keep counting unique people (a name or email in the tracker), not form submissions.
- Analyse every 10 responses (below), not only at the end.

## Named tester round: 15-20 identifiable testers (after launch readiness)
From the December meeting with PJ: before Phase 2, get feedback from 15-20 testers you can name, so every response can be followed up.
- **Start only when** the UAT entry criteria in `docs/UAT.md` section 1 are all ticked (production database awake, Google sign-in published, the Floor seeded, form responses linked to a Sheet) and PJ has run the signed-in cases.
- **Identifiable** means each tester is a row in the tracker with their name, how you know them and a contact, and their feedback form response can be matched to that row (ask them to put their first name in the form's last question, or note the time they submitted). Tell them their name stays in your private tracker and is not shown in the presentation.
- **Mix:** at least 8 on a phone, at least 5 who have never seen the app, at least 3 who trade something other than futures, no more than 4 close friends.
- **Send** the round 1 invite. Track invited, signed up, posted, form done. Nudge after 2 days.
- **Compile** after the last response: run "Analysing feedback" above over all 15-20, copy each bug into the defect log with a D-number, and fill in the round's row in `docs/UAT.md` section 6.

## Feedback presentation (before Phase 2)
Ten slides, built from the compiled numbers, for PJ and the program:
1. Trading Grounds in one line, and what Phase 1 set out to prove.
2. Who tested: number of testers, phone vs laptop, markets they trade, how they were recruited.
3. What they did: % who signed up, posted a trade, interacted, wrote a strategy (from the tracker and the site).
4. Ratings: sign-up ease, posting ease, usefulness, look (averages out of 5) and NPS.
5. What worked: the top 3 praise themes, each with one short quote (no names).
6. What broke: bugs by severity, and which are already fixed (defect log).
7. What confused people: the top usability themes raised by 3 or more testers.
8. What they want next: feature votes (form Q10) ranked.
9. Phase 2 plan: what changes because of this feedback, and what does not, and why.
10. Asks and next checkpoint.

## Tester tracker columns
Name · How you know them · Device · Round · Invited (date) · Signed up (Y/N) · Posted a trade (Y/N) · Form done (Y/N) · Watched live (Y/N) · Notes

Signed up and posted can be checked on the site itself: their profile shows their posts.

## Analysing feedback (every 10 responses)
1. From the linked sheet, average Q3 (sign-up ease), Q4 (posting ease), Q5 (usefulness) and Q6 (look).
2. NPS from Q11: % who gave 9-10, minus % who gave 0-6.
3. Copy every answer to Q7-Q9 into a "Feedback log" tab. Tag each: bug, usability, feature request or praise. Give bugs a severity and a D-number in `docs/UAT.md`.
4. Count tags. A theme raised by 3 or more people is a finding.
5. Count Q10 votes (what to build next).
6. Write a 5-line summary for the round in `docs/UAT.md` section 6 (Results by round).

## Which fixes go in before the MVP is final
Only "valuable minor" fixes, all three of:
- they block or confuse a core task, or at least 2 testers raised them
- they take less than a day
- they don't change the database design

Everything else goes on the post-MVP list. Ship fixes to the live site in small batches, not during a tester's session.
