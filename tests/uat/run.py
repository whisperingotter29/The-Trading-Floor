#!/usr/bin/env python3
"""Signed-out UAT checks against the live site (docs/UAT.md, section 2).

    pip install selenium
    python tests/uat/run.py chrome            # or edge, firefox, safari
    python tests/uat/run.py edge --out uat-out --base https://the-trading-floor-green.vercel.app

Writes <out>/<browser>.json and screenshots, prints one line per check, and
exits 1 if any check fails. Selenium Manager fetches the right driver.
Safari needs "Allow remote automation" (or `sudo safaridriver --enable`).
"""
import argparse, json, os, sys, time
from urllib.parse import urlparse, parse_qs

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

PROD = 'https://the-trading-floor-green.vercel.app'
LANDING = 'https://whisperingotter29.github.io/trading-grounds/'
BUG_ENTRY = {'area': 'entry.1593390939', 'device': 'entry.957472381', 'browser': 'entry.1082277089',
             'page': 'entry.1361666676', 'tech': 'entry.342175881'}
EXPECT_BROWSER = {'chrome': 'Chrome', 'edge': 'Edge', 'firefox': 'Firefox', 'safari': 'Safari'}
ROUTES = ['floor', 'replays', 'news', 'explore', 'discover', 'builder', 'me']
# a route has finished loading when #main no longer holds only the loading block
LOADED = """const m = document.querySelector('#main');
return !!m && !m.querySelector(':scope > .page > .loading:only-child');"""


def make_driver(name):
    if name in ('chrome', 'edge'):
        o = webdriver.ChromeOptions() if name == 'chrome' else webdriver.EdgeOptions()
        o.add_argument('--headless=new'); o.add_argument('--window-size=1280,900')
        o.add_argument('--no-sandbox'); o.add_argument('--disable-dev-shm-usage')
        return webdriver.Chrome(options=o) if name == 'chrome' else webdriver.Edge(options=o)
    if name == 'firefox':
        o = webdriver.FirefoxOptions(); o.add_argument('-headless')
        d = webdriver.Firefox(options=o); d.set_window_size(1280, 900); return d
    if name == 'safari':
        d = webdriver.Safari(); d.set_window_size(1280, 900); return d
    raise SystemExit(f'unknown browser {name}')


class Run:
    def __init__(self, d, browser, out, base):
        self.d, self.browser, self.out, self.base = d, browser, out, base
        self.results = []

    def check(self, cid, name, fn):
        t = time.time()
        try:
            ok, detail = fn()
        except Exception as e:  # a crash in a check is a fail, not a crash of the run
            ok, detail = False, f'{type(e).__name__}: {str(e).splitlines()[0][:200]}'
        self.results.append({'id': cid, 'name': name, 'pass': bool(ok), 'detail': detail, 'secs': round(time.time() - t, 1)})
        print(f"{'PASS' if ok else 'FAIL'}  {cid:8} {name}: {detail}", flush=True)

    def shot(self, label):
        try: self.d.save_screenshot(os.path.join(self.out, f'{self.browser}-{label}.png'))
        except Exception: pass

    def js(self, s, *a): return self.d.execute_script(s, *a)

    def wait(self, cond_js, secs=10):
        WebDriverWait(self.d, secs, poll_frequency=0.1).until(lambda d: d.execute_script(cond_js))

    def open_route(self, r):
        """Go to #/r and return seconds until it rendered."""
        self.js("location.hash = '#/' + arguments[0]", r)
        t = time.time()
        self.wait(f"return location.hash.startsWith('#/{r}') && document.querySelector('#main') && (function(){{{LOADED}}})()", 15)
        return time.time() - t

    def close_sheet(self):
        self.js("document.querySelectorAll('.sheet [data-act=close]').forEach(b => b.click())")
        time.sleep(0.3)

    def sheet_title(self):
        return self.js("const h = document.querySelector('.sheet h2'); return h && h.offsetParent ? h.textContent.trim() : ''")


