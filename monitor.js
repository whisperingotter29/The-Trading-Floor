/* Crash reporting (Sentry) and the "Report a bug" link.
   Sentry stays off while SENTRY_DSN is empty: nothing is loaded or sent.
   To switch it on, paste the DSN from Sentry (Project settings, Client Keys).
   A DSN is meant to be public, so it can live here. */
(function () {
  const SENTRY_DSN = '';
  const VERSION = '2026-12-05';
  const SENTRY_SRC = 'https://browser.sentry-cdn.com/11.23.0/bundle.min.js';
  const SENTRY_SRI = 'sha384-MtzG1gXhWq9kOAjItv8+pCbKKAtbSp5/ufU9l+9ZqWgt7T584e4fv3vhon1PJ1Py';
  const BUG_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScW1G_BEU1HncIMEmhNXgvM4h-dt8T1VzZAq55mcKiSbFe_XQ/viewform';
  const ENTRY = { area: 'entry.1593390939', device: 'entry.957472381', browser: 'entry.1082277089', page: 'entry.1361666676', tech: 'entry.342175881' };

  const host = location.hostname;
  const ENV = location.protocol === 'capacitor:' ? 'ios'
    : host === 'the-trading-floor-green.vercel.app' ? 'production'
    : (host === 'localhost' || host === '127.0.0.1') ? 'local' : 'preview';

  /* Sign-in links put tokens in the URL; never send them anywhere. */
  const scrub = (u) => String(u || '').replace(/((?:access|refresh|provider)_token|code|token)=[^&#\s]*/gi, '$1=[removed]');

  /* ---- Sentry ---- */
  let lastEventId = '';
  if (SENTRY_DSN) {
    const early = [];
    const keep = (e) => early.push(e.error || e.reason || e.message);
    addEventListener('error', keep);
    addEventListener('unhandledrejection', keep);
    const s = document.createElement('script');
    s.src = SENTRY_SRC; s.integrity = SENTRY_SRI; s.crossOrigin = 'anonymous'; s.async = true;
    s.onload = () => {
      removeEventListener('error', keep); removeEventListener('unhandledrejection', keep);
      const S = window.Sentry; if (!S) return;
      S.init({
        dsn: SENTRY_DSN,
        release: 'the-trading-floor@' + VERSION,
        environment: ENV,
        sendDefaultPii: false,
        beforeSend(ev) {
          if (ev.request) { ev.request.url = scrub(ev.request.url); delete ev.request.cookies; }
          lastEventId = ev.event_id || lastEventId;
          return ev;
        },
        beforeBreadcrumb(b) {
          if (b.data) ['url', 'from', 'to'].forEach((k) => { if (b.data[k]) b.data[k] = scrub(b.data[k]); });
          return b;
        },
      });
      early.forEach((err) => S.captureException(err));
    };
    document.head.appendChild(s);
  }

  /* ---- Report a bug ---- */
  const AREAS = {
    '': 'Landing page', floor: 'The Floor (feed)', p: 'A post: likes, comments, saves, shares', replays: 'Replays',
    news: 'News', explore: 'Explore and search', discover: 'A strategy page or Discover', s: 'A strategy page or Discover',
    u: "A trader's profile", me: "A trader's profile", builder: 'Strategy builder',
  };
  function browserName(ua) {
    if (/Edg(e|A|iOS)?\//.test(ua)) return 'Edge';
    if (/Firefox\/|FxiOS\//.test(ua)) return 'Firefox';
    if (/CriOS\/|Chrome\//.test(ua) && !/OPR\//.test(ua)) return 'Chrome';
    if (/Safari\//.test(ua)) return 'Safari';
    return '';
  }
  function deviceType(ua) {
    if (/iPad|Tablet/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'Tablet';
    if (/Mobi|iPhone|Android/.test(ua)) return 'Phone';
    return 'Laptop or desktop';
  }
  function bugUrl() {
    const ua = navigator.userAgent;
    const route = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || '';
    let handle = '';
    try { if (typeof ME !== 'undefined' && ME && ME.handle) handle = '@' + ME.handle; } catch (e) {}
    const id = lastEventId || (window.Sentry && Sentry.lastEventId && Sentry.lastEventId()) || '';
    const tech = [
      'v' + VERSION, ENV, innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1) + 'x',
      handle ? 'signed in as ' + handle : 'signed out', id ? 'error ' + id : '', ua,
    ].filter(Boolean).join(' | ');
    const q = new URLSearchParams({ usp: 'pp_url' });
    if (AREAS[route] !== undefined || route === '') q.set(ENTRY.area, AREAS[route] || 'Landing page');
    q.set(ENTRY.device, deviceType(ua));
    const b = browserName(ua); if (b) q.set(ENTRY.browser, b);
    q.set(ENTRY.page, scrub(location.origin + location.pathname + location.hash));
    q.set(ENTRY.tech, tech);
    return BUG_FORM + '?' + q.toString();
  }
  /* Links marked data-bug get the prefilled address just before they are used,
     so the form knows which page the person was on. */
  const fill = (e) => { const a = e.target.closest && e.target.closest('a[data-bug]'); if (a) a.href = bugUrl(); };
  ['pointerdown', 'focusin', 'click', 'contextmenu'].forEach((t) => document.addEventListener(t, fill, true));

  window.TF = Object.assign(window.TF || {}, { BUG_FORM, bugUrl, VERSION, ENV });
})();
