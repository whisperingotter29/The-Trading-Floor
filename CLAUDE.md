# CLAUDE.md

Context for Claude (Claude Code locally and the Claude GitHub Action) working in this repo.

## What this is
The Trading Floor, being renamed **Trading Grounds**: a social network where day traders post the trade (chart or screen recording, side, P/L) and publish step-by-step strategies. Static HTML/CSS/JS with hash routes, backed by Supabase. An iOS app wraps the same files with Capacitor.

## Where it runs
| | Production | Staging |
|---|---|---|
| Branch | `main` | `staging` (default working branch) |
| Web | https://the-trading-floor-green.vercel.app | Vercel preview deployments of `staging` |
| Vercel project | `the-trading-floor` (Git integration: a push deploys) | same project, preview environment |
| Supabase | `grcldjuolszcidfitxgo` (ap-southeast-2) | `oekffltpjxnpmzbqnwvk`, paused since 2026-11-14 |

- Pushing `main` changes the live site. `staging` carries work that is not released yet (new look, settings, following feed), so releases are cherry-picked: branch off `origin/main`, cherry-pick, then `git push origin <branch>:main`. Never push a local `main` that has staging commits in it.
- The free Supabase plan pauses an inactive project; the daily UAT workflow keeps production awake. If every data page says "Could not load this", check the project status first.
- Testers and every shared link use the production URL, never a preview or staging URL (CI fails on them in docs and pages).

## Layout
- Root: the website. `index.html` loads `monitor.js` (bug-report links, optional Sentry), `data.js` (Supabase client; the publishable key is public by design, RLS protects data), `app.js` (router and views), `landing.js` (GSAP landing scene), `charts.js`, `native.js` (inert in a browser).
- `build-web.mjs`: copies the files in its `FILES` list into `www/` (Vercel serves `www/`) or `--out <dir>`. A new file the site needs must be added to `FILES`.
- `mobile/` (staging): the Capacitor iOS project. `mobile/ios/` is committed; `npm run ios:sync` from the root installs and syncs. Needs Xcode.
- `supabase/functions/fetch-news`: the news and creator-clip fetcher, run by pg_cron every 15 minutes. Deployed by `.github/workflows/supabase.yml`. Schema migrations are not in the repo yet (issue #8); database changes go to staging first, then production.
- `tests/uat/run.py`: signed-out checks against the live site (Selenium). `docs/UAT.md` is the UAT plan, execution log and defect log.

## Rules
- Database security lives in RLS and read views, not in client code. Any new table needs RLS and policies.
- Never commit secrets: service-role keys, access tokens, the Sentry auth token. The Sentry DSN (public) goes in `SENTRY_DSN` in `monitor.js`.
- Creator clips are always credited to the YouTube channel and linked back; never present them as a user's post.
- Keep `docs/UAT.md` and `docs/V1_FEATURES.md` in step with user-facing changes.

## Commands
```bash
node build-web.mjs                                  # web build into www/
python3 -m http.server 5174                         # local preview from the repo root (talks to staging)
pip install selenium && python tests/uat/run.py chrome   # UAT checks against production
```