def run(browser, out, base, landing):
    os.makedirs(out, exist_ok=True)
    d = make_driver(browser)
    R = Run(d, browser, out, base)
    caps = d.capabilities
    version = caps.get('browserVersion') or caps.get('version') or '?'
    try:
        # UAT-24: the app's own landing page and its opening-bell intro
        def landing_intro():
            d.get(base + '/#/')
            R.wait("const p = document.querySelector('#pre'); return !p || p.classList.contains('gone')", 12)
            links = R.js("return [...document.querySelectorAll('a[href=\"#/floor\"]')].filter(a => /Enter the floor/.test(a.textContent)).length")
            title = d.title
            R.shot('landing')
            R.js("[...document.querySelectorAll('a[href=\"#/floor\"]')].find(a => /Enter the floor/.test(a.textContent)).click()")
            R.wait("return location.hash === '#/floor' && !!document.querySelector('#main')", 10)
            return links >= 1 and title == 'The Trading Floor', f'intro finished, {links} "Enter the floor" links, title "{title}", link opens the Floor'
        R.check('UAT-24', 'Landing intro and Enter the floor', landing_intro)

        # UAT-01: every main page loads in under 5 s with no error
        def browse():
            times, bad = {}, []
            for r in ROUTES:
                times[r] = round(R.open_route(r), 1)
                if R.js("return /Could not load this/.test(document.querySelector('#main').textContent)"): bad.append(r)
                R.shot(f'route-{r}')
            slow = [r for r, s in times.items() if s >= 5]
            return not bad and not slow, ', '.join(f'{r} {s}s' for r, s in times.items()) + (f'; errors on {bad}' if bad else '')
        R.check('UAT-01', 'Browse every page signed out', browse)

        # UAT-02 (first step): a write action opens the sign-in sheet
        def signin_sheet():
            R.open_route('floor')
            R.js("[...document.querySelectorAll('[data-act=compose]')].find(b => b.offsetParent).click()")
            R.wait("const h = document.querySelector('.sheet h2'); return h && h.offsetParent", 5)
            t = R.sheet_title(); g = R.js("return !!document.querySelector('#auGoogle')")
            R.shot('signin-sheet'); R.close_sheet()
            return t == 'Sign in to the floor' and g, f'"Post a trade" opens "{t}" with Continue with Google'
        R.check('UAT-02a', 'Post a trade asks to sign in', signin_sheet)

        # UAT-21 (signed-out part): liking a clip asks to sign in too
        def gate_like():
            R.open_route('replays')
            R.wait("return !!document.querySelector('[data-act=clip-like]')", 10)
            R.js("document.querySelector('[data-act=clip-like]').click()")
            R.wait("const h = document.querySelector('.sheet h2'); return h && h.offsetParent", 5)
            t = R.sheet_title(); R.close_sheet()
            return t == 'Sign in to the floor', f'Like on a Replays clip opens "{t}"'
        R.check('UAT-21a', 'Like asks to sign in', gate_like)

        # UAT-09: Explore, no-match case
        def explore():
            R.open_route('explore')
            box = d.find_element(By.ID, 'exq'); box.clear(); box.send_keys('zzqqxx')
            R.wait("return /No matches\\./.test(document.querySelector('#main').textContent)", 8)
            hint = R.js("return /Try a handle, a market like MGC/.test(document.querySelector('#main').textContent)")
            return hint, '"zzqqxx" shows "No matches." with the search hint'
        R.check('UAT-09', 'Explore no-match message', explore)

        # UAT-10: News videos, Headlines, a source filter, publisher links
        def news():
            R.open_route('news')
            R.wait("return document.querySelectorAll('.nreels .reel, .nreels > *:not(.feed-more)').length > 0", 10)
            vids = R.js("return document.querySelectorAll('.nreels > *:not(.feed-more)').length")
            R.js("document.querySelector('[data-act=news-tab][data-t=article]').click()")
            R.wait("return document.querySelectorAll('.ncard.nart').length > 0", 10)
            chips = R.js("return [...document.querySelectorAll('[data-act=news-src]')].map(b => b.dataset.v)")
            src = 'CNBC' if 'CNBC' in chips else chips[1]
            R.js("document.querySelector(`[data-act=news-src][data-v='${arguments[0]}']`).click()", src)
            R.wait("return document.querySelectorAll('.ncard.nart').length > 0 && [...document.querySelectorAll('.ncard.nart .nsrc')].every(s => s.textContent === arguments[0])".replace('arguments[0]', json.dumps(src)), 10)
            cards = R.js("return [...document.querySelectorAll('.ncard.nart')].map(a => [a.target, new URL(a.href).host])")
            off = all(t == '_blank' and h and h != urlparse(base).netloc for t, h in cards)
            R.shot('news')
            return vids > 0 and len(chips) > 1 and off, f'{vids} videos, {len(chips) - 1} source chips, {src} filter shows only {src} ({len(cards)} cards), links open the publisher in a new tab'
        R.check('UAT-10', 'News videos, headlines and filter', news)

        # UAT-11: Replays creator clip and credit
        def replays():
            R.open_route('replays')
            R.wait("return !!document.querySelector('.clip-reel .clip-credit a')", 10)
            href = R.js("return document.querySelector('.clip-reel .clip-credit a').href")
            w = R.js("return Math.round(document.querySelector('.clip-reel .clip-screen').getBoundingClientRect().width)")
            tag = R.js("return !!document.querySelector('.clip-reel .yt-tag')")
            return 'youtube.com/watch' in href and tag and w > 0, f'clip {w}px wide, tagged YouTube, credit links to {urlparse(href).netloc}'
        R.check('UAT-11', 'Replays clip with creator credit', replays)

        # D2: signed-out Profile has its own tab title
        def d2():
            R.open_route('builder'); R.open_route('me')
            return d.title == 'Profile | The Trading Floor', f'title "{d.title}"'
        R.check('D2', 'Signed-out Profile title', d2)

        # UAT-16: Report a bug link is prefilled, and the form shows the answers chosen
        def bug():
            R.open_route('replays')
            href = R.js("""const a = [...document.querySelectorAll('a[data-bug]')].find(x => x.offsetParent);
                a.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); return a.href;""")
            q = {k: parse_qs(urlparse(href).query).get(v, [''])[0] for k, v in BUG_ENTRY.items()}
            want = EXPECT_BROWSER[browser]
            ok = q['area'] == 'Replays' and q['browser'] == want and q['device'] == 'Laptop or desktop' and '#/replays' in q['page']
            d.get(href)
            R.wait("return document.querySelectorAll('[role=radio][aria-checked=true]').length >= 2", 15)
            picked = R.js("return [...document.querySelectorAll('[role=radio][aria-checked=true]')].map(r => r.getAttribute('data-value') || r.getAttribute('aria-label'))")
            R.shot('bug-form')
            return ok and len(picked) >= 2, f"link: area {q['area']}, browser {q['browser']}, device {q['device']}; form shows {picked} selected"
        R.check('UAT-16', 'Report a bug opens a prefilled form', bug)

        # UAT-15: Terms and Privacy
        def legal():
            out = []
            for p, must in (('privacy', ['5 December 2026', 'Sentry', 'Google Forms']), ('terms', [])):
                d.get(f'{base}/{p}')
                R.wait("return document.readyState === 'complete' && !!document.querySelector('h1')", 10)
                text = R.js("return document.body.innerText")
                miss = [m for m in must if m not in text]
                out.append((p, not miss and len(text) > 1000, miss))
            return all(o[1] for o in out), '; '.join(f"{p} {'ok' if ok else 'missing ' + str(m)}" for p, ok, m in out)
        R.check('UAT-15', 'Terms and Privacy load', legal)

        # UAT-25: the Trading Grounds landing page and its links
        def pages_landing():
            d.get(landing)
            R.wait("return document.readyState === 'complete'", 10)
            hrefs = R.js("return [...document.querySelectorAll('a')].map(a => a.href)")
            app = any(urlparse(h).netloc == urlparse(base).netloc for h in hrefs)
            forms = sum('docs.google.com/forms' in h for h in hrefs)
            R.shot('pages-landing')
            return 'Trading Grounds' in d.title and app and forms >= 2, f'title "{d.title}", links to the app: {app}, form links: {forms}'
        R.check('UAT-25', 'Trading Grounds landing page', pages_landing)

        # UAT-14: phone width, no sideways scroll, bug icon in the top bar
        def phone():
            to_phone(d, browser)
            d.get(base + '/#/floor'); R.wait(LOADED, 15)
            width = R.js("return window.innerWidth")
            over = {}
            for r in ['floor', 'replays', 'news', 'explore', 'discover', 'builder']:
                R.open_route(r); time.sleep(0.4)
                sw = R.js("return document.documentElement.scrollWidth"); vw = R.js("return window.innerWidth")
                if sw > vw + 1: over[r] = sw
                R.shot(f'phone-{r}')
            bug_icon = R.js("const b = document.querySelector('.topbar .bug-ico'); return !!b && b.offsetParent !== null")
            R.open_route('replays')
            clip = R.js("const c = document.querySelector('.clip-reel .clip-screen'); if (!c) return null; const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]")
            vw = R.js("return window.innerWidth")
            d.get(landing); R.wait("return document.readyState === 'complete'", 10)
            land_over = R.js("return document.documentElement.scrollWidth > window.innerWidth + 1")
            ok = not over and bug_icon and not land_over and (clip is None or (clip[0] >= 0 and clip[1] <= vw + 1))
            return ok, f'{width}px wide: sideways overflow on {over or "no page"}; Replays clip {clip}; bug icon in top bar: {bug_icon}; landing page overflow: {land_over}'
        R.check('UAT-14', 'Phone layout', phone)
    finally:
        d.quit()

    res = {'browser': browser, 'version': version, 'base': base, 'ran_at': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()),
           'passed': sum(r['pass'] for r in R.results), 'total': len(R.results), 'results': R.results}
    with open(os.path.join(out, f'{browser}.json'), 'w') as f: json.dump(res, f, indent=2)
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a') as f:
            f.write(f"### {browser} {version}: {res['passed']}/{res['total']} passed\n\n| Check | Result | Detail |\n|---|---|---|\n")
            for r in R.results: f.write(f"| {r['id']} {r['name']} | {'Pass' if r['pass'] else '**Fail**'} | {r['detail'].replace('|', '/')} |\n")
            f.write('\n')
    print(f"\n{browser} {version}: {res['passed']}/{res['total']} passed")
    return res['passed'] == res['total']


def to_phone(d, browser):
    """Make the page 390 px wide. Chromium uses device emulation; others resize the window
    (Safari has a minimum window width, so the check reports the width it got)."""
    if browser in ('chrome', 'edge'):
        d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 3, 'mobile': True})
    else:
        d.set_window_size(390, 844)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('browser', choices=list(EXPECT_BROWSER))
    ap.add_argument('--out', default='uat-out')
    ap.add_argument('--base', default=PROD)
    ap.add_argument('--landing', default=LANDING)
    a = ap.parse_args()
    sys.exit(0 if run(a.browser, a.out, a.base.rstrip('/'), a.landing) else 1)
