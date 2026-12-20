# The Trading Floor (being renamed Trading Grounds)

| | |
|---|---|
| **Live app** (use this for testing and sharing) | https://the-trading-floor-green.vercel.app |
| Landing page | https://whisperingotter29.github.io/trading-grounds/ |
| Report a bug | https://docs.google.com/forms/d/e/1FAIpQLScW1G_BEU1HncIMEmhNXgvM4h-dt8T1VzZAq55mcKiSbFe_XQ/viewform (also linked from every page of the app) |
| Feedback form | https://docs.google.com/forms/d/e/1FAIpQLSeJ0w3AAMrQ9xkamegBcJvvmDU-46kA9L7X72-eOEIjG69C9A/viewform |

Static front end (HTML/CSS/JS, GSAP from cdnjs) backed by Supabase for accounts, database and media storage. Vercel runs `npm run build` (`build-web.mjs` copies the site into `www/`) and serves `www/`; pushing `main` deploys the live app.

## Environments
| | Production | Staging |
|---|---|---|
| Branch | `main` | `staging` |
| URL | https://the-trading-floor-green.vercel.app | Vercel previews of `staging`, developer use only |
| Supabase | `The-Trading-Floor` (`grcldjuolszcidfitxgo`) | `The-Trading-Floor-staging` (`oekffltpjxnpmzbqnwvk`), **paused since 2026-11-14** |

- Testers, reviewers and every shared link use the production URL. Staging previews load but show no data while the staging database is paused (the free Supabase plan allows two active projects).

- Work on `staging` (or a branch off it). Pushing `main` is what changes the live site.
- `build-web.mjs` writes `www/env.js`: `production` for Vercel's production build or an iOS build from `main`, `staging` for everything else. `data.js` also pins the live domain to production, and a local server run from the repo root uses staging.
- The staging database was cloned from production's schema on 2026-11-06, with the filter word lists, news sources, and recent news and creator clips copied over. It has no user accounts or posts.
- A database change goes to staging first (`apply_migration` on `oekffltpjxnpmzbqnwvk`), then to production when the branch is merged.
- Staging's `fetch-news` runs hourly. YouTube sources need a `YOUTUBE_API_KEY` secret on the staging project; RSS works without it.

## Backend
- Supabase project `The-Trading-Floor` (`grcldjuolszcidfitxgo`), plus the staging copy above. URLs and publishable keys are in `data.js` — the publishable key is meant to be public, access is controlled by row level security.
- Tables: `profiles`, `posts`, `comments`, `likes`, `saves`, `follows`, `strategies`, `strategy_follows`. Read views: `posts_feed`, `comments_list`, `strategies_list`, `profiles_stats`.
- Every table has RLS: anyone can read public content, you can only write rows that belong to you, and `saves` are private to you.
- Profile pictures are optional: squared and shrunk to 512px WebP in the browser, stored at `<user-id>/avatar/`, and shown instead of the three-letter badge. `Edit profile` on your own profile changes picture, name, badge, colour, markets and bio; handles are fixed.
- Uploads go to the public `media` bucket under `<user-id>/posts/` or `<user-id>/steps/`. 50 MB cap, images plus MP4/MOV/WebM.
- Safety: in-app reporting (`reports`), mutual blocking (`blocks`, applied inside the read views so every screen honours it), and self-serve account deletion via the `delete_my_account` RPC. Needed for App Store review (1.2, 5.1.1).
- Creator clips: public YouTube clips from trading channels (`category=creator`), shown in Replays and The Floor. Always credited to the channel, tagged YouTube, linked back, and never presented as a post by a site user. Players load only on tap.
- News: `news_items` + `news_sources` tables, filled by the `fetch-news` Edge Function on a 15-minute pg_cron schedule. Sources are public RSS feeds (YouTube per-channel feeds plus publisher feeds); no API keys. Only headline, link, thumbnail and a short summary are stored, and everything links back to the publisher.
- Profanity filter on profile handles, display names and badges only (DB trigger + `banned_terms`/`allowed_terms`). Captions, comments and strategy text are deliberately unfiltered.
- Auth: Google OAuth and emailed sign-in link/6-digit code. Sign-in is step one; the handle and badge profile is step two.

## Routes (hash-based)
- `#/` landing: opening-bell preloader, candle Scene, strategy book, replays, badge picker
- `#/floor` feed (filters, like, double-tap like, comments, save) and `Post a trade` composer (image or video upload, profit/loss in dollars, optional risk:reward)
- `#/replays` vertical snap feed of uploaded screen recordings (MP4, MOV, WebM)
- `#/news` market video and headlines pulled from public RSS feeds (see Backend)
- `#/explore` search across traders, trades and strategies (Instagram-style browse grid when the box is empty)
- `#/discover` strategy search, style and market filters, sorting
- `#/s/:id` strategy page (its own mini-site: cover, author stats, step tickets with checklists, trades using it, follow, fork)
- `#/builder` step-by-step strategy builder with live preview, publish, edit, fork
- `#/me` your profile (or a create-account prompt), `#/u/:handle` other profiles with Posts / Replays / Strategies tabs

Accounts are created in the sign-up sheet (name, handle, three-letter badge). Posting, liking, commenting, following and publishing ask for an account first.

## Editing
- Backend calls and keys: `data.js`
- Colors and fonts: `:root` tokens at the top of `styles.css`; empty states and sign-up in `floor.css`
- Scene timing: the `KF` keyframe table in `landing.js`

## iOS app (Capacitor)
The website is the single source of truth; the app in `mobile/` wraps the same files. See [mobile/README.md](mobile/README.md).
- `npm run ios:sync` installs the Capacitor packages, builds the site into `mobile/www/` and syncs the Xcode project; `npm run ios:open` opens Xcode. Needs a Mac with Xcode and an Apple Developer account for signing.
- The native project `mobile/ios/` is committed (signing, capabilities, Info.plist, icons). `www/` folders and `node_modules/` are gitignored.
- `native.js` is inert in a browser. Inside the app it sets the status bar, hides the splash, routes the back gesture through app history, opens outside links in the system browser, and exposes `tfPickPhoto`, `tfShare` and `tfTap`.
- Bundle id `app.thetradingfloor.ios`.

## CI/CD (GitHub Actions)
| Workflow | When | What |
|---|---|---|
| `ci.yml` | every push and PR | JavaScript parses, web build works, no staging or preview URLs in docs and pages |
| `uat.yml` | after each production deploy, daily, by hand | `tests/uat/run.py` against the live site in Chrome, Edge, Firefox and Safari; results in the run summary |
| `claude.yml` | every PR; `@claude` in issues and comments | Claude reviews against `CLAUDE.md`, or answers and makes changes. Needs `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` |
| `supabase.yml` | `supabase/functions/**` changes on `main`, or by hand | deploys `fetch-news` to production. Needs `SUPABASE_ACCESS_TOKEN` |

Vercel deploys through its own Git integration. Secrets go in GitHub (Settings > Secrets and variables > Actions), never in the repo.
## Before a public launch
- Enable the Google provider in Supabase Auth and add the site URL + redirect URLs.
- Add custom SMTP (Resend/SendGrid) — the built-in email sender is rate limited and testing-only.
- Turn off Vercel deployment protection so the site is publicly reachable.
- Add terms, privacy policy, reporting and account deletion.
