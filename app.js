/* ============ HELPERS ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const compact = (n) => (n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'k' : n >= 1e3 ? n.toLocaleString('en-US') : String(n));
const ago = (t) => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); if (m < 60) return m + 'm'; const h = Math.round(m / 60); if (h < 24) return h + 'h'; return Math.round(h / 24) + 'd'; };
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'strategy';
const plural = (n, one, many) => (n === 1 ? one : many || one + 's');
/* Suggestions only. The symbol field takes any instrument, because people here
   trade futures, equities, FX and crypto and no fixed list would cover it. */
const SYM_SUGGEST = ['MES', 'MNQ', 'MGC', 'MCL', 'M6E', 'ES', 'NQ', 'YM', 'RTY', 'CL', 'GC', 'SI', 'ZN', 'ZB',
  '6E', '6B', '6J', 'EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD', 'ETHUSD',
  'SPY', 'QQQ', 'IWM', 'AAPL', 'NVDA', 'TSLA', 'AMZN', 'MSFT', 'META', 'GOOGL'];
/* The badge colours people can pick. Each has a matching .badge.t-<key> rule;
   adding one here and there is all it takes. */
const TONES = [
  ['floor', '#FF7B61', 'Coral'], ['cyan', '#4A6CA8', 'Harbour blue'], ['sky', '#7C9CD6', 'Steel blue'],
  ['violet', '#A3B1DA', 'Dusk'], ['crimson', '#C4553F', 'Brick'], ['coral', '#FFA08C', 'Salmon'],
  ['amber', '#F6B48F', 'Peach'], ['gold', '#EBCB94', 'Sand'], ['lime', '#D8CBAE', 'Oat'],
  ['paper', '#F3E8D2', 'Cream'], ['board', '#182A4C', 'Navy'],
];
/* null means the trader keeps the figure private, which is not the same as zero */
const money = (n) => n == null ? 'Private' : (n > 0 ? '+' : n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
const rrTxt = (rr) => '1:' + (Math.round(rr * 100) / 100);
const has = (v) => v !== '' && v != null && isFinite(Number(v));
/* Added to the Home Screen, the site runs full screen with the same notch and
   home-indicator insets as the real app, so it needs the same safe-area padding.
   iOS reports this as navigator.standalone; everywhere else it is display-mode. */
try {
  const installed = window.navigator.standalone === true
    || matchMedia('(display-mode: standalone)').matches;
  document.documentElement.classList.toggle('is-standalone', installed);
} catch (e) {}
/* Two things can ask for less motion: the device, and the Display setting. Either
   one is enough, and the device's wish is never overridden by the setting. */
const systemReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let reduced = systemReduced;
function syncMotion() {
  reduced = systemReduced || !!(ME && ME.reduce_motion);
  document.documentElement.toggleAttribute('data-reduced', reduced);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400); }

const I = {
  floor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v4M6 17v4M12 2v5M12 17v5M18 5v4M18 15v4"/><rect x="4" y="7" width="4" height="10"/><rect x="10" y="7" width="4" height="10"/><rect x="16" y="9" width="4" height="6"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20"/><path d="M10 9l5 3-5 3z"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  bug: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="7" width="8" height="13" rx="4"/><path d="M12 11v9M9.5 4.5 11 7M14.5 4.5 13 7M8 11H4M8 15H4M16 11h4M16 15h4"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  block: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg>',
  news: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h13v14H4zM17 9h3v8a2 2 0 0 1-3 0V9z"/><path d="M7 8h7M7 11h7M7 14h4"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h3l4-4v14l-4-4H5z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  discover: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  builder: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18"/><path d="M10 6h4"/><circle cx="12" cy="11.5" r="2.8"/><path d="M7.5 18.5c1.2-2.6 7.8-2.6 9 0"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-8.7-8.9A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 8.7 3.5C19 15.6 12 20 12 20z"/></svg>',
  comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-6 4z"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:12px;height:12px;fill:currentColor;stroke:none"><path d="M6 4l14 8-14 8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:12px;height:12px;fill:currentColor;stroke:none"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M19.2 14.4a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.6 2.6l-.1-.1a1.5 1.5 0 0 0-1.7-.3 1.5 1.5 0 0 0-.9 1.4v.2a1.8 1.8 0 0 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.7.3l-.1.1a1.8 1.8 0 1 1-2.6-2.6l.1-.1a1.5 1.5 0 0 0 .3-1.7 1.5 1.5 0 0 0-1.4-.9h-.2a1.8 1.8 0 0 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.7l-.1-.1a1.8 1.8 0 1 1 2.6-2.6l.1.1a1.5 1.5 0 0 0 1.7.3h.1a1.5 1.5 0 0 0 .9-1.4v-.2a1.8 1.8 0 0 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.7-.3l.1-.1a1.8 1.8 0 1 1 2.6 2.6l-.1.1a1.5 1.5 0 0 0-.3 1.7v.1a1.5 1.5 0 0 0 1.4.9h.2a1.8 1.8 0 0 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2.5h-15z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
  eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h3l4-4v14l-4-4H5z"/><path d="M16 10l4 4M20 10l-4 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 19l-7-7 7-7"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.7 1.1-5.9L3.5 9.7l5.9-.8z"/></svg>',
};
/* badge() takes anything with { badge, tone, avatar_path }: a profile, post or strategy row.
   A picture replaces the three letters; without one the letter badge is used. */
const badge = (o, s = 40) => {
  const u = o || { badge: '???', tone: 'board' };
  if (u.avatar_path) return `<span class="badge has-pic" style="--s:${s}px" aria-hidden="true"><img src="${esc(DB.mediaUrl(u.avatar_path))}" alt="" loading="lazy"></span>`;
  return `<span class="badge t-${esc(u.tone || 'board')}" style="--s:${s}px" aria-hidden="true">${esc(u.badge || '???')}</span>`;
};

/* ============ ACCOUNTS ============ */
/* Two steps: sign in (Google or an emailed link/code, handled by Supabase Auth),
   then a one-time profile setup (name, handle, badge). need() gates any action
   that writes data and resumes it once the person is ready. */
const AFTER_KEY = 'tf_after', BADGE_KEY = 'tf_badge';
let _then = null;
function need(then) {
  if (SESSION && ME) return true;
  _then = then || null;
  if (!SESSION) {
    sessionStorage.setItem(AFTER_KEY, location.hash || '#/floor');
    if (state.draft) sessionStorage.setItem('tf_draft', JSON.stringify({ ...state.draft, steps: state.draft.steps.map(({ file, preview, ...s }) => s) }));
    openAuth();
  }
  else openProfileSetup();
  return false;
}
function resume() { const t = _then; _then = null; if (t) t(); }

function openAuth({ badgeHint } = {}) {
  if (badgeHint) sessionStorage.setItem(BADGE_KEY, badgeHint);
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="auH" style="width:min(460px,100%)"><header><h2 id="auH">Sign in to the floor</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div class="su" id="auBody">
      <p class="su-lead">New here or coming back, it is the same step. You will pick a handle and badge after signing in for the first time.</p>
      <button class="btn btn-line au-google" id="auGoogle"><svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"/></svg>Continue with Google</button>
      <div class="au-or"><span>or use your email</span></div>
      <label class="field"><span>Email</span><input class="input" id="auEmail" type="email" autocomplete="email" placeholder="you@example.com"></label>
      <div class="err" id="auErr" role="alert"></div>
      <button class="btn btn-floor" id="auSend">Email me a sign-in link</button>
    </div></div>`);
  const err = $('#auErr');
  $('#auGoogle').addEventListener('click', async (e) => { e.currentTarget.disabled = true; err.textContent = ''; const m = await DB.signInGoogle(); if (m) { err.textContent = m; e.currentTarget.disabled = false; } });
  const send = async () => {
    const email = $('#auEmail').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Enter a valid email address.'; return; }
    const b = $('#auSend'); b.disabled = true; b.textContent = 'Sending...'; err.textContent = '';
    const m = await DB.sendEmailLink(email);
    if (m) { err.textContent = m; b.disabled = false; b.textContent = 'Email me a sign-in link'; return; }
    $('#auBody').innerHTML = `<p class="su-lead">We sent an email to <b>${esc(email)}</b>. Open it on this device and click the sign-in link. If the email shows a 6-digit code instead, type it here.</p>
      <label class="field"><span>Code from the email</span><input class="input au-code" id="auCode" inputmode="numeric" maxlength="10" autocomplete="one-time-code" placeholder="123456"></label>
      <div class="err" id="auErr2" role="alert"></div>
      <button class="btn btn-floor" id="auVerify">Sign in with code</button>
      <button class="btn btn-line" id="auBack">Use a different email</button>`;
    $('#auBack').addEventListener('click', () => openAuth());
    $('#auVerify').addEventListener('click', async () => {
      const code = $('#auCode').value.replace(/\D/g, ''); const e2 = $('#auErr2'); if (code.length < 6) { e2.textContent = 'Enter the code from the email.'; return; }
      $('#auVerify').disabled = true; const m2 = await DB.verifyEmailCode(email, code);
      if (m2) { e2.textContent = m2; $('#auVerify').disabled = false; return; }
      await afterSignIn();
    });
    $('#auCode').focus();
  };
  $('#auSend').addEventListener('click', send);
  $('#auEmail').addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  setTimeout(() => $('#auEmail')?.focus(), 30);
}
async function afterSignIn() {
  await DB.loadMe(); closeModal();
  if (!ME) { openProfileSetup(); return; }
  toast('Signed in as @' + ME.handle); render(true); resume();
}

function openProfileSetup({ edit = false } = {}) {
  const hint = sessionStorage.getItem(BADGE_KEY) || '';
  const cur = edit && ME ? ME : null;
  const su = { tone: cur ? cur.tone : 'floor', markets: new Set(cur ? cur.markets || [] : []), avatar: cur ? cur.avatar_path : null, file: null, preview: null };
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="suH" style="width:min(560px,100%)"><header><h2 id="suH">Set up your profile</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div class="su">
      <p class="su-lead">${edit ? 'Change how you appear on the floor.' : 'Pick a name, a handle and a three-letter badge. It goes on every trade you post, unless you add a picture.'}</p>
      <p class="req-key">Fields marked <b class="req">*</b> are required. Everything else you can leave empty and add later.</p>
      <div class="su-row"><div class="su-pic" id="suPic">
          <div class="su-badge" id="suBadge">${esc((cur ? cur.badge : hint) || '???')}</div>
          <label class="su-picbtn" title="Choose a picture">${I.upload}<span class="sr">Upload a profile picture</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" id="suFile" class="sr"></label>
        </div>
        <div class="su-fields">
          <label class="field"><span>Display name <b class="req" aria-hidden="true">*</b></span><input class="input" id="suName" maxlength="40" autocomplete="name" placeholder="Arjun" required aria-required="true" value="${esc(cur ? cur.name : '')}"></label>
          <label class="field"><span>Handle <b class="req" aria-hidden="true">*</b></span><input class="input" id="suHandle" maxlength="20" autocomplete="username" placeholder="arjun.trades" spellcheck="false" required aria-required="true" value="${esc(cur ? cur.handle : '')}" ${edit ? 'disabled title="Handles cannot be changed"' : ''}>${edit ? '' : '<small class="hint">Letters, numbers, dots and underscores. This cannot be changed later.</small>'}</label>
          <button type="button" class="btn btn-line btn-sm su-rm" id="suRemovePic" ${cur && cur.avatar_path ? '' : 'hidden'}>Remove picture</button>
        </div></div>
      <div class="g2"><label class="field"><span>Badge <b class="req" aria-hidden="true">*</b> <em class="opt">3 letters</em></span><input class="input su-badge-in" id="suBadgeIn" maxlength="3" value="${esc(cur ? cur.badge : hint)}" placeholder="ARJ" spellcheck="false" autocomplete="off"></label>
        <div class="field"><span>Badge colour <em class="opt">optional</em></span><div class="themes" role="group" aria-label="Badge colour">${TONES.map(([k, c, l]) => `<button type="button" class="su-tone" data-v="${k}" style="background:${c}" aria-label="${l}" aria-pressed="${k === su.tone}"></button>`).join('')}</div></div></div>
      <div class="field"><span>Markets you trade <em class="opt">optional</em></span><div class="su-markets">${Object.keys(SYMBOLS).map((m) => `<button type="button" class="chip su-mk" data-m="${m}" aria-pressed="${su.markets.has(m)}">${m}</button>`).join('')}</div></div>
      <label class="field"><span>Bio <em class="opt">optional</em></span><textarea class="input" id="suBio" maxlength="160" placeholder="What you trade and when">${esc(cur ? cur.bio : '')}</textarea></label>
      <div class="err" id="suErr" role="alert"></div>
      <button class="btn btn-floor" id="suGo">${edit ? 'Save changes' : 'Save profile'}</button>
      ${edit ? `<button class="btn btn-line" data-act="close">Cancel</button>` : `<button class="btn btn-line" data-act="signout">Sign out</button>`}
    </div></div>`);
  const m = $('#modal'); const badgeEl = $('#suBadge');
  const syncBadge = () => {
    const pic = su.preview || (su.avatar ? DB.mediaUrl(su.avatar) : null);
    if (pic) { badgeEl.innerHTML = `<img src="${esc(pic)}" alt="">`; badgeEl.className = 'su-badge has-pic'; }
    else { badgeEl.textContent = $('#suBadgeIn').value || '???'; badgeEl.className = 'su-badge t-' + su.tone; }
    const rm = $('#suRemovePic'); if (rm) rm.hidden = !(su.preview || su.avatar);
  };
  $('#suFile').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const err = $('#suErr');
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { err.textContent = 'Pictures need to be PNG, JPG, WebP or GIF.'; return; }
    if (f.size > MAX_UPLOAD) { err.textContent = 'That image is over 50 MB.'; return; }
    err.textContent = ''; if (su.preview) URL.revokeObjectURL(su.preview);
    su.file = f; su.preview = URL.createObjectURL(f); syncBadge();
  });
  $('#suRemovePic').addEventListener('click', () => {
    if (su.preview) URL.revokeObjectURL(su.preview);
    su.file = null; su.preview = null; su.avatar = null; su.removed = true; $('#suFile').value = ''; syncBadge();
  });
  $('#suBadgeIn').addEventListener('input', (e) => { e.target.dataset.touched = '1'; e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); syncBadge(); });
  $('#suHandle').addEventListener('input', (e) => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''); });
  $('#suName').addEventListener('input', (e) => { const b = $('#suBadgeIn'); if (!b.dataset.touched && !hint) { b.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); syncBadge(); } });
  $$('.su-tone', m).forEach((b) => b.addEventListener('click', () => { su.tone = b.dataset.v; $$('.su-tone', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); syncBadge(); }));
  $$('.su-mk', m).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.m; su.markets.has(k) ? su.markets.delete(k) : su.markets.add(k); b.setAttribute('aria-pressed', su.markets.has(k)); }));
  syncBadge();
  $('#suGo').addEventListener('click', async () => {
    const name = $('#suName').value.trim(), handle = $('#suHandle').value.trim(), bdg = $('#suBadgeIn').value.trim(), err = $('#suErr'), go = $('#suGo');
    const label = edit ? 'Save changes' : 'Save profile';
    if (!name) return (err.textContent = 'Add a display name.');
    if (!edit && !/^[a-z0-9._]{3,20}$/.test(handle)) return (err.textContent = 'Handles are 3 to 20 characters: lowercase letters, numbers, dots and underscores.');
    if (!/^[A-Z]{3}$/.test(bdg)) return (err.textContent = 'Badges are exactly three letters.');
    go.disabled = true; go.textContent = 'Saving...'; err.textContent = '';
    const fields = { badge: bdg, name, bio: $('#suBio').value.trim(), markets: [...su.markets], tone: su.tone };
    const msg = edit ? await DB.updateProfile(fields) : await DB.createProfile({ handle, ...fields });
    if (msg) { err.textContent = msg; go.disabled = false; go.textContent = label; return; }
    if (su.file) { go.textContent = 'Uploading picture...'; const up = await DB.setAvatar(su.file); if (up.error) { err.textContent = up.error; go.disabled = false; go.textContent = label; return; } }
    else if (su.removed && edit) await DB.removeAvatar();
    if (su.preview) URL.revokeObjectURL(su.preview);
    sessionStorage.removeItem(BADGE_KEY); closeModal();
    toast(edit ? 'Profile saved' : 'Welcome to the floor, @' + handle); render(true); if (!edit) resume();
  });
  setTimeout(() => $('#suName')?.focus(), 30);
}

/* ============ CLIP ACTIONS ============ */
/* Likes, saves and comments on a creator clip live on this site; they are not
   sent to YouTube. Sharing sends people to the creator's video. */
async function clipLike(id) {
  if (!need(() => clipLike(id))) return;
  const on = !state.clipLiked.has(id);
  on ? state.clipLiked.add(id) : state.clipLiked.delete(id);
  $$(`[data-act="clip-like"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
  bump(`[data-act="clip-like"][data-id="${id}"]`, on ? 1 : -1);
  if (on && window.tfTap) window.tfTap();
  const msg = await DB.setClipLike(id, on);
  if (msg) { toast(msg); on ? state.clipLiked.delete(id) : state.clipLiked.add(id);
    $$(`[data-act="clip-like"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', !on));
    bump(`[data-act="clip-like"][data-id="${id}"]`, on ? -1 : 1); }
}
async function clipSave(id) {
  if (!need(() => clipSave(id))) return;
  const on = !state.clipSaved.has(id);
  on ? state.clipSaved.add(id) : state.clipSaved.delete(id);
  $$(`[data-act="clip-save"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
  const msg = await DB.setClipSave(id, on);
  if (msg) { toast(msg); on ? state.clipSaved.delete(id) : state.clipSaved.add(id);
    $$(`[data-act="clip-save"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', !on)); }
  else toast(on ? 'Saved' : 'Removed from saved');
}
async function clipShare(id) {
  const c = CLIPS.get(id); if (!c) return;
  shareLink({ url: `https://www.youtube.com/watch?v=${c.video_id}`, title: `${c.source} on YouTube`, text: c.title });
}
/* One share path for everything: the iOS sheet, then the browser's own sheet,
   then the clipboard, then a prompt if even that is refused. */
async function shareLink({ url, title, text }) {
  if (window.TF_NATIVE && window.tfShare && await window.tfShare({ title, text, url })) return;
  if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { prompt('Copy this link', url); }
}
async function openClip(id) {
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-label="Clip" style="width:min(560px,100%)">
    <header><h2>Comments</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div style="padding:20px" id="clipBody">${loadingBlock()}</div></div>`);
  const c = await DB.clip(id); const body = $('#clipBody'); if (!body) return;
  if (!c) { body.innerHTML = '<div class="empty">This clip is no longer here.</div>'; return; }
  CLIPS.set(c.id, c);
  const cm = c.comments.map((x) => `<div><a href="#/u/${esc(x.handle)}">${esc(x.handle)}</a>${esc(x.body)}</div>`).join('');
  body.innerHTML = `<div class="clip-head"><strong>${esc(c.source)}</strong>${clipBadge()}<p>${esc(c.title)}</p>
      <a class="clip-link" href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener noreferrer">Watch on ${esc(c.source)}'s channel${I.ext}</a></div>
    <div class="cmts" id="clipCmts">${cm || '<div class="empty" style="padding:20px 0">No comments yet. Say something about this clip.</div>'}</div>
    <form class="cmt-form" data-clip="${esc(c.id)}"><input class="input" placeholder="Add a comment" maxlength="280" aria-label="Add a comment"><button class="btn btn-line btn-sm">Post</button></form>`;
}

/* ============ SHARE, NATIVE PHOTOS, PUSH ============ */
const SITE = 'https://the-trading-floor-green.vercel.app/';
async function sharePost(id) {
  const p = POSTS.get(id); if (!p) return;
  const url = `${SITE}#/p/${encodeURIComponent(id)}`;
  const title = `${p.handle} on The Trading Floor`;
  /* a private result is left out of the share text rather than sent as "$0" */
  const res = p.tk.pnl == null ? '' : ', ' + money(p.tk.pnl);
  const text = `${p.tk.side === 'long' ? 'Long' : 'Short'} ${p.sym}${res}${p.caption ? ': ' + p.caption.slice(0, 80) : ''}`;
  shareLink({ url, title, text });
}
/* the composer gets real camera and library buttons inside the app */
async function nativePhoto(fromCamera) {
  if (!window.tfPickPhoto) return;
  const f = await window.tfPickPhoto(fromCamera);
  if (f) cmpFile(f);
}
/* ask for notifications once per install, only after someone has an account */
let _pushAsked = false;
function maybeEnablePush() {
  if (_pushAsked || !window.TF_NATIVE || !ME || !window.tfEnablePush) return;
  _pushAsked = true;
  if (localStorage.getItem('tf_push_asked') === '1') { window.tfEnablePush(); return; }
  localStorage.setItem('tf_push_asked', '1');
  setTimeout(() => window.tfEnablePush(), 1500);
}

/* ============ REPORTING AND BLOCKING ============ */
const REASONS = [['spam', 'Spam or misleading'], ['harassment', 'Harassment or bullying'], ['hate', 'Hate speech'],
  ['sexual', 'Sexual content'], ['violence', 'Violence'], ['scam', 'Scam, signals or solicitation'],
  ['impersonation', 'Impersonation'], ['other', 'Something else']];
function openReport(target) {
  if (!need(() => openReport(target))) return;
  const what = target.post_id ? 'post' : target.comment_id ? 'comment' : 'trader';
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="rpH" style="width:min(460px,100%)">
    <header><h2 id="rpH">Report this ${what}</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div class="su">
      <p class="su-lead">Reports are private. We review them and may remove content or suspend the account.</p>
      <div class="field"><span>What is wrong?</span><div class="rp-list" role="radiogroup" aria-label="Reason">
        ${REASONS.map(([k, l], i) => `<label class="rp-opt"><input type="radio" name="rpReason" value="${k}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}
      </div></div>
      <label class="field"><span>Anything else? <em class="opt">optional</em></span><textarea class="input" id="rpDetail" maxlength="500" placeholder="Give us the detail that helps"></textarea></label>
      <div class="err" id="rpErr" role="alert"></div>
      <button class="btn btn-floor" id="rpGo">Send report</button>
      ${target.profile_id ? `<button class="btn btn-line" data-act="block" data-uid="${esc(target.profile_id)}">Block this trader too</button>` : ''}
    </div></div>`);
  $('#rpGo').addEventListener('click', async () => {
    const go = $('#rpGo'); const reason = $('input[name="rpReason"]:checked')?.value;
    go.disabled = true; go.textContent = 'Sending...';
    const msg = await DB.report({ ...target, reason, detail: $('#rpDetail').value.trim() });
    if (msg) { $('#rpErr').textContent = msg; go.disabled = false; go.textContent = 'Send report'; return; }
    closeModal(); toast('Report sent. Thank you.');
  });
}
async function toggleBlock(userId) {
  if (!need(() => toggleBlock(userId))) return;
  const on = !state.blocked.has(userId);
  if (on && !confirm('Block this trader? You will not see their posts or comments, and they will not see yours.')) return;
  const msg = await DB.setBlock(userId, on);
  if (msg) { toast(msg); return; }
  closeModal(); toast(on ? 'Blocked' : 'Unblocked'); render(true);
}
function openDeleteAccount() {
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="daH" style="width:min(460px,100%)">
    <header><h2 id="daH">Delete your account</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div class="su">
      <p class="su-lead">This removes your profile, every trade you posted, your uploads, your comments and your strategies. It cannot be undone.</p>
      <label class="field"><span>Type your handle <b>${esc(ME ? ME.handle : '')}</b> to confirm</span><input class="input" id="daConfirm" autocomplete="off" spellcheck="false"></label>
      <div class="err" id="daErr" role="alert"></div>
      <button class="btn btn-danger" id="daGo">Delete my account</button>
      <button class="btn btn-line" data-act="close">Keep my account</button>
    </div></div>`);
  $('#daGo').addEventListener('click', async () => {
    if ($('#daConfirm').value.trim() !== (ME && ME.handle)) { $('#daErr').textContent = 'Type your handle exactly to confirm.'; return; }
    const go = $('#daGo'); go.disabled = true; go.textContent = 'Deleting...';
    const msg = await DB.deleteAccount();
    if (msg) { $('#daErr').textContent = msg; go.disabled = false; go.textContent = 'Delete my account'; return; }
    closeModal(); location.hash = '#/floor'; render(); toast('Your account has been deleted.');
  });
}

/* ============ POST PARTS ============ */
function ticketStrip(p) {
  const k = p.tk; if (!k) return '';
  return `<div class="ticket"><div class="ticket-strip tk3">
    <div class="tf"><b>Side</b><i>${k.side === 'long' ? 'Long' : 'Short'} ${esc(p.sym)}</i></div>
    <div class="tf"><b>Risk:reward</b><i>${k.rr ? rrTxt(k.rr) : '–'}</i></div>
    ${k.pnl == null
      ? `<div class="stamp hid" title="This trader keeps their profit and loss private">${I.lock}Private</div>`
      : `<div class="stamp ${k.pnl > 0 ? 'win' : 'loss'}" title="Profit / loss">${money(k.pnl)}</div>`}
  </div></div>`;
}
function mediaHTML(p, { reel = false } = {}) {
  const tag = `<span class="tagl">${esc(p.sym)} ${esc(p.tf)}</span>`;
  if (p.type === 'video') return `<video src="${esc(p.url)}" playsinline muted loop preload="metadata" data-auto ${reel ? '' : 'controls'}></video>${tag}${reel ? '<span class="mute" aria-hidden="true">Tap for sound</span>' : ''}`;
  return `<img src="${esc(p.url)}" alt="Chart posted by ${esc(p.handle)}" loading="lazy">${tag}`;
}
const POSTS = new Map(); // posts currently on screen, by id
function postHTML(p, { suggested = false } = {}) {
  POSTS.set(p.id, p);
  const liked = state.liked.has(p.id); const saved = state.saved.has(p.id); const mine = ME && p.user_id === ME.id;
  const cm = p.comments.map((c) => `<div><a href="#/u/${esc(c.handle)}">${esc(c.handle)}</a>${esc(c.body)}</div>`).join('');
  const more = p.commentCount > p.comments.length ? `<button class="more-cmts" data-act="open-post" data-id="${p.id}">View all ${p.commentCount} comments</button>` : '';
  return `<article class="post" data-post="${p.id}">
    <div class="post-h">${badge(p)}<div class="who"><a href="#/u/${esc(p.handle)}">${esc(p.handle)}</a><small>${suggested ? '<b class="sug-tag">Suggested</b> · ' : ''}${esc(p.sym)} ${esc(p.tf)}, ${esc(p.session)} session</small></div>
      ${suggested && !mine ? followBtn(p.user_id === ME?.id ? p : { id: p.user_id, is_private: p.is_private }, 'btn-sm') : ''}
      ${p.strategy_id ? `<a class="strat-link" href="#/s/${p.strategy_id}">Strategy</a>` : ''}${mine
        ? `<button class="ib" data-act="del-post" data-id="${p.id}" aria-label="Delete post" title="Delete post">${I.x}</button>`
        : `<button class="ib" data-act="report-post" data-id="${p.id}" data-uid="${esc(p.user_id)}" aria-label="Report post" title="Report">${I.flag}</button>`}</div>
    <div class="media" data-act="dbl-like" data-id="${p.id}">${mediaHTML(p)}
      <svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF7B61" d="M12 20s-7-4.4-8.7-8.9A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 8.7 3.5C19 15.6 12 20 12 20z"/></svg></div>
    <div class="acts">
      <button class="act" data-act="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="Like">${I.heart}<span>${compact(p.likes)}</span></button>
      <button class="act" data-act="focus-cmt" data-id="${p.id}" aria-label="Comment">${I.comment}<span>${p.commentCount}</span></button>
      <button class="act" data-act="share-post" data-id="${p.id}" aria-label="Share">${I.share}</button>
      <button class="act save" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="Save">${I.save}</button>
    </div>
    ${ticketStrip(p)}
    ${p.caption ? `<p class="caption"><a href="#/u/${esc(p.handle)}">${esc(p.handle)}</a>${esc(p.caption)}</p>` : ''}
    ${more}<div class="cmts">${cm}</div>
    ${p.allow_comments === false
      ? `<div class="cmt-off">${I.lock} Comments are turned off on this post.</div>`
      : `<form class="cmt-form" data-act="comment" data-id="${p.id}"><label class="sr" for="c-${p.id}">Add a comment</label><input class="input" id="c-${p.id}" placeholder="Add a comment" autocomplete="off" maxlength="280"><button class="btn btn-line btn-sm">Post</button></form>`}
    <div class="post-time">${ago(p.t)} ago</div>
  </article>`;
}
let _vio;
function hydrateMedia(root = document) {
  /* the observer's own ratio is measured against the scrolling feed, which
     under-reports inside it, so a full-screen replay could sit there never
     starting. Measure against the window instead, as the clips do. */
  if (!_vio) _vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (seenRatio(v) > 0.55 && !reduced) v.play().catch(() => {}); else v.pause();
  }), { threshold: [0, 0.25, 0.55, 0.75, 1] });
  $$('video[data-auto]', root).forEach((v) => _vio.observe(v));
}
function destroyMedia() { if (_vio) { _vio.disconnect(); _vio = null; } }

/* ============ SHELL ============ */
/* Strategies get a tab of their own: finding one is a different job from
   browsing traders, and it was buried inside Explore. The builder moved under
   it, since you only build after you have looked at what is there. */
const NAV = [['floor', 'The Floor', I.floor], ['replays', 'Replays', I.replay], ['news', 'News', I.news],
  ['explore', 'Explore', I.discover], ['discover', 'Strategies', I.builder], ['me', 'Profile', I.profile]];
function shell(active, inner) {
  const links = NAV.map(([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></a>`).join('');
  const tabs = NAV.map(([k, l, ic]) => `<a href="#/${k}" aria-label="${l}" ${active === k ? 'aria-current="page"' : ''}>${ic}</a>`).join('');
  const who = ME ? `<a class="me" href="#/me">${badge(ME, 36)}<div><strong>${esc(ME.handle)}</strong><small>Badge ${esc(ME.badge)}</small></div></a>`
    : SESSION ? `<div class="me-empty"><p>Signed in. Finish your profile to post.</p><button class="btn btn-line" data-act="setup">Set up profile</button></div>`
    : `<div class="me-empty"><p>You are not signed in.</p><button class="btn btn-line" data-act="signin">Sign in or join</button></div>`;
  return `<div class="shell" data-sec="${esc(active)}">
    <aside class="rail"><a class="mark" href="#/">The<br>Trading<br>Floor</a>
      <nav aria-label="Main">${links}</nav>
      <button class="btn btn-floor" data-act="compose">${I.plus}Post a trade</button>
      ${who}
      <a class="bug-link" data-bug href="${TF.BUG_FORM}" target="_blank" rel="noopener">${I.bug}<span>Report a bug</span></a>
    </aside>
    <header class="topbar"><a class="mark" href="#/">The Trading Floor</a><div class="top-acts"><a class="bug-ico" data-bug href="${TF.BUG_FORM}" target="_blank" rel="noopener" aria-label="Report a bug" title="Report a bug">${I.bug}</a>${ME ? `<button class="btn btn-floor btn-sm" data-act="compose">${I.plus}Post</button>` : `<button class="btn btn-floor btn-sm" data-act="${SESSION ? 'setup' : 'signin'}">${SESSION ? 'Set up' : 'Join'}</button>`}</div></header>
    <main class="main" id="main">${inner}</main>
    <nav class="tabbar" aria-label="Main">${tabs}</nav>
  </div>`;
}
const emptyBlock = (title, text, cta = '') => `<div class="void"><div class="void-mark" aria-hidden="true"><i></i><i></i><i></i></div><h2>${title}</h2><p>${text}</p>${cta}</div>`;
const loadingBlock = () => `<div class="loading" role="status" aria-live="polite"><i></i><i></i><i></i><span>Loading</span></div>`;
const errorBlock = (msg) => emptyBlock('Could not load this.', esc(msg), `<button class="btn btn-floor" data-act="reload">Try again</button>`);

/* ============ FEED ============ */
let feedFilter = 'following', feedCursor = null, feedDone = false;
async function feedView() {
  const f = feedFilter;
  /* The Floor is a following feed, like Instagram's: your own trades and the
     people you follow, and nothing else. Creator clips live in Replays.
     Someone who follows nobody would otherwise face an empty page, so a thin
     feed is topped up with real posts from active traders — always labelled
     Suggested, never slipped in as though you already followed them. */
  const [{ rows, error }, tapeRes, rising] = await Promise.all([
    DB.posts({ filter: f }), DB.posts({ limit: 10, activity: true }), DB.strategies({ limit: 4 }),
  ]);
  if (error) return shell('floor', `<div class="page">${errorBlock(error)}</div>`);
  feedCursor = rows.length ? rows[rows.length - 1].created_at : null; feedDone = rows.length < 20;
  let suggested = [];
  if (f === 'following' && rows.length < 5 && ME) {
    const s = await DB.posts({ filter: 'suggested', limit: 12 });
    suggested = s.rows || [];
  }
  const tape = tapeRes.rows;
  const chips = [['following', 'Following'], ['photos', 'Photos'], ['videos', 'Videos'], ['wins', 'Wins'], ['losses', 'Losses']]
    .map(([k, l]) => `<button class="chip" data-act="feed-filter" data-f="${k}" aria-pressed="${f === k}">${l}</button>`).join('');
  const tapeLi = tape.map((p) => `<li>${badge(p, 28)}<span><b>${esc(p.handle)}</b> ${p.tk.side} ${esc(p.sym)}</span><i class="${p.tk.pnl == null ? 'q' : p.tk.pnl > 0 ? 'w' : ''}">${money(p.tk.pnl)}</i></li>`).join('');
  const risingHTML = rising.map((s) => `<a class="mini-strat" href="#/s/${s.id}">${badge(s, 34)}<div><strong>${esc(s.title)}</strong><small>${esc(s.market)}, ${s.steps.length} steps, ${compact(s.followers)} following</small></div></a>`).join('');
  /* "quiet" means nothing to show at all, not merely an empty tape: everyone
     could have their activity switched off while still posting. */
  const none = !tape.length && !rows.length && !suggested.length && f === 'following';
  const sugBlock = suggested.length ? `<div class="sug-head">
      <h2>Suggested</h2>
      <p>${rows.length ? 'While you are following only a few people, here is what else the floor has been posting.' : 'You are not following anyone yet. These are real trades from people posting here — follow a few and this becomes your feed.'}</p>
      <a class="btn btn-line btn-sm" href="#/explore">${I.discover}Find traders to follow</a>
    </div>${suggested.map((p) => postHTML(p, { suggested: true })).join('')}` : '';
  const main = none
    ? emptyBlock('The floor is quiet.', 'Nobody has posted a trade yet. Upload a screenshot or a screen recording of a trade you took and yours will be the first thing everyone sees.', `<button class="btn btn-floor" data-act="compose">${I.plus}Post the first trade</button>`)
    : rows.length || suggested.length
      ? rows.map(postHTML).join('') + sugBlock + (feedDone || !rows.length ? '' : `<div class="feed-more" id="feedMore">${loadingBlock()}</div>`)
      : `<div class="empty">${f === 'following' ? 'Nothing from the people you follow yet.' : 'No posts match this filter yet.'}</div>`;
  return shell('floor', `<div class="cols"><section aria-label="Feed">
      ${none ? '' : `<div class="feed-tabs" role="group" aria-label="Filter feed">${chips}</div>`}
      <div id="feedList">${main}</div>
    </section>
    <aside class="side" aria-label="Live activity">
      <div><h3>The tape</h3>${tape.length ? `<div class="side-tape ${tape.length > 5 ? 'roll' : ''}"><ul>${tapeLi}${tape.length > 5 ? tapeLi : ''}</ul></div>` : '<p class="side-empty">Trades show up here with their profit or loss as they are posted.</p>'}</div>
      <div><h3>Strategies</h3>${risingHTML || '<p class="side-empty">No strategies have been published yet.</p>'}<a class="btn btn-line btn-sm" style="margin-top:14px" href="#/${rising.length ? 'discover' : 'builder'}">${rising.length ? 'Discover strategies' : 'Build the first one'}</a></div>
    </aside></div>`);
}
/* infinite scroll: load 20 more when the sentinel comes into view */
let _moreIO, _loadingMore = false;
function watchFeedMore() {
  if (_moreIO) _moreIO.disconnect();
  const el = $('#feedMore'); if (!el) return;
  _moreIO = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting || _loadingMore || feedDone) return; _loadingMore = true;
    const { rows } = await DB.posts({ filter: feedFilter, before: feedCursor });
    _loadingMore = false;
    const list = $('#feedList'); if (!list) return;
    $('#feedMore')?.remove();
    list.insertAdjacentHTML('beforeend', rows.map(postHTML).join(''));
    feedCursor = rows.length ? rows[rows.length - 1].created_at : feedCursor; feedDone = rows.length < 20;
    if (!feedDone) list.insertAdjacentHTML('beforeend', `<div class="feed-more" id="feedMore">${loadingBlock()}</div>`);
    hydrateMedia(list); watchClips(); watchFeedMore();
  }, { rootMargin: '600px' });
  _moreIO.observe(el);
}

/* ============ CREATOR CLIPS ============ */
/* Clips from trading channels on YouTube. They are always credited to the
   channel and link back to it: they are not posts by anyone on this site,
   and they carry no trade result. The player loads only once tapped. */
function clipBadge() { return `<span class="yt-tag">YouTube</span>`; }
const CLIPS = new Map(); // clips on screen, so likes and comments can find them
/* Sound is remembered: browsers only allow autoplay while muted, so the first
   clip of a first visit is silent. After one tap it stays on from then on. */
let clipsMuted = localStorage.getItem('tf_clip_sound') !== 'on';
let clipsPaused = false;
let userGestured = false;
addEventListener('pointerdown', () => { userGestured = true; }, { once: true, passive: true });
addEventListener('keydown', () => { userGestured = true; }, { once: true });
function clipCmd(frame, func) {
  try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*'); } catch (e) {}
}
function clipReelHTML(c) {
  CLIPS.set(c.id, c);
  return `<section class="reel clip-reel" data-vid="${esc(c.video_id)}" data-title="${esc(c.title)}">
    <div class="clip-col">
      <div class="clip-stage"><div class="clip-screen">
        <img class="clip-poster" src="${esc(c.image_url || '')}" alt="" loading="lazy"></div></div>
      <div class="clip-credit"><a href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener noreferrer">${esc(c.source)}</a>${clipBadge()}
        <p>${esc(c.title)}</p></div>
    </div>
    <div class="reel-acts">
      <button class="act" data-act="clip-like" data-id="${esc(c.id)}" aria-pressed="${state.clipLiked.has(c.id)}" aria-label="Like">${I.heart}<span>${compact(c.likes || 0)}</span></button>
      <button class="act" data-act="open-clip" data-id="${esc(c.id)}" aria-label="Comments">${I.comment}<span>${compact(c.commentCount || 0)}</span></button>
      <button class="act" data-act="clip-share" data-id="${esc(c.id)}" aria-label="Share">${I.share}</button>
      <button class="act" data-act="clip-save" data-id="${esc(c.id)}" aria-pressed="${state.clipSaved.has(c.id)}" aria-label="Save">${I.save}</button>
      <button class="act" data-act="clip-play" aria-label="Play or pause">${clipsPaused ? I.play : I.pause}<span class="clip-pp">${clipsPaused ? 'Play' : 'Pause'}</span></button>
      <button class="act" data-act="clip-sound" aria-label="Sound on or off">${I.sound}<span class="clip-mute">${clipsMuted ? 'Sound off' : 'Sound on'}</span></button>
      <a class="act" href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener noreferrer" aria-label="Watch on YouTube">${I.ext}<span>YouTube</span></a>
    </div></section>`;
}
function clipPostHTML(c) {
  CLIPS.set(c.id, c);
  return `<article class="post clip-post" data-clip="${esc(c.video_id)}">
    <div class="post-h"><span class="badge t-board" style="--s:40px" aria-hidden="true">${esc((c.source || '?').slice(0, 3).toUpperCase())}</span>
      <div class="who"><a href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener noreferrer">${esc(c.source)}</a>
        <small>${ago(c.t)} ago${clipBadge()}</small></div></div>
    <div class="media clip-screen clip-tall">
      <img class="clip-poster" src="${esc(c.image_url || '')}" alt="" loading="lazy"></div>
    <div class="acts">
      <button class="act" data-act="clip-like" data-id="${esc(c.id)}" aria-pressed="${state.clipLiked.has(c.id)}" aria-label="Like">${I.heart}<span>${compact(c.likes || 0)}</span></button>
      <button class="act" data-act="open-clip" data-id="${esc(c.id)}" aria-label="Comments">${I.comment}<span>${compact(c.commentCount || 0)}</span></button>
      <button class="act" data-act="clip-share" data-id="${esc(c.id)}" aria-label="Share">${I.share}</button>
      <button class="act" data-act="clip-save" data-id="${esc(c.id)}" aria-pressed="${state.clipSaved.has(c.id)}" aria-label="Save">${I.save}</button>
      <span style="flex:1"></span>
      <button class="act" data-act="clip-sound" aria-label="Sound">${I.sound}<span class="clip-mute">${clipsMuted ? 'Sound off' : 'Sound on'}</span></button>
    </div>
    <div class="clip-bar"><a class="clip-link" href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener noreferrer">Watch on ${esc(c.source)}'s channel${I.ext}</a></div>
    <p class="caption clip-cap">${esc(c.title)}</p>
  </article>`;
}
/* Clips start themselves as they scroll into view and stop when they leave, so
   there is no play button. Browsers only allow that muted, hence the sound tap. */
function mountClip(wrap) {
  if (wrap.querySelector('iframe')) return;
  const host = wrap.closest('[data-vid], [data-clip]');
  const vid = host?.dataset.vid || host?.dataset.clip; if (!vid) return;
  const f = document.createElement('iframe');
  /* controls, title bar, keyboard and end-screen suggestions are all turned off
     through YouTube's own player parameters. The small YouTube mark stays: it is
     part of the player and covering it is not allowed. */
  const params = new URLSearchParams({ autoplay: '1', mute: '1', controls: '0', disablekb: '1',
    rel: '0', iv_load_policy: '3', playsinline: '1', enablejsapi: '1', loop: '1', playlist: vid,
    modestbranding: '1', origin: location.origin });
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?${params}`;
  f.title = host.dataset.title || 'Clip';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; clipboard-write; web-share';
  f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.frameBorder = '0';
  wrap.appendChild(f); wrap.classList.add('on');
  /* start muted because that is the only way autoplay is permitted, then turn
     the sound straight back on if this person already asked for it */
  if (!clipsMuted && userGestured) {
    const on = () => { clipCmd(f, 'unMute'); clipCmd(f, 'playVideo'); };
    f.addEventListener('load', () => { on(); setTimeout(on, 400); setTimeout(on, 1200); });
  }
  if (clipsPaused) f.addEventListener('load', () => setTimeout(() => clipCmd(f, 'pauseVideo'), 300));
}
function unmountClip(wrap) { const f = wrap.querySelector('iframe'); if (f) f.remove(); wrap.classList.remove('on'); }
let _clipIO = null, _clipScroll = null, _clipTick = false;
/* How much of the clip is actually on screen. The browser's own ratio is
   measured against the scrolling container, which under-reports inside the
   reels feed, so this measures against the window instead. */
function seenRatio(el) {
  const r = el.getBoundingClientRect();
  if (!r.height) return 0;
  return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height;
}
/* Exactly one clip plays: whichever is most in view. */
/* Picking which clip plays used to destroy every other iframe on every scroll
   tick. Halfway between two clips neither was over the threshold, so the one you
   were watching got torn down and rebuilt a moment later, restarting it from the
   beginning: the video appeared to play over and over without moving on.
   Now a clip is only torn down once it is completely off screen, one still
   partly visible is merely paused, and the active clip only changes when
   another clearly beats it. */
let _activeClip = null;
function syncClips() {
  const wraps = $$('.clip-screen'); if (!wraps.length) return;
  const seen = new Map();
  let best = null, bestR = 0;
  for (const w of wraps) { const v = seenRatio(w); seen.set(w, v); if (v > bestR) { bestR = v; best = w; } }

  /* keep the current clip unless a challenger is clearly ahead of it, so a few
     pixels of scroll cannot flip the choice back and forth */
  const curR = _activeClip && wraps.includes(_activeClip) ? seen.get(_activeClip) || 0 : 0;
  let active = _activeClip && wraps.includes(_activeClip) && curR > 0.35 && bestR < curR + 0.15
    ? _activeClip
    : (bestR > 0.5 ? best : null);
  if (reduced) active = null;

  for (const w of wraps) {
    if (w === active) continue;
    if ((seen.get(w) || 0) <= 0.01) unmountClip(w);        // gone: free it
    else { const f = w.querySelector('iframe'); if (f) clipCmd(f, 'pauseVideo'); } // still visible: just pause
  }
  _activeClip = active;
  if (!active) return;
  const had = active.querySelector('iframe');
  mountClip(active);
  /* if it was already mounted it may have been paused on the way past */
  if (had && !clipsPaused) clipCmd(had, 'playVideo');
}
function watchClips(root = document) {
  stopClips();
  const wraps = $$('.clip-screen', root); if (!wraps.length) return;
  _clipIO = new IntersectionObserver(() => syncClips(), { threshold: [0, 0.25, 0.5, 0.75, 1] });
  wraps.forEach((w) => _clipIO.observe(w));
  _clipScroll = () => { if (_clipTick) return; _clipTick = true; requestAnimationFrame(() => { _clipTick = false; syncClips(); }); };
  addEventListener('scroll', _clipScroll, { passive: true });
  $$('.reels, .nreels').forEach((c) => c.addEventListener('scroll', _clipScroll, { passive: true }));
  syncClips();
}
function stopClips() {
  _activeClip = null;
  if (_clipIO) { _clipIO.disconnect(); _clipIO = null; }
  if (_clipScroll) { removeEventListener('scroll', _clipScroll); $$('.reels, .nreels').forEach((c) => c.removeEventListener('scroll', _clipScroll)); _clipScroll = null; }
  $$('.clip-screen').forEach(unmountClip);
}
function toggleClipSound() {
  clipsMuted = !clipsMuted;
  localStorage.setItem('tf_clip_sound', clipsMuted ? 'off' : 'on');
  $$('.clip-screen iframe').forEach((f) => clipCmd(f, clipsMuted ? 'mute' : 'unMute'));
  $$('.clip-mute').forEach((s) => (s.textContent = clipsMuted ? 'Sound off' : 'Sound on'));
}
function toggleClipPlay() {
  clipsPaused = !clipsPaused;
  $$('.clip-screen iframe').forEach((f) => clipCmd(f, clipsPaused ? 'pauseVideo' : 'playVideo'));
  $$('.clip-pp').forEach((s) => (s.textContent = clipsPaused ? 'Play' : 'Pause'));
  $$('[data-act="clip-play"]').forEach((b) => { const lbl = b.querySelector('.clip-pp'); b.innerHTML = (clipsPaused ? I.play : I.pause) + (lbl ? lbl.outerHTML : ''); });
}

/* ============ REPLAYS ============ */
async function replaysView() {
  const [{ rows, error }, clipRes] = await Promise.all([
    DB.posts({ video: true, limit: 30 }),
    DB.creatorClips({ shortsOnly: true, limit: 20 }),
  ]);
  if (error) return shell('replays', `<div class="page">${errorBlock(error)}</div>`);
  const clips = clipRes.rows || [];
  if (!rows.length && !clips.length) return shell('replays', `<div class="page">${emptyBlock('No replays yet.', 'Replays are screen recordings of trades, uploaded as MP4, MOV or WebM. When someone posts one it plays here in a vertical feed.', `<button class="btn btn-floor" data-act="compose">${I.upload}Upload a screen recording</button>`)}</div>`);
  const reels = rows.map((p) => { POSTS.set(p.id, p); const liked = state.liked.has(p.id);
    return `<section class="reel" data-post="${p.id}"><div class="phone"><div class="phone-screen media">${mediaHTML(p, { reel: true })}
      <div class="phone-ov"><div class="who">${badge(p, 28)}<a href="#/u/${esc(p.handle)}">${esc(p.handle)}</a></div>${p.caption ? `<p>${esc(p.caption)}</p>` : ''}${ticketStrip(p)}</div></div></div>
      <div class="reel-acts">
        <button class="act" data-act="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="Like">${I.heart}<span>${compact(p.likes)}</span></button>
        <button class="act" data-act="open-post" data-id="${p.id}" aria-label="Comments">${I.comment}<span>${p.commentCount}</span></button>
        <button class="act" data-act="share-post" data-id="${p.id}" aria-label="Share">${I.share}<span>Share</span></button>
        <button class="act" data-act="save" data-id="${p.id}" aria-pressed="${state.saved.has(p.id)}" aria-label="Save">${I.save}<span>Save</span></button>
        ${p.strategy_id ? `<a class="act" href="#/s/${p.strategy_id}" aria-label="Strategy">${I.builder}<span>Strategy</span></a>` : ''}
      </div></section>`; });
  /* Creator clips are interleaved, one after every two user replays. This used
     to join the reels into one string and then split it back apart on
     "</section>", which would have come apart the moment a reel contained a
     nested section. Keep them as an array instead. */
  const mixed = [];
  let ci = 0;
  reels.forEach((r, i) => { mixed.push(r); if ((i + 1) % 2 === 0 && clips[ci]) mixed.push(clipReelHTML(clips[ci++])); });
  while (clips[ci]) mixed.push(clipReelHTML(clips[ci++]));
  const hidden = state.hiddenCreators.size;
  return shell('replays', `<div class="reels">${mixed.join('')}</div>
    ${ME ? `<a class="reels-prefs" href="#/settings/creators" title="Choose which creators appear here">${I.gear}<span>Creators${hidden ? ` · ${hidden} hidden` : ''}</span></a>` : ''}`);
}

/* ============ NEWS ============ */
/* Headlines and market video from public RSS feeds. Everything links back to
   the publisher; videos play in YouTube's own embedded player. */
const news = { tab: 'video', source: 'All', market: true };
let newsCursor = null, newsDone = false, _newsIO = null, _newsLoading = false;
const NEWS_SRC = { video: ['All', 'Bloomberg Television', 'CNBC', 'Wall Street Journal', 'Financial Times', 'Fox News', 'NBC News', 'CBS News'],
                   article: ['All', 'CNBC', 'MarketWatch', 'Financial Times', 'Fox Business', 'Fox News', 'NBC News', 'CBS MoneyWatch'] };
function newsCard(n) {
  const when = ago(n.t) + ' ago';
  return `<a class="ncard nart" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">
    ${n.image_url ? `<div class="nthumb"><img src="${esc(n.image_url)}" alt="" loading="lazy"></div>` : ''}
    <div class="nbody"><div class="nmeta"><span class="nsrc">${esc(n.source)}</span><span>${when}</span></div>
      <h3>${esc(n.title)}</h3>${n.summary ? `<p>${esc(n.summary.slice(0, 180))}</p>` : ''}
      <span class="nlink">Read at ${esc(n.source)}${I.ext}</span></div></a>`;
}
async function newsView() {
  const [{ rows, error }, myTopics] = await Promise.all([
    DB.news({ kind: news.tab, source: news.source, market: news.market }),
    news.tab === 'article' ? DB.myNewsTopics() : [],
  ]);
  if (error) return shell('news', `<div class="page">${errorBlock(error)}</div>`);
  newsCursor = rows.length ? rows[rows.length - 1].cursor : null; newsDone = rows.length < 24;
  const tabs = [['video', 'Video'], ['article', 'Headlines']].map(([k, l]) => `<button class="chip" data-act="news-tab" data-t="${k}" aria-pressed="${news.tab === k}">${l}</button>`).join('');
  const srcs = NEWS_SRC[news.tab].map((s) => `<button class="chip" data-act="news-src" data-v="${esc(s)}" aria-pressed="${news.source === s}">${esc(s)}</button>`).join('');
  const scope = news.tab === 'article'
    ? `<div class="disc-chips" role="group" aria-label="What to show">
        <button class="chip" data-act="news-scope" data-v="market" aria-pressed="${news.market}">Market news</button>
        <button class="chip" data-act="news-scope" data-v="all" aria-pressed="${!news.market}">Everything</button></div>`
    : '';
  const head = `<div class="news-head"><div class="feed-tabs" role="group" aria-label="News type">${tabs}</div>
    ${scope}<div class="disc-chips" role="group" aria-label="Source">${srcs}</div></div>`;
  if (!rows.length) return shell('news', `<div class="page">
    <div class="page-h"><div><h1>News</h1><p>Market video and headlines from the wires, refreshed every 15 minutes.</p></div></div>
    ${head}${emptyBlock('Nothing here yet.', 'The news feed refreshes every 15 minutes. If this stays empty, the sources may be temporarily unreachable.', '')}</div>`);
  if (news.tab === 'video') {
    return shell('news', `<div class="newswrap">${head}
      <div class="nreels" id="newsList">${rows.map(reelHTML).join('')}${newsDone ? '' : `<div class="feed-more" id="newsMore">${loadingBlock()}</div>`}</div></div>`);
  }
  /* Say plainly how this list is ordered, rather than leaving people to guess
     why one story is above another. */
  const why = `<p class="news-why">${I.spark}
    ${news.market
      ? `Market news only. ${myTopics.length ? `Stories about <b>${myTopics.map(esc).join(', ')}</b> — the topics your markets map to — get a twelve-hour head start, then it is newest first.` : 'Newest first. Add the markets you trade to your profile and stories about them will come first.'}`
      : 'Everything these wires publish, newest first, including the sport, crime and advice columns they also carry.'}
    </p>`;
  return shell('news', `<div class="page">
    <div class="page-h"><div><h1>News</h1><p>Market headlines from the wires, refreshed every 15 minutes. Everything opens at the publisher.</p></div></div>
    ${head}${why}
    <div id="newsList"><div class="ngrid narts">${rows.map(newsCard).join('')}</div>${newsDone ? '' : `<div class="feed-more" id="newsMore">${loadingBlock()}</div>`}</div></div>`);
}
function watchNewsMore() {
  if (_newsIO) _newsIO.disconnect();
  const el = $('#newsMore'); if (!el) return;
  const root = news.tab === 'video' ? $('.nreels') : null;
  _newsIO = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting || _newsLoading || newsDone) return; _newsLoading = true;
    const { rows } = await DB.news({ kind: news.tab, source: news.source, market: news.market, before: newsCursor });
    _newsLoading = false;
    const list = $('#newsList'); if (!list) return;
    const grid = news.tab === 'video' ? list : list.querySelector('.ngrid');
    $('#newsMore')?.remove();
    grid.insertAdjacentHTML('beforeend', rows.map(news.tab === 'video' ? reelHTML : newsCard).join(''));
    newsCursor = rows.length ? rows[rows.length - 1].cursor : newsCursor; newsDone = rows.length < 24;
    if (!newsDone) grid.insertAdjacentHTML('beforeend', `<div class="feed-more" id="newsMore">${loadingBlock()}</div>`);
    if (news.tab === 'video') watchReels();
    watchNewsMore();
  }, { root, rootMargin: '600px' });
  _newsIO.observe(el);
}
/* ---- video reels: one clip per screen, plays as it scrolls into view ---- */
/* The player only loads for the clip you are on, so nothing from YouTube is
   requested for clips you never reach. Sound starts off, as browsers require. */
let newsMuted = true;
function reelHTML(n) {
  return `<section class="nreel" data-vid="${esc(n.video_id)}" data-title="${esc(n.title)}">
    <div class="nstage">
      <div class="nscreen"><img class="nposter" src="${esc(n.image_url || '')}" alt="" loading="lazy">
        <span class="nplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z"/></svg></span></div>
      <div class="ncap"><div class="nmeta"><span class="nsrc">${esc(n.source)}</span><span>${ago(n.t)} ago</span></div>
        <h3>${esc(n.title)}</h3></div>
    </div>
    <div class="nacts">
      <button class="act" data-act="news-mute" aria-label="Sound on or off">${I.sound}<span class="nsoundtxt">${newsMuted ? 'Sound off' : 'Sound on'}</span></button>
      <button class="act" data-act="news-share" data-url="https://www.youtube.com/watch?v=${esc(n.video_id)}" data-title="${esc(n.title)}" data-src="${esc(n.source)}" aria-label="Share">${I.share}<span>Share</span></button>
      <a class="act" href="https://www.youtube.com/watch?v=${esc(n.video_id)}" target="_blank" rel="noopener noreferrer" aria-label="Watch on YouTube">${I.ext}<span>YouTube</span></a>
    </div>
  </section>`;
}
/* talk to the embedded player without loading YouTube's API script */
function reelCmd(frame, func, args = []) {
  try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); } catch (e) {}
}
function mountReel(reel) {
  if (reel.querySelector('iframe')) return;
  const screen = reel.querySelector('.nscreen');
  const vid = reel.dataset.vid;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?autoplay=1&mute=${newsMuted ? 1 : 0}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  f.title = reel.dataset.title || 'Video'; f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
  f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.frameBorder = '0';
  screen.appendChild(f); reel.classList.add('on');
}
function unmountReel(reel) {
  const f = reel.querySelector('iframe'); if (f) f.remove();
  reel.classList.remove('on');
}
let _reelIO = null;
/* Same story as the creator clips: this used to mount above a single 0.6
   threshold and destroy the iframe below it, so scrolling across that line
   restarted the video every time. It also trusted the observer's own ratio,
   which is measured against the scrolling feed rather than the window and so
   under-reports inside it. Both are fixed the same way here. */
let _activeReel = null, _reelScroll = null, _reelTick = false;
function syncReels() {
  const reels = $$('.nreel'); if (!reels.length) return;
  const seen = new Map();
  let best = null, bestR = 0;
  for (const r of reels) { const v = seenRatio(r); seen.set(r, v); if (v > bestR) { bestR = v; best = r; } }

  const curR = _activeReel && reels.includes(_activeReel) ? seen.get(_activeReel) || 0 : 0;
  let active = _activeReel && reels.includes(_activeReel) && curR > 0.35 && bestR < curR + 0.15
    ? _activeReel
    : (bestR > 0.5 ? best : null);
  if (reduced) active = null;

  for (const r of reels) {
    if (r === active) continue;
    if ((seen.get(r) || 0) <= 0.01) unmountReel(r);
    else { const f = r.querySelector('iframe'); if (f) reelCmd(f, 'pauseVideo'); }
  }
  _activeReel = active;
  if (!active) return;
  const had = active.querySelector('iframe');
  mountReel(active);
  if (had) reelCmd(had, 'playVideo');
}
function watchReels() {
  destroyReels();
  const reels = $$('.nreel'); if (!reels.length) return;
  _reelIO = new IntersectionObserver(() => syncReels(), { threshold: [0, 0.25, 0.5, 0.75, 1] });
  reels.forEach((r) => _reelIO.observe(r));
  _reelScroll = () => { if (_reelTick) return; _reelTick = true; requestAnimationFrame(() => { _reelTick = false; syncReels(); }); };
  addEventListener('scroll', _reelScroll, { passive: true });
  $$('.nreels').forEach((c) => c.addEventListener('scroll', _reelScroll, { passive: true }));
  syncReels();
}
function destroyReels() {
  _activeReel = null;
  if (_reelIO) { _reelIO.disconnect(); _reelIO = null; }
  if (_reelScroll) { removeEventListener('scroll', _reelScroll); $$('.nreels').forEach((c) => c.removeEventListener('scroll', _reelScroll)); _reelScroll = null; }
  $$('.nreel').forEach(unmountReel);
}
function toggleNewsSound() {
  newsMuted = !newsMuted;
  $$('.nreel iframe').forEach((f) => reelCmd(f, newsMuted ? 'mute' : 'unMute'));
  $$('.nsoundtxt').forEach((s) => (s.textContent = newsMuted ? 'Sound off' : 'Sound on'));
  $$('[data-act="news-mute"]').forEach((b) => b.setAttribute('aria-pressed', String(!newsMuted)));
}

/* ============ EXPLORE ============ */
/* Search across traders, posts and strategies. With no query it behaves like a
   browse page: a grid of recent posts plus traders and strategies to follow. */
const ex = { q: '', tab: 'top' };
let _exT = null, _exToken = 0;
const EX_TABS = [['top', 'Top'], ['trending', 'Trending'], ['traders', 'Traders'], ['videos', 'Videos'], ['posts', 'Posts'], ['strategies', 'Strategies']];
/* Three states, not two: following, waiting on approval, or neither. */
function followBtn(u, size = '') {
  const req = state.requested.has(u.id), fol = state.following.has(u.id);
  const label = fol ? 'Following' : req ? 'Requested' : u.is_private ? 'Request' : 'Follow';
  const cls = fol || req ? 'btn-line' : 'btn-floor';
  return `<button class="btn ${size} ${cls}" data-act="follow" data-uid="${u.id}">${label}</button>`;
}
function traderCard(u, { trend = false } = {}) {
  const me = ME && u.id === ME.id;
  const stat = trend
    ? `${u.weekPosts} ${plural(u.weekPosts, 'post')} this week · ${compact(u.follower_count)} followers`
    : `${compact(u.follower_count)} ${plural(u.follower_count, 'follower')}${u.markets && u.markets.length ? ' · ' + esc(u.markets.slice(0, 3).join(' ')) : ''}`;
  return `<div class="tcard">${badge(u, 56)}
    <div class="tinfo"><a href="#/u/${esc(u.handle)}"><strong>${esc(u.handle)}</strong></a>
      <small>${esc(u.name)}</small>
      <span class="tstat">${stat}</span></div>
    ${me ? '' : `${favBtn('profile', u.id)}${followBtn(u, 'btn-sm')}`}</div>`;
}
/* A favourite is a private bookmark, so it never tells the other person and
   never changes what they see. Following is the public, visible act. */
function favBtn(kind, id, label = false) {
  const on = (kind === 'profile' ? state.favProfiles : state.favStrategies).has(id);
  return `<button class="ib fav ${on ? 'on' : ''}" data-act="fav" data-kind="${kind}" data-id="${esc(id)}"
    aria-pressed="${on}" aria-label="${on ? 'Remove from favourites' : 'Add to favourites'}" title="${on ? 'Remove from favourites' : 'Add to favourites'}">${I.star}${label ? `<span>${on ? 'Favourited' : 'Favourite'}</span>` : ''}</button>`;
}
const exRow = (title, body, more) => `<section class="exrow"><header><h2>${title}</h2>${more || ''}</header>${body}</section>`;
async function exploreView() {
  const q = ex.q.trim();
  const tab = ex.tab;
  const bar = `<div class="exsearch"><label class="sr" for="exq">Search</label>${I.discover}
      <input id="exq" class="input" type="search" placeholder="Search traders, trades and strategies" value="${esc(ex.q)}" data-act="ex-q" autocomplete="off">
      <button class="ib" id="exClear" data-act="ex-clear" aria-label="Clear search" ${q ? '' : 'hidden'}>${I.x}</button></div>
    <div class="feed-tabs" role="group" aria-label="Search filter">${EX_TABS.map(([k, l]) => `<button class="chip" data-act="ex-tab" data-t="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (!q) {
    // browse mode
    const [posts, traders, strats, trending] = await Promise.all([
      DB.searchPosts('', { video: tab === 'videos', limit: 36 }),
      tab === 'top' || tab === 'traders' ? DB.topTraders(tab === 'traders' ? 24 : 6) : [],
      tab === 'top' || tab === 'strategies' ? DB.searchStrategies('', tab === 'strategies' ? 24 : 4) : [],
      tab === 'top' || tab === 'trending' ? DB.trendingTraders(tab === 'trending' ? 24 : 6) : [],
    ]);
    if (tab === 'trending') body = trending.length
      ? `<p class="ex-note">${I.spark} Ranked on the last seven days: how much someone has posted, and how much people liked and replied to it. Different from Top, which is the all-time follower count.</p><div class="tgrid">${trending.map((u) => traderCard(u, { trend: true })).join('')}</div>`
      : `<div class="empty">Nobody has posted in the last week, so there is nothing trending yet.</div>`;
    else if (tab === 'traders') body = traders.length ? `<div class="tgrid">${traders.map(traderCard).join('')}</div>` : `<div class="empty">No traders yet.</div>`;
    else if (tab === 'strategies') body = strats.length ? `<div class="sgrid">${strats.map(scardHTML).join('')}</div>` : `<div class="empty">No strategies published yet.</div>`;
    else if (tab === 'videos' || tab === 'posts') body = posts.rows.length ? `<div class="thumbs exgrid">${posts.rows.map(thumbHTML).join('')}</div>` : `<div class="empty">Nothing posted yet.</div>`;
    else {
      body = (trending.length ? exRow('Trending this week', `<div class="tgrid">${trending.map((u) => traderCard(u, { trend: true })).join('')}</div>`, `<button class="btn btn-line btn-sm" data-act="ex-tab" data-t="trending">See all</button>`) : '')
        + (traders.length ? exRow('Top traders', `<div class="tgrid">${traders.map(traderCard).join('')}</div>`, `<button class="btn btn-line btn-sm" data-act="ex-tab" data-t="traders">See all</button>`) : '')
        + (posts.rows.length ? exRow('Recent trades', `<div class="thumbs exgrid">${posts.rows.slice(0, 18).map(thumbHTML).join('')}</div>`, `<button class="btn btn-line btn-sm" data-act="ex-tab" data-t="posts">See all</button>`) : '')
        + (strats.length ? exRow('Strategies', `<div class="sgrid">${strats.map(scardHTML).join('')}</div>`, `<a class="btn btn-line btn-sm" href="#/discover">All filters</a>`) : '');
      if (!body) body = emptyBlock('Nothing to explore yet.', 'When traders sign up and post, their trades, profiles and strategies show up here.', `<button class="btn btn-floor" data-act="compose">${I.plus}Post the first trade</button>`);
    }
  } else {
    const [traders, posts, strats] = await Promise.all([
      tab === 'top' || tab === 'traders' ? DB.searchProfiles(q, tab === 'traders' ? 24 : 6) : [],
      tab === 'top' || tab === 'posts' || tab === 'videos' ? DB.searchPosts(q, { video: tab === 'videos', limit: 36 }) : { rows: [] },
      tab === 'top' || tab === 'strategies' ? DB.searchStrategies(q, tab === 'strategies' ? 24 : 6) : [],
    ]);
    const nothing = !traders.length && !posts.rows.length && !strats.length;
    if (nothing) body = emptyBlock('No matches.', `Nothing found for "${esc(q)}". Try a handle, a market like MGC, or a strategy name.`, '');
    else if (tab === 'traders') body = `<div class="tgrid">${traders.map(traderCard).join('')}</div>`;
    else if (tab === 'strategies') body = `<div class="sgrid">${strats.map(scardHTML).join('')}</div>`;
    else if (tab === 'videos' || tab === 'posts') body = posts.rows.length ? `<div class="thumbs exgrid">${posts.rows.map(thumbHTML).join('')}</div>` : `<div class="empty">No ${tab === 'videos' ? 'videos' : 'posts'} match.</div>`;
    else body = (traders.length ? exRow('Traders', `<div class="tgrid">${traders.map(traderCard).join('')}</div>`) : '')
        + (posts.rows.length ? exRow('Trades', `<div class="thumbs exgrid">${posts.rows.slice(0, 18).map(thumbHTML).join('')}</div>`) : '')
        + (strats.length ? exRow('Strategies', `<div class="sgrid">${strats.map(scardHTML).join('')}</div>`) : '');
  }
  return shell('explore', `<div class="page">
    <div class="page-h"><div><h1>Explore</h1><p>Search for traders, trades and strategies, or browse what the floor has posted.</p></div></div>
    ${bar}
    <div id="exBody">${body}</div></div>`);
}
/* typing re-runs the search without redrawing the whole page, so focus is kept */
async function exSearch() {
  const tok = ++_exToken;
  const box = $('#exBody'); if (!box) return;
  box.innerHTML = loadingBlock();
  const html = await exploreView();
  if (tok !== _exToken) return;
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  const fresh = tmp.querySelector('#exBody');
  if (fresh && $('#exBody')) $('#exBody').innerHTML = fresh.innerHTML;
  $$('[data-act="ex-tab"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === ex.tab)));
  const clear = $('#exClear'); if (clear) clear.hidden = !ex.q.trim();
  hydrateMedia($('#exBody'));
}

/* ============ DISCOVER ============ */
const disc = { q: '', style: 'All', market: 'All', sort: 'followers' };
let DISC = [];
function scardHTML(s) {
  return `<a class="scard" href="#/s/${s.id}"><div class="ticket">
    <div class="band t-${esc(s.theme)}"><span class="kind">${esc(s.style)}, ${esc(s.session)}</span><h3>${esc(s.title)}</h3></div>
    <div class="body"><p>${esc(s.tagline)}</p>
      <div class="by">${badge(s, 26)}<span>${esc(s.handle)}</span></div>
      <div class="facts"><span>${esc(s.market)}</span><span>${s.steps.length} steps</span><span>${compact(s.followers)} following</span><span>${s.forks} forks</span></div></div>
  </div></a>`;
}
async function discoverView() {
  DISC = await DB.strategies({ sort: disc.sort });
  const head = `<div class="page-h"><div><h1>Discover strategies</h1><p>Step-by-step playbooks published by traders on the floor. Follow one to see its trades in your feed, or fork it into your own.</p></div>
      <a class="btn btn-floor" href="#/builder">${I.plus}Build a strategy</a></div>`;
  if (!DISC.length) return shell('discover', `<div class="page">${head}${emptyBlock('No strategies yet.', 'Nobody has published a strategy. Write yours step by step in the builder and it becomes the first page in Discover.', `<a class="btn btn-floor" href="#/builder">Open the builder</a>`)}</div>`);
  const styles = ['All', ...new Set(DISC.map((s) => s.style))];
  const markets = ['All', ...new Set(DISC.map((s) => s.market))];
  return shell('discover', `<div class="page">${head}
    <div class="disc-tools"><label class="sr" for="dq">Search strategies</label><input id="dq" class="input" placeholder="Search by name, market or trader" value="${esc(disc.q)}" data-act="disc-q">
      <div style="display:flex;gap:8px"><label class="sr" for="dm">Market</label><select id="dm" class="input" data-act="disc-m">${markets.map((m) => `<option ${m === disc.market ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
      <label class="sr" for="ds">Sort</label><select id="ds" class="input" data-act="disc-s"><option value="followers" ${disc.sort === 'followers' ? 'selected' : ''}>Most followed</option><option value="new" ${disc.sort === 'new' ? 'selected' : ''}>Newest</option><option value="forks" ${disc.sort === 'forks' ? 'selected' : ''}>Most forked</option></select></div></div>
    <div class="disc-chips" role="group" aria-label="Style">${styles.map((s) => `<button class="chip" data-act="disc-style" data-v="${esc(s)}" aria-pressed="${disc.style === s}">${esc(s)}</button>`).join('')}</div>
    <div class="sgrid" id="sgrid"></div></div>`);
}
function renderDiscGrid() {
  const g = $('#sgrid'); if (!g) return;
  const q = disc.q.trim().toLowerCase();
  const list = DISC.filter((s) => (disc.style === 'All' || s.style === disc.style) && (disc.market === 'All' || s.market === disc.market)
    && (!q || [s.title, s.tagline, s.market, s.handle, s.style].join(' ').toLowerCase().includes(q)));
  g.innerHTML = list.length ? list.map(scardHTML).join('') : `<div class="empty" style="grid-column:1/-1">No strategies match. Try another market or style.</div>`;
}

/* ============ STRATEGY SITE ============ */
function stepShot(st) { const src = st.preview || (st.img ? DB.mediaUrl(st.img) : ''); return src ? `<div class="shot"><img src="${esc(src)}" alt="Example for ${esc(st.title)}"></div>` : ''; }
function strategyHTML(s, { preview = false, used = [] } = {}) {
  const u = s.handle ? s : ME || { handle: 'your-handle', badge: '???', tone: 'board' };
  const following = state.followedStrategies.has(s.id); const mine = ME && s.user_id === ME.id;
  const steps = (s.steps.length ? s.steps : [{ kind: 'Setup', title: 'Your first step', body: 'Add steps on the left.', checks: [] }]).map((st, i) => {
    const shot = stepShot(st);
    return `<div class="sp-step"><div class="idx">${String(i + 1).padStart(2, '0')}</div><div class="ticket ${shot ? '' : 'nochart'}"><div>
      <div class="kind">${esc(st.kind)}</div><h3>${esc(st.title || 'Untitled step')}</h3><p>${esc(st.body)}</p>
      ${st.checks && st.checks.length ? `<ul class="checks">${st.checks.map((c) => `<li><label><input type="checkbox" ${preview ? 'tabindex="-1"' : ''} aria-label="${esc(c)}"><span>${esc(c)}</span></label></li>`).join('')}</ul>` : ''}
    </div>${shot}</div></div>`; }).join('');
  const st = s.stats || {};
  return `<div class="sp t-${esc(s.theme)}">
    <div class="sp-url"><span class="dots"><i></i><i></i><i></i></span>thetradingfloor.app/<b>@${esc(u.handle)}/${esc(s.slug || slug(s.title))}</b></div>
    <header class="sp-cover"><div class="meta"><span>${esc(s.market)}</span><span>${esc(s.session)} session</span><span>${esc(s.timeframe)}</span><span>${esc(s.style)}</span></div>
      <h1>${esc(s.title || 'Untitled strategy')}</h1><p class="tag">${esc(s.tagline)}</p>
      <div class="by">${badge(u, 44)}<div class="who"><a href="#/u/${esc(u.handle)}"><strong>${esc(u.handle)}</strong></a><small>${compact(s.followers || 0)} following, ${s.forks || 0} forks</small></div>
      ${preview ? '' : mine ? `<a class="btn btn-floor" href="#/builder?edit=${s.id}">Edit strategy</a>` : `<button class="btn btn-floor" data-act="follow-strat" data-id="${s.id}" aria-pressed="${following}">${following ? 'Following' : 'Follow strategy'}</button><button class="btn btn-line ${state.favStrategies.has(s.id) ? 'on' : ''}" data-act="fav" data-kind="strategy" data-id="${s.id}" aria-pressed="${state.favStrategies.has(s.id)}">${I.star}${state.favStrategies.has(s.id) ? 'Favourited' : 'Favourite'}</button><button class="btn btn-line" data-act="fork" data-id="${s.id}">Fork into builder</button>`}</div></header>
    <div class="sp-stats"><div><b>${has(st.winRate) ? st.winRate + '%' : '–'}</b><small>Win rate</small></div><div><b>${has(st.avgR) ? st.avgR + 'R' : '–'}</b><small>Average winner</small></div><div><b>${has(st.sample) ? st.sample : '–'}</b><small>Trades logged</small></div>
      <div class="note">Numbers are reported by the author and are not verified by The Trading Floor.</div></div>
    <section class="sp-steps" aria-label="Steps">${steps}</section>
    ${used.length ? `<section class="sp-used"><h2>Trades using this strategy</h2><div class="thumbs">${used.map(thumbHTML).join('')}</div></section>` : ''}
  </div>`;
}
async function strategyView(id) {
  const [s, used] = await Promise.all([DB.strategy(id), DB.posts({ strategy_id: id, limit: 30 })]);
  if (!s) return shell('discover', `<div class="page">${emptyBlock('Strategy not found.', 'That strategy does not exist or was removed.', `<a class="btn btn-floor" href="#/discover">Discover strategies</a>`)}</div>`);
  document.title = s.title + ' | The Trading Floor';
  return shell('discover', strategyHTML(s, { used: used.rows }));
}

/* ============ PROFILE ============ */
let profTab = 'posts';
function thumbHTML(p) {
  POSTS.set(p.id, p);
  return `<button class="thumb" data-act="open-post" data-id="${p.id}" aria-label="Open ${esc(p.sym)} post, ${money(p.tk.pnl)}">${p.type === 'image' ? `<img src="${esc(p.url)}" alt="" loading="lazy">` : `<video src="${esc(p.url)}#t=0.1" muted playsinline preload="metadata"></video>`}
    <span class="r ${p.tk.pnl == null ? 'q' : p.tk.pnl > 0 ? 'w' : ''}">${money(p.tk.pnl)}</span>${p.type === 'video' ? '<span class="rp">Video</span>' : ''}</button>`;
}
async function meView() {
  if (ME) return profileView(ME.handle, true);
  document.title = 'Profile | The Trading Floor';
  if (SESSION) return shell('me', `<div class="page">${emptyBlock('Finish your profile.', 'You are signed in. Pick a handle and a three-letter badge to start posting.', `<button class="btn btn-floor" data-act="setup">Set up profile</button> <button class="btn btn-line" data-act="signout">Sign out</button>`)}</div>`);
  return shell('me', `<div class="page">${emptyBlock('You are not signed in.', 'Sign in with Google or your email to post trades, upload replays, publish strategies and follow other traders.', `<button class="btn btn-floor" data-act="signin">Sign in or join</button>`)}</div>`);
}
async function profileView(h, isMeRoute = false) {
  const u = await DB.profileByHandle(h);
  if (!u) return shell('discover', `<div class="page">${emptyBlock('No trader with that handle.', 'Nobody has signed up as @' + esc(h) + '.', `<a class="btn btn-floor" href="#/floor">Back to the floor</a>`)}</div>`);
  const [pr, strats] = await Promise.all([DB.posts({ user_id: u.id, limit: 60 }), DB.strategies({ user_id: u.id, sort: 'new' })]);
  const posts = pr.rows;
  /* posts with a private result cannot be counted as a win or a loss, and must
     not be silently treated as breakeven either, so they are left out of both. */
  const shown = posts.filter((p) => p.tk.pnl != null);
  const wins = shown.filter((p) => p.tk.pnl > 0).length; const me = ME && u.id === ME.id;
  /* A private account's posts are already withheld by the database, so this is
     an explanation of an empty page rather than the thing enforcing it. */
  const locked = u.is_private && !me && !state.following.has(u.id);
  const net = shown.reduce((a, p) => a + p.tk.pnl, 0);
  let body = '';
  if (profTab === 'posts') body = posts.length ? `<div class="thumbs">${posts.map(thumbHTML).join('')}</div>` : `<div class="empty">No trades posted yet.${me ? '<br><button class="btn btn-floor" data-act="compose">Post your first trade</button>' : ''}</div>`;
  if (profTab === 'replays') { const r = posts.filter((p) => p.type === 'video'); body = r.length ? `<div class="thumbs">${r.map(thumbHTML).join('')}</div>` : `<div class="empty">No replays yet.${me ? '<br><button class="btn btn-floor" data-act="compose">Upload a screen recording</button>' : ''}</div>`; }
  if (profTab === 'strategies') body = strats.length ? `<div class="sgrid">${strats.map(scardHTML).join('')}</div>` : `<div class="empty">No strategies published.${me ? '<br><a class="btn btn-floor" href="#/builder">Build a strategy</a>' : ''}</div>`;
  document.title = '@' + u.handle + ' | The Trading Floor';
  return shell(me ? 'me' : 'discover', `<div class="page"><header class="prof">${badge(u, 150)}<div>
      <h1>${esc(u.name)}</h1><div class="h">@${esc(u.handle)}, badge ${esc(u.badge)}</div>${u.bio ? `<p>${esc(u.bio)}</p>` : ''}
      <div class="stats"><span><b>${posts.length}</b>${plural(posts.length, 'post')}</span>${shown.length ? `<span><b>${wins}/${shown.length}</b>${plural(shown.length, 'winner')}</span><span><b>${money(Math.round(net * 100) / 100)}</b>net P/L</span>` : ''}<span><b>${compact(u.follower_count)}</b>${plural(u.follower_count, 'follower')}</span><span><b>${compact(u.following_count)}</b>following</span><span><b>${strats.length}</b>${plural(strats.length, 'strategy', 'strategies')}</span></div>
      <div class="row">${me ? `<button class="btn btn-floor" data-act="compose">${I.plus}Post a trade</button><button class="btn btn-line" data-act="edit-profile">Edit profile</button><a class="btn btn-line" href="#/builder">New strategy</a><a class="btn btn-line" href="#/settings">${I.gear}Settings${u.pending_count ? `<span class="set-count">${u.pending_count}</span>` : ''}</a>` : `${followBtn(u)}
        <button class="btn btn-line ${state.favProfiles.has(u.id) ? 'on' : ''}" data-act="fav" data-kind="profile" data-id="${u.id}" aria-pressed="${state.favProfiles.has(u.id)}">${I.star}${state.favProfiles.has(u.id) ? 'Favourited' : 'Favourite'}</button>
        <button class="btn btn-line" data-act="block" data-uid="${u.id}">${state.blocked.has(u.id) ? 'Unblock' : 'Block'}</button>
        <button class="btn btn-line" data-act="mute" data-uid="${u.id}">${state.muted.has(u.id) ? 'Unmute' : 'Mute'}</button>
        <button class="btn btn-line" data-act="report-profile" data-uid="${u.id}">${I.flag}Report</button>`}
      ${(u.markets || []).map((m) => `<span class="chip" style="display:inline-grid;place-items:center">${esc(m)}</span>`).join('')}</div>
    </div></header>
    ${locked ? `<div class="locked">${I.lock}<h2>This account is private</h2><p>Only people @${esc(u.handle)} has approved can see their trades and replays. Send a request and they will decide.</p></div>`
      : `<div class="tabs" role="tablist">${[['posts', 'Posts'], ['replays', 'Replays'], ['strategies', 'Strategies']].map(([k, l]) => `<button role="tab" aria-selected="${profTab === k}" data-act="prof-tab" data-t="${k}">${l}</button>`).join('')}</div>
    ${body}`}</div>`);
}

/* ============ SETTINGS ============ */
/* One screen per group, the way a phone does it, rather than one long page.
   Nothing here is the only thing enforcing a setting: every switch has a
   matching rule in the database, so turning it off in a devtools console
   changes the look of this page and nothing else. */
const SET_GROUPS = [
  ['privacy', 'Account privacy', I.lock, 'Who can see your trades, and who can reply to them'],
  ['requests', 'Follow requests', I.check, 'People waiting for you to let them in'],
  ['notifications', 'Notifications', I.bell, 'What you want to be told about'],
  ['saved', 'Saved', I.save, 'Posts and clips you kept for later'],
  ['favourites', 'Favourites', I.star, 'Traders and strategies you keep to hand'],
  ['creators', 'Creators in Replays', I.replay, 'Choose whose clips appear in your Replays feed'],
  ['blocked', 'Blocked accounts', I.block, 'People who cannot see or contact you'],
  ['muted', 'Muted accounts', I.mute, 'People you still follow but do not want in your feed'],
  ['display', 'Display', I.eye, 'Motion and what your own page shows'],
  ['about', 'About', I.shield, 'Terms, privacy and your account'],
];
const sw = (key, label, on, note = '') => `<label class="sw">
  <span><b>${label}</b>${note ? `<small>${note}</small>` : ''}</span>
  <input type="checkbox" data-act="setting" data-key="${key}" ${on ? 'checked' : ''}>
  <i aria-hidden="true"></i></label>`;

async function settingsView(sub) {
  if (!ME) return shell('me', `<div class="page">${emptyBlock('Settings need an account.', 'Sign in and set up a profile to change your settings.', `<button class="btn btn-floor" data-act="signin">Sign in or join</button>`)}</div>`);
  const head = (title, back = '#/settings') => `<header class="set-head"><a class="ib" href="${back}" aria-label="Back">${I.back}</a><h1>${title}</h1></header>`;

  if (!sub) {
    const pending = ME.pending_count || 0;
    const rows = SET_GROUPS.map(([k, label, ic, note]) => `<a class="set-row" href="#/settings/${k}">
      <span class="set-ic" aria-hidden="true">${ic}</span>
      <span class="set-txt"><b>${label}</b><small>${note}</small></span>
      ${k === 'requests' && pending ? `<span class="set-count">${pending}</span>` : ''}
      <span class="set-chev" aria-hidden="true">${I.back}</span></a>`).join('');
    return shell('me', `<div class="page page-narrow">
      <header class="set-head"><a class="ib" href="#/me" aria-label="Back to profile">${I.back}</a><h1>Settings</h1></header>
      <div class="set-who">${badge(ME, 52)}<div><strong>@${esc(ME.handle)}</strong><small>${esc(ME.name || '')}</small></div>
        <button class="btn btn-line btn-sm" data-act="edit-profile">Edit profile</button></div>
      <div class="set-list">${rows}</div></div>`);
  }

  if (sub === 'privacy') {
    const s = await DB.mySettings(); if (!s) return shell('me', `<div class="page">${errorBlock('Could not load your settings.')}</div>`);
    return shell('me', `<div class="page page-narrow">${head('Account privacy')}
      ${sw('is_private', 'Private account', s.is_private, 'Only people you approve can see your trades, replays and strategies. Everyone already following you stays.')}
      <div class="set-note">${I.lock} Your handle, badge and follower count stay visible either way, so people can find you and ask.</div>
      <h2 class="set-h2">Comments</h2>
      ${sw('allow_comments', 'Let people comment on my posts', s.allow_comments, 'Turn this off and nobody can add a new comment. Comments already there stay.')}
      <h2 class="set-h2">Your numbers</h2>
      ${sw('show_pnl', 'Show profit and loss on my posts', s.show_pnl, 'Off hides the money figure on your trades from everyone else. The side, market and risk-to-reward still show.')}
      ${sw('show_activity', 'Show my activity', s.show_activity, 'Off keeps your trades out of the tape and out of Explore. People who follow you still see them in their feed.')}</div>`);
  }

  if (sub === 'notifications') {
    const s = await DB.mySettings(); if (!s) return shell('me', `<div class="page">${errorBlock('Could not load your settings.')}</div>`);
    return shell('me', `<div class="page page-narrow">${head('Notifications')}
      ${sw('notify_likes', 'Likes', s.notify_likes)}
      ${sw('notify_comments', 'Comments', s.notify_comments)}
      ${sw('notify_follows', 'New followers and requests', s.notify_follows)}
      ${sw('notify_news', 'Market news', s.notify_news, 'Headlines and videos as they come in.')}
      <div class="set-note">${I.bell} These control what the app sends to your phone. On the web you will only see them while the site is open.</div></div>`);
  }

  if (sub === 'display') {
    const s = await DB.mySettings(); if (!s) return shell('me', `<div class="page page-narrow">${errorBlock('Could not load your settings.')}</div>`);
    return shell('me', `<div class="page page-narrow">${head('Display')}
      ${sw('reduce_motion', 'Reduce motion', s.reduce_motion, 'Stops videos playing on their own and turns off the page transitions.')}
      <div class="set-note">${I.eye} If your phone or computer already asks for less motion, that is respected whatever this says.</div></div>`);
  }

  if (sub === 'requests') {
    const reqs = await DB.followRequests();
    const body = reqs.length ? `<div class="set-people">${reqs.map((r) => `<div class="set-person" data-row="${esc(r.follower_id)}">
        ${badge(r, 44)}<div class="set-txt"><a href="#/u/${esc(r.handle)}"><b>@${esc(r.handle)}</b></a><small>${esc(r.name || '')}</small></div>
        <button class="btn btn-floor btn-sm" data-act="req-yes" data-uid="${esc(r.follower_id)}">Approve</button>
        <button class="btn btn-line btn-sm" data-act="req-no" data-uid="${esc(r.follower_id)}">Decline</button></div>`).join('')}</div>`
      : `<div class="empty">No requests waiting.${ME.is_private ? '' : ' Your account is public, so people follow you without asking.'}</div>`;
    return shell('me', `<div class="page page-narrow">${head('Follow requests')}${body}</div>`);
  }

  if (sub === 'blocked' || sub === 'muted') {
    const ids = [...(sub === 'blocked' ? state.blocked : state.muted)];
    const people = await DB.profilesByIds(ids);
    const act = sub === 'blocked' ? 'block' : 'mute';
    const body = people.length ? `<div class="set-people">${people.map((u) => `<div class="set-person">
        ${badge(u, 44)}<div class="set-txt"><a href="#/u/${esc(u.handle)}"><b>@${esc(u.handle)}</b></a><small>${esc(u.name || '')}</small></div>
        <button class="btn btn-line btn-sm" data-act="${act}" data-uid="${u.id}">${sub === 'blocked' ? 'Unblock' : 'Unmute'}</button></div>`).join('')}</div>`
      : `<div class="empty">${sub === 'blocked' ? 'You have not blocked anyone.' : 'You have not muted anyone.'}</div>`;
    return shell('me', `<div class="page page-narrow">${head(sub === 'blocked' ? 'Blocked accounts' : 'Muted accounts')}
      <div class="set-note">${sub === 'blocked' ? I.block + ' A blocked account cannot see your posts, follow you or comment, and you will not see theirs.' : I.mute + ' Muting is quiet: their posts leave your feed and they are not told.'}</div>
      ${body}</div>`);
  }

  if (sub === 'saved') {
    const [p, c] = await Promise.all([DB.savedPosts(), DB.savedClips()]);
    const posts = p.rows || [], clips = c.rows || [];
    posts.forEach((x) => POSTS.set(x.id, x)); clips.forEach((x) => CLIPS.set(x.id, x));
    const body = (posts.length || clips.length)
      ? `${posts.length ? `<h2 class="set-h2">Trades</h2><div class="thumbs">${posts.map(thumbHTML).join('')}</div>` : ''}
         ${clips.length ? `<h2 class="set-h2">Clips</h2><div class="set-clips">${clips.map(clipPostHTML).join('')}</div>` : ''}`
      : `<div class="empty">Nothing saved yet. Tap the bookmark on any trade or clip and it will be kept here, just for you.</div>`;
    return shell('me', `<div class="page page-narrow">${head('Saved')}
      <div class="set-note">${I.save} Only you can see this.</div>${body}</div>`);
  }

  if (sub === 'favourites') {
    const [people, strats] = await Promise.all([DB.favoriteProfiles(), DB.favoriteStrategies()]);
    const body = (people.length || strats.length)
      ? `${people.length ? `<h2 class="set-h2">Traders</h2><div class="set-people">${people.map((u) => `<div class="set-person">
            ${badge(u, 44)}<div class="set-txt"><a href="#/u/${esc(u.handle)}"><b>@${esc(u.handle)}</b></a><small>${esc(u.name || '')}</small></div>
            ${favBtn('profile', u.id)}</div>`).join('')}</div>` : ''}
         ${strats.length ? `<h2 class="set-h2">Strategies</h2><div class="sgrid">${strats.map(scardHTML).join('')}</div>` : ''}`
      : `<div class="empty">Nothing favourited yet. Tap the star on a trader or a strategy and it will be kept here.</div>`;
    return shell('me', `<div class="page page-narrow">${head('Favourites')}
      <div class="set-note">${I.star} Private to you. Favouriting someone does not follow them and they are never told.</div>${body}</div>`);
  }

  if (sub === 'creators') {
    const sources = await DB.creatorSources();
    const rows = sources.map((c) => {
      const on = !state.hiddenCreators.has(c.source);
      return `<label class="sw"><span><b>${esc(c.source)}</b><small>${c.count} ${plural(c.count, 'clip')} · newest ${ago(Date.parse(c.newest))} ago</small></span>
        <input type="checkbox" data-act="creator-toggle" data-src="${esc(c.source)}" ${on ? 'checked' : ''}>
        <i aria-hidden="true"></i></label>`;
    }).join('');
    const offCount = state.hiddenCreators.size;
    return shell('me', `<div class="page page-narrow">${head('Creators in Replays')}
      <div class="set-note">${I.replay} Clips come from these traders' public YouTube Shorts and always link back to their channel. Switching one off only changes your own Replays feed.</div>
      ${sources.length ? rows : '<div class="empty">No creator clips have been pulled in yet.</div>'}
      ${offCount ? `<p class="set-foot">${offCount} ${plural(offCount, 'creator')} hidden. Your Replays feed still shows replays posted by people on the site.</p>` : ''}</div>`);
  }

  if (sub === 'about') {
    return shell('me', `<div class="page page-narrow">${head('About')}
      <div class="set-list">
        <a class="set-row" href="terms.html"><span class="set-ic">${I.builder}</span><span class="set-txt"><b>Terms of use</b><small>What you agree to by posting here</small></span><span class="set-chev">${I.ext}</span></a>
        <a class="set-row" href="privacy.html"><span class="set-ic">${I.shield}</span><span class="set-txt"><b>Privacy policy</b><small>What we store and why</small></span><span class="set-chev">${I.ext}</span></a>
      </div>
      <h2 class="set-h2">Account</h2>
      <div class="set-note">${I.flag} Nothing posted here is advice, and no result on this site is a promise of another one.</div>
      <div class="row" style="margin-top:14px">
        <button class="btn btn-line" data-act="signout">Sign out</button>
        <button class="btn btn-line btn-quiet" data-act="delete-account">Delete account</button></div></div>`);
  }

  return shell('me', `<div class="page page-narrow">${head('Settings')}<div class="empty">That settings page does not exist.</div></div>`);
}

/* Switching a creator off hides them from Replays for this account only. */
async function saveCreatorChoice(input) {
  const src = input.dataset.src, show = input.checked;
  input.disabled = true;
  const msg = await DB.setCreatorHidden(src, !show);
  input.disabled = false;
  if (msg) { input.checked = !show; toast(msg); return; }
  toast(show ? `${src} is back in Replays` : `${src} hidden from Replays`);
}

/* A switch saves the moment it is flipped, and puts itself back if the save fails. */
async function saveSetting(input) {
  const key = input.dataset.key, want = input.checked;
  input.disabled = true;
  const msg = await DB.setSetting({ [key]: want });
  input.disabled = false;
  if (msg) { input.checked = !want; toast(msg); return; }
  toast('Saved');
  if (key === 'reduce_motion') syncMotion();
  /* the privacy switch changes what the rest of the page can say */
  if (key === 'is_private') render(true);
}

/* ============ POST MODAL ============ */
async function openPostModal(id) {
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-label="Post" style="width:min(620px,100%)"><header><h2>Post</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header><div style="padding:20px" id="pmBody">${loadingBlock()}</div></div>`);
  const p = await DB.post(id); const body = $('#pmBody'); if (!body) return;
  if (!p) { body.innerHTML = '<div class="empty">This post was deleted.</div>'; return; }
  $('#modal h2').textContent = '@' + p.handle; body.innerHTML = postHTML(p); hydrateMedia(body);
}
function openModal(html) {
  closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = html; m.id = 'modal';
  m.addEventListener('mousedown', (e) => { if (e.target === m) closeModal(); });
  document.body.appendChild(m); document.body.style.overflow = 'hidden'; hydrateMedia(m);
  const f = m.querySelector('input, button, select, textarea'); f && f.focus({ preventScroll: true });
}
function closeModal() { const m = $('#modal'); if (m) { $$('video', m).forEach((v) => v.pause()); m.remove(); document.body.style.overflow = ''; } }
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ============ COMPOSER ============ */
/* A post is an uploaded image or video plus the trade result:
   profit or loss in dollars (required) and risk:reward (optional). */
let cmp;
async function openComposer() {
  if (!need(openComposer)) return;
  cmp = { side: 'long', sym: (ME.markets && ME.markets[0]) || 'MES', tf: '5m', session: 'New York', result: 'profit', amount: '', rr: '', caption: '', strategy: '', file: null, fileObj: null, ftype: null, busy: false };
  const ids = [...state.followedStrategies];
  const [mineS, followedS] = await Promise.all([DB.strategies({ user_id: ME.id, sort: 'new' }), DB.strategies({ ids })]);
  const mine = [...mineS, ...followedS.filter((s) => s.user_id !== ME.id)];
  openModal(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="cmpH"><header><h2 id="cmpH">Post a trade</h2><button class="ib" data-act="close" aria-label="Close">${I.x}</button></header>
    <div class="compose"><div class="left">
      <div class="drop" id="drop"><div id="dropTxt">${I.upload.replace('<svg', '<svg class="drop-ic"')}<strong>Upload a screenshot or screen recording</strong>PNG, JPG, GIF, WebP, MP4, MOV or WebM, up to 50 MB. Drag it here or<br><label class="btn btn-line btn-sm" style="margin-top:14px">${window.TF_NATIVE ? 'Choose video or file' : 'Choose file'}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/quicktime,video/webm" id="cmpFile" class="sr"></label>
      ${window.TF_NATIVE ? `<div class="native-pick"><button type="button" class="btn btn-line btn-sm" data-act="native-camera">${I.camera}Camera</button><button type="button" class="btn btn-line btn-sm" data-act="native-photos">${I.upload}Photos</button></div>` : ''}</div></div>
      <div class="drop-acts"><button class="btn btn-line btn-sm" data-act="cmp-clear" id="cmpClear" hidden>Remove file</button></div>
    </div>
    <div class="right">
      <div class="g3"><label class="field"><span>Market <b class="req" aria-hidden="true">*</b></span>
          <input class="input" data-k="sym" list="symList" value="${esc(cmp.sym)}" maxlength="12" autocomplete="off" spellcheck="false"
                 placeholder="NQ, AAPL, BTCUSD…" aria-describedby="symHint">
          <datalist id="symList">${SYM_SUGGEST.map((k) => `<option value="${esc(k)}">`).join('')}</datalist>
          <small class="hint" id="symHint">Any instrument you trade. Pick one or type your own.</small></label>
        <label class="field"><span>Timeframe</span><select class="input" data-k="tf">${['1m', '2m', '5m', '15m', '1h'].map((k) => `<option ${k === cmp.tf ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        <label class="field"><span>Session</span><select class="input" data-k="session">${['Asia', 'London', 'New York'].map((k) => `<option ${k === cmp.session ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
      <fieldset class="tk-set"><legend>Trade result</legend>
        <div class="tk-segs"><div class="seg" role="group" aria-label="Side"><button type="button" data-side="long" aria-pressed="true">Long</button><button type="button" data-side="short" aria-pressed="false">Short</button></div>
          <div class="seg seg-pl" role="group" aria-label="Profit or loss"><button type="button" data-res="profit" aria-pressed="true">Profit</button><button type="button" data-res="loss" aria-pressed="false">Loss</button></div></div>
        <div class="g2"><label class="field"><span>Profit / loss</span><div class="money"><i aria-hidden="true">$</i><input class="input num" inputmode="decimal" data-k="amount" placeholder="420" autocomplete="off"></div></label>
          <label class="field"><span>Risk:reward <em class="opt">optional</em></span><div class="money rr"><i aria-hidden="true">1:</i><input class="input num" inputmode="decimal" data-k="rr" placeholder="2.5" autocomplete="off"></div></label></div>
        <div class="rcalc" id="rcalc">Enter how much you made or lost on the trade.</div></fieldset>
      ${mine.length ? `<label class="field"><span>Strategy used</span><select class="input" data-k="strategy"><option value="">None</option>${mine.map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select></label>` : ''}
      <label class="field"><span>Caption</span><textarea class="input" data-k="caption" maxlength="600" placeholder="What did you see, and why did you take it?"></textarea></label>
      <div class="err" id="cmpErr" role="alert"></div>
      <button class="btn btn-floor" data-act="cmp-post" id="cmpGo">Post to the floor</button>
    </div></div></div>`);
  const m = $('#modal');
  m.addEventListener('input', (e) => { const k = e.target.dataset.k; if (k === 'rr' && /^\s*1\s*[:/]/.test(e.target.value)) e.target.value = e.target.value.replace(/^\s*1\s*[:/]\s*/, ''); if (k) { cmp[k] = e.target.value; $('#cmpErr').textContent = ''; cmpUpdate(); } });
  m.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k) { cmp[k] = e.target.value; cmpUpdate(); } if (e.target.id === 'cmpFile') cmpFile(e.target.files[0]); });
  $$('[data-side]', m).forEach((b) => b.addEventListener('click', () => { cmp.side = b.dataset.side; $$('[data-side]', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); cmpUpdate(); }));
  $$('[data-res]', m).forEach((b) => b.addEventListener('click', () => { cmp.result = b.dataset.res; $$('[data-res]', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); cmpUpdate(); }));
  const d = $('#drop'); ['dragenter', 'dragover'].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.add('on'); }));
  ['dragleave', 'drop'].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.remove('on'); }));
  d.addEventListener('drop', (e) => cmpFile(e.dataTransfer.files[0]));
}
function cmpFile(f) {
  if (!f) return; const err = $('#cmpErr');
  if (!/^(image\/(png|jpeg|gif|webp)|video\/(mp4|quicktime|webm))$/.test(f.type)) { err.textContent = 'That file type is not supported. Use PNG, JPG, GIF, WebP, MP4, MOV or WebM.'; return; }
  if (f.size > MAX_UPLOAD) { err.textContent = 'That file is over 50 MB. Trim the recording or export it smaller and try again.'; return; }
  if (cmp.file) URL.revokeObjectURL(cmp.file);
  cmp.file = URL.createObjectURL(f); cmp.fileObj = f; cmp.ftype = f.type.startsWith('video') ? 'video' : 'image'; err.textContent = ''; cmpUpdate();
}
function cmpNums() {
  const amt = cmp.amount.trim() === '' ? NaN : Number(cmp.amount.replace(/[$,\s]/g, ''));
  const m = cmp.rr.trim().match(/^(?:1\s*[:/]\s*)?(\d+(?:\.\d+)?)$/);
  return { amt, rr: cmp.rr.trim() === '' ? null : m ? Number(m[1]) : NaN };
}
function cmpUpdate() {
  const { amt, rr } = cmpNums(); const rc = $('#rcalc'); const drop = $('#drop'); if (!rc) return;
  if (isFinite(amt) && amt >= 0) { const pnl = cmp.result === 'loss' ? -amt : amt; rc.innerHTML = `Shows on your post as <b>${money(pnl)}</b>${rr && isFinite(rr) && rr > 0 ? `, risk:reward <b>${rrTxt(rr)}</b>` : ''}.`; }
  else rc.textContent = 'Enter how much you made or lost on the trade.';
  $('#cmpClear').hidden = !cmp.file;
  const pv = drop.querySelector('img, video');
  if (cmp.file) { if (!pv || pv.dataset.src !== cmp.file) { pv && pv.remove(); drop.insertAdjacentHTML('beforeend', cmp.ftype === 'video' ? `<video src="${cmp.file}" data-src="${cmp.file}" autoplay muted loop playsinline></video>` : `<img src="${cmp.file}" data-src="${cmp.file}" alt="Upload preview">`); } $('#dropTxt').style.visibility = 'hidden'; }
  else { pv && pv.remove(); $('#dropTxt').style.visibility = ''; }
}
async function cmpPost() {
  if (cmp.busy) return;
  const err = $('#cmpErr'); const go = $('#cmpGo');
  if (!cmp.fileObj) return (err.textContent = 'Add a screenshot or screen recording of the trade.');
  /* the symbol is free text now, so tidy and sanity-check it here */
  cmp.sym = (cmp.sym || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!cmp.sym) return (err.textContent = 'Which market was this trade in? Type a ticker, for example NQ or AAPL.');
  if (cmp.sym.length > 12) return (err.textContent = 'That ticker is too long. Keep it to 12 characters.');
  if (!/^[A-Z0-9][A-Z0-9._/-]*$/.test(cmp.sym)) return (err.textContent = 'Tickers can use letters, numbers and . _ / - only.');
  const { amt, rr } = cmpNums();
  if (!isFinite(amt) || amt < 0) return (err.textContent = 'Enter the profit or loss as a dollar amount, for example 420. Use the Profit / Loss switch for the sign.');
  if (amt > 1e11) return (err.textContent = 'That amount is too large.');
  if (rr !== null && (!isFinite(rr) || rr <= 0 || rr > 999999)) return (err.textContent = 'Write risk:reward as a number, for example 2.5 for 1:2.5. Or leave it empty.');
  cmp.busy = true; go.disabled = true; go.classList.add('busy'); go.textContent = cmp.ftype === 'video' ? 'Uploading video...' : 'Uploading...';
  const up = await DB.upload(cmp.fileObj, 'posts');
  if (up.error) { cmp.busy = false; go.disabled = false; go.classList.remove('busy'); go.textContent = 'Post to the floor'; err.textContent = up.error; return; }
  go.textContent = 'Posting...';
  const res = await DB.createPost({ media_path: up.path, media_type: cmp.ftype, sym: cmp.sym, tf: cmp.tf, session: cmp.session, side: cmp.side, pnl: cmp.result === 'loss' ? -amt : amt, rr, caption: cmp.caption.trim(), strategy_id: cmp.strategy || null });
  if (res.error) { cmp.busy = false; go.disabled = false; go.classList.remove('busy'); go.textContent = 'Post to the floor'; err.textContent = res.error; return; }
  URL.revokeObjectURL(cmp.file); cmp = null; closeModal(); feedFilter = 'following';
  if (location.hash === '#/floor') render(); else location.hash = '#/floor'; toast('Posted to the floor');
}

/* ============ BUILDER ============ */
const KINDS = ['Setup', 'Trigger', 'Entry', 'Stop', 'Target', 'Management', 'Rule'];
function newDraft() { return { title: '', tagline: '', market: 'MES', session: 'New York', timeframe: '5m', style: 'ICT', theme: 'floor', stats: { winRate: '', avgR: '', sample: '' }, steps: [{ kind: 'Setup', title: '', body: '', checks: [] }], open: 0 }; }
async function builderView(params) {
  const src = params.get('edit') || params.get('fork');
  if (src && (!state.draft || state.draft._src !== src)) {
    const s = await DB.strategy(src);
    if (s && params.get('edit') && ME && s.user_id === ME.id) state.draft = { ...JSON.parse(JSON.stringify(s)), editing: s.id, _src: src, open: 0 };
    else if (s && params.get('fork')) state.draft = { ...JSON.parse(JSON.stringify(s)), id: null, user_id: null, handle: null, title: (s.title + ' (fork)').slice(0, 60), followers: 0, forks: 0, forkOf: s.id, _src: src, open: 0 };
    if (s && state.draft && state.draft._src === src) state.draft.stats = { winRate: s.stats.winRate ?? '', avgR: s.stats.avgR ?? '', sample: s.stats.sample ?? '' };
  }
  if (!state.draft) { try { state.draft = JSON.parse(sessionStorage.getItem('tf_draft') || 'null'); } catch (e) { state.draft = null; } sessionStorage.removeItem('tf_draft'); }
  if (!state.draft) state.draft = newDraft();
  return shell('builder', `<div class="bld"><div class="bld-ed" id="bldEd"></div><div class="bld-pv" aria-label="Live preview"><div class="frame" id="bldPv"></div></div></div>`);
}
function renderBuilder() {
  const d = state.draft; const ed = $('#bldEd'); if (!ed) return;
  const opt = (arr, v) => arr.map((k) => `<option ${k === v ? 'selected' : ''}>${esc(k)}</option>`).join('');
  ed.innerHTML = `<div><h1>Strategy builder</h1><p class="sub">Write your strategy one step at a time. It publishes as its own page on your profile and in Discover.${d.forkOf ? ' This is a fork, your changes publish as a new strategy.' : ''}${ME ? '' : ' You can start writing now and sign in when you publish.'}</p></div>
    <div class="bld-sec"><label class="field"><span>Name</span><input class="input" data-d="title" maxlength="60" value="${esc(d.title)}" placeholder="London Sweep to Fair Value Gap"></label>
      <label class="field"><span>One line summary</span><input class="input" data-d="tagline" maxlength="120" value="${esc(d.tagline)}" placeholder="What this strategy does, in one sentence"></label>
      <div class="bld-grid2"><label class="field"><span>Market</span><select class="input" data-d="market">${opt(Object.keys(SYMBOLS), d.market)}</select></label>
        <label class="field"><span>Session</span><select class="input" data-d="session">${opt(['Asia', 'London', 'New York', 'Any'], d.session)}</select></label>
        <label class="field"><span>Timeframe</span><input class="input" data-d="timeframe" maxlength="20" value="${esc(d.timeframe)}"></label>
        <label class="field"><span>Style</span><select class="input" data-d="style">${opt(['ICT', 'Auction', 'Order flow', 'Breakout', 'Mean reversion', 'Momentum'], d.style)}</select></label></div>
      <div class="field"><span>Page look</span><div class="themes" role="group" aria-label="Page look">${[['floor', '#FF7B61', 'Coral'], ['paper', '#F3E8D2', 'Cream'], ['board', '#11203D', 'Navy']].map(([k, c, l]) => `<button type="button" data-act="theme" data-v="${k}" style="background:${c}" aria-label="${l}" aria-pressed="${d.theme === k}"></button>`).join('')}</div></div></div>
    <div class="bld-sec"><header><h2>Steps</h2><span class="sub">${d.steps.length} of 12</span></header>
      ${d.steps.map((st, i) => stepEditor(st, i, d.open === i)).join('')}
      ${d.steps.length < 12 ? `<div class="field"><span>Add a step</span><div class="addstep">${KINDS.map((k) => `<button type="button" data-act="add-step" data-k="${k}">${k}</button>`).join('')}</div></div>` : ''}</div>
    <div class="bld-sec"><header><h2>Your numbers</h2><span class="sub">Optional, shown as author-reported</span></header>
      <div class="g3"><label class="field"><span>Win rate %</span><input class="input num" inputmode="decimal" data-st="winRate" value="${esc(d.stats.winRate)}"></label><label class="field"><span>Avg winner R</span><input class="input num" inputmode="decimal" data-st="avgR" value="${esc(d.stats.avgR)}"></label><label class="field"><span>Trades logged</span><input class="input num" inputmode="numeric" data-st="sample" value="${esc(d.stats.sample)}"></label></div></div>
    <div class="bld-bar"><div class="err" id="bldErr" role="alert"></div><button class="btn btn-line" data-act="bld-reset">Start over</button><button class="btn btn-floor" data-act="bld-publish" id="bldGo">${d.editing ? 'Save changes' : 'Publish strategy'}</button></div>`;
  renderPreview();
}
function stepEditor(st, i, open) {
  const n = state.draft.steps.length; const img = st.preview || (st.img ? DB.mediaUrl(st.img) : '');
  return `<div class="stepcard"><header><span class="n">${String(i + 1).padStart(2, '0')}</span><button class="t" data-act="step-open" data-i="${i}" aria-expanded="${open}" style="text-align:left">${esc(st.title || 'Untitled step')}<small>${esc(st.kind)}</small></button>
    <button class="ib" data-act="step-up" data-i="${i}" aria-label="Move step up" ${i === 0 ? 'disabled' : ''}>${I.up}</button><button class="ib" data-act="step-down" data-i="${i}" aria-label="Move step down" ${i === n - 1 ? 'disabled' : ''}>${I.down}</button><button class="ib" data-act="step-del" data-i="${i}" aria-label="Delete step">${I.x}</button></header>
    ${open ? `<div class="ed"><div class="bld-grid2"><label class="field"><span>Type</span><select class="input" data-s="kind" data-i="${i}">${KINDS.map((k) => `<option ${k === st.kind ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="field"><span>Title</span><input class="input" data-s="title" data-i="${i}" maxlength="70" value="${esc(st.title)}" placeholder="Mark the Asia range"></label></div>
      <label class="field"><span>What to do</span><textarea class="input" data-s="body" data-i="${i}" maxlength="600" placeholder="Explain it so someone else could follow it">${esc(st.body)}</textarea></label>
      <div class="field"><span>Checklist</span><div class="chk-list">${st.checks.map((c, j) => `<div class="it"><span>${esc(c)}</span><button class="ib" data-act="chk-del" data-i="${i}" data-j="${j}" aria-label="Remove ${esc(c)}">${I.x}</button></div>`).join('')}</div>
        <div class="chk-row"><input class="input" id="chk-${i}" maxlength="80" placeholder="Something to tick off before acting"><button class="btn btn-line btn-sm" style="height:40px" data-act="chk-add" data-i="${i}">Add</button></div></div>
      <div class="field"><span>Example screenshot</span><div class="media-pick">${img ? `<div class="pv"><img src="${esc(img)}" alt=""></div>` : ''}
        <label class="btn btn-line btn-sm">${img ? 'Replace image' : 'Upload image'}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" class="sr" data-act="step-img" data-i="${i}"></label>
        ${img ? `<button class="btn btn-line btn-sm" data-act="step-nomedia" data-i="${i}">Remove</button>` : ''}</div></div>
    </div>` : ''}</div>`;
}
let _pvT;
function renderPreview() { clearTimeout(_pvT); _pvT = setTimeout(() => { const pv = $('#bldPv'); if (!pv || !state.draft) return; const d = state.draft; pv.innerHTML = strategyHTML({ ...d, handle: null, followers: d.editing ? d.followers : 0, forks: d.editing ? d.forks : 0 }, { preview: true }); }, 60); }
async function publishDraft() {
  const d = state.draft; const err = $('#bldErr'); const go = $('#bldGo');
  if (d.title.trim().length < 4) { err.textContent = 'Give the strategy a name of at least 4 characters.'; $('[data-d="title"]').focus(); return; }
  if (d.steps.length < 2) { err.textContent = 'Add at least 2 steps.'; return; }
  const bad = d.steps.findIndex((s) => !s.title.trim()); if (bad > -1) { err.textContent = `Step ${bad + 1} needs a title.`; d.open = bad; renderBuilder(); return; }
  if (!need(publishDraft)) return;
  go.disabled = true; go.textContent = 'Publishing...'; err.textContent = '';
  const steps = [];
  for (const st of d.steps) {
    let img = st.img || null;
    if (st.file) { const up = await DB.upload(st.file, 'steps'); if (up.error) { err.textContent = up.error; go.disabled = false; go.textContent = d.editing ? 'Save changes' : 'Publish strategy'; return; } img = up.path; }
    steps.push({ kind: st.kind, title: st.title.trim(), body: st.body.trim(), checks: st.checks, img });
  }
  const num = (v) => (v === '' || v == null || !isFinite(Number(v)) ? null : Number(v));
  const row = { slug: slug(d.title), title: d.title.trim(), tagline: d.tagline.trim(), market: d.market, session: d.session, timeframe: d.timeframe.trim(), style: d.style, theme: d.theme,
    stats: { winRate: num(d.stats.winRate), avgR: num(d.stats.avgR), sample: num(d.stats.sample) }, steps };
  if (!d.editing && d.forkOf) row.fork_of = d.forkOf;
  const res = await DB.saveStrategy(row, d.editing);
  if (res.error) { err.textContent = res.error; go.disabled = false; go.textContent = d.editing ? 'Save changes' : 'Publish strategy'; return; }
  const was = d.editing; state.draft = null; location.hash = '#/s/' + res.id; toast(was ? 'Strategy saved' : 'Strategy published');
}

/* ============ EVENTS (delegated) ============ */
function bump(sel, delta) { $$(sel).forEach((b) => { const s = b.querySelector('span'); if (s) s.textContent = compact(Math.max(0, (parseInt(s.textContent.replace(/[^0-9]/g, '')) || 0) + delta)); }); }
/* Everything you can DO here needs an account: posting, reacting, following,
   favouriting, reporting, building, changing your settings. Browsing does not.
   The gate lives here, at the one place every action passes through, rather
   than in each handler where a new one could quietly forget it. */
const NEEDS_ACCOUNT = new Set([
  'compose', 'cmp-post', 'cmp-clear', 'native-camera', 'native-photos',
  'like', 'save', 'share-post', 'focus-cmt', 'del-post',
  'clip-like', 'clip-save', 'open-clip',
  'follow', 'follow-strat', 'fav', 'fork', 'block', 'mute', 'report-post', 'report-profile',
  'req-yes', 'req-no', 'delete-account', 'edit-profile',
  'bld-publish', 'bld-reset',
]);
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act; const id = el.dataset.id;
  if (NEEDS_ACCOUNT.has(a) && !need()) return;
  const d = state.draft; const i = +el.dataset.i;
  switch (a) {
    case 'signin': openAuth(); break;
    case 'setup': openProfileSetup(); break;
    case 'edit-profile': openProfileSetup({ edit: true }); break;
    case 'signout': closeModal(); await DB.signOut(); location.hash = '#/floor'; render(); toast('Signed out'); break;
    case 'reload': render(true); break;
    case 'compose': openComposer(); break;
    case 'close': closeModal(); break;
    case 'cmp-post': cmpPost(); break;
    case 'cmp-clear': if (cmp.file) URL.revokeObjectURL(cmp.file); cmp.file = null; cmp.fileObj = null; cmp.ftype = null; $('#cmpFile').value = ''; cmpUpdate(); break;
    case 'like': {
      if (!need()) break; const on = !state.liked.has(id); on ? state.liked.add(id) : state.liked.delete(id); if (on && window.tfTap) window.tfTap();
      $$(`[data-act="like"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', on)); bump(`[data-act="like"][data-id="${id}"]`, on ? 1 : -1);
      const m = await DB.setLike(id, on); if (m) { toast(m); on ? state.liked.delete(id) : state.liked.add(id); $$(`[data-act="like"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', !on)); bump(`[data-act="like"][data-id="${id}"]`, on ? -1 : 1); }
      break; }
    case 'save': {
      if (!need()) break; const on = !state.saved.has(id); on ? state.saved.add(id) : state.saved.delete(id);
      $$(`[data-act="save"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
      const m = await DB.setSave(id, on); if (m) { toast(m); on ? state.saved.delete(id) : state.saved.add(id); $$(`[data-act="save"][data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', !on)); } else toast(on ? 'Saved' : 'Removed from saved');
      break; }
    case 'del-post': {
      const p = POSTS.get(id); if (!p || !confirm('Delete this post? This cannot be undone.')) break;
      const m = await DB.deletePost(p); if (m) { toast(m); break; }
      closeModal(); $$(`[data-post="${id}"]`).forEach((n) => n.remove()); toast('Post deleted'); break; }
    case 'focus-cmt': $(`#c-${id}`)?.focus(); break;
    case 'feed-filter': feedFilter = el.dataset.f; render(); break;
    case 'news-tab': news.tab = el.dataset.t; news.source = 'All'; render(); break;
    case 'news-src': news.source = el.dataset.v; render(); break;
    case 'news-scope': news.market = el.dataset.v === 'market'; render(); break;
    case 'news-mute': toggleNewsSound(); break;
    /* news belongs to the publisher, so sharing it sends people to them */
    case 'news-share': shareLink({ url: el.dataset.url, title: el.dataset.src, text: el.dataset.title }); break;
    case 'clip-sound': toggleClipSound(); break;
    case 'clip-like': clipLike(el.dataset.id); break;
    case 'clip-save': clipSave(el.dataset.id); break;
    case 'clip-share': clipShare(el.dataset.id); break;
    case 'open-clip': openClip(el.dataset.id); break;
    case 'clip-play': toggleClipPlay(); break;
    case 'report-post': openReport({ post_id: id }); break;
    case 'share-post': sharePost(id); break;
    case 'native-camera': nativePhoto(true); break;
    case 'native-photos': nativePhoto(false); break;
    case 'report-profile': openReport({ profile_id: el.dataset.uid }); break;
    case 'req-yes': case 'req-no': {
      const u = el.dataset.uid, yes = el.dataset.act === 'req-yes';
      el.disabled = true;
      const m = await DB.answerRequest(u, yes);
      if (m) { el.disabled = false; toast(m); break; }
      /* drop the row rather than reloading the whole list under them */
      $(`.set-person[data-row="${u}"]`)?.remove();
      if (ME) ME.pending_count = Math.max(0, (ME.pending_count || 1) - 1);
      if (!$('.set-person')) $('.set-people')?.replaceWith(Object.assign(document.createElement('div'), { className: 'empty', textContent: 'No requests waiting.' }));
      toast(yes ? 'Approved' : 'Declined');
      break;
    }
    case 'fav': {
      if (!need()) break;
      const kind = el.dataset.kind, id = el.dataset.id;
      const set = kind === 'profile' ? state.favProfiles : state.favStrategies;
      const on = !set.has(id);
      $$(`[data-act="fav"][data-id="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); });
      const msg = await DB.setFavorite(kind, id, on);
      if (msg) { toast(msg); $$(`[data-act="fav"][data-id="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', !on); b.classList.toggle('on', !on); }); break; }
      toast(on ? 'Added to favourites' : 'Removed from favourites');
      break;
    }
    case 'block': toggleBlock(el.dataset.uid); break;
    case 'mute': {
      if (!need()) break;
      const u = el.dataset.uid, on = !state.muted.has(u);
      const m = await DB.setMute(u, on);
      if (m) { toast(m); break; }
      toast(on ? 'Muted. Their posts will not show in your feed.' : 'Unmuted.');
      render(true); break;
    }
    case 'delete-account': openDeleteAccount(); break;
    case 'ex-tab': ex.tab = el.dataset.t; exSearch(); break;
    case 'ex-clear': { ex.q = ''; const box = $('#exq'); if (box) { box.value = ''; box.focus(); } exSearch(); break; }
    case 'disc-style': disc.style = el.dataset.v; $$('[data-act="disc-style"]').forEach((b) => b.setAttribute('aria-pressed', b === el)); renderDiscGrid(); break;
    case 'follow-strat': { if (!need()) break; const on = !state.followedStrategies.has(id); const m = await DB.setStrategyFollow(id, on); if (m) { toast(m); break; } render(true); toast(on ? 'Following strategy' : 'Unfollowed strategy'); break; }
    case 'fork': state.draft = null; location.hash = '#/builder?fork=' + id; break;
    case 'follow': {
      if (!need()) break;
      const u = el.dataset.uid;
      /* a standing request counts as "on", so tapping it withdraws the request */
      const on = !state.following.has(u) && !state.requested.has(u);
      const { status, error } = await DB.setFollow(u, on);
      if (error) { toast(error); break; }
      if (status === 'pending') toast('Request sent. They have to approve it.');
      render(true); break;
    }
    case 'prof-tab': profTab = el.dataset.t; render(true); break;
    case 'open-post': openPostModal(id); break;
    case 'theme': d.theme = el.dataset.v; renderBuilder(); break;
    case 'add-step': d.steps.push({ kind: el.dataset.k, title: '', body: '', checks: [] }); d.open = d.steps.length - 1; renderBuilder(); $(`[data-s="title"][data-i="${d.open}"]`)?.focus(); break;
    case 'step-open': d.open = d.open === i ? -1 : i; renderBuilder(); break;
    case 'step-up': if (i > 0) { [d.steps[i - 1], d.steps[i]] = [d.steps[i], d.steps[i - 1]]; d.open = i - 1; renderBuilder(); } break;
    case 'step-down': if (i < d.steps.length - 1) { [d.steps[i + 1], d.steps[i]] = [d.steps[i], d.steps[i + 1]]; d.open = i + 1; renderBuilder(); } break;
    case 'step-del': d.steps.splice(i, 1); d.open = Math.min(d.open, d.steps.length - 1); renderBuilder(); break;
    case 'chk-add': { const inp = $(`#chk-${i}`); const v = inp.value.trim(); if (v) { d.steps[i].checks.push(v); renderBuilder(); $(`#chk-${i}`)?.focus(); } break; }
    case 'chk-del': d.steps[i].checks.splice(+el.dataset.j, 1); renderBuilder(); break;
    case 'step-nomedia': d.steps[i].img = null; d.steps[i].file = null; d.steps[i].preview = null; renderBuilder(); break;
    case 'bld-reset': if (confirm('Clear this draft and start a new strategy?')) { state.draft = newDraft(); location.hash = '#/builder'; renderBuilder(); } break;
    case 'bld-publish': publishDraft(); break;
  }
});
document.addEventListener('click', (e) => {
  const v = e.target.closest('.reel video'); if (!v) return;
  v.muted = !v.muted; const tag = v.parentElement.querySelector('.mute'); if (tag) tag.textContent = v.muted ? 'Tap for sound' : 'Sound on';
});
document.addEventListener('dblclick', (e) => {
  const m = e.target.closest('[data-act="dbl-like"]'); if (!m) return; const id = m.dataset.id;
  if (!ME) { need(); return; }
  if (!state.liked.has(id)) $(`[data-act="like"][data-id="${id}"]`)?.click();
  const h = $('.heart', m); if (h && window.gsap && !reduced) gsap.fromTo(h, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(3)', yoyo: true, repeat: 1, repeatDelay: 0.25 });
});
document.addEventListener('submit', async (e) => {
  const cf = e.target.closest('form.cmt-form[data-clip]');
  if (cf) {
    e.preventDefault();
    const inp = cf.querySelector('input'); const v = inp.value.trim(); if (!v) return;
    if (!need()) return;
    inp.disabled = true; const msg = await DB.addClipComment(cf.dataset.clip, v); inp.disabled = false;
    if (msg) { toast(msg); return; }
    inp.value = '';
    $('#clipCmts')?.insertAdjacentHTML('beforeend', `<div><a href="#/u/${esc(ME.handle)}">${esc(ME.handle)}</a>${esc(v)}</div>`);
    $('#clipCmts .empty')?.remove();
    bump(`[data-act="open-clip"][data-id="${cf.dataset.clip}"]`, 1);
    return;
  }
  const f = e.target.closest('[data-act="comment"]'); if (!f) return; e.preventDefault();
  if (!need()) return;
  const inp = f.querySelector('input'); const v = inp.value.trim(); if (!v) return;
  inp.disabled = true; const m = await DB.addComment(f.dataset.id, v); inp.disabled = false;
  if (m) { toast(m); return; }
  inp.value = '';
  const c = f.previousElementSibling; c.insertAdjacentHTML('beforeend', `<div><a href="#/u/${esc(ME.handle)}">${esc(ME.handle)}</a>${esc(v)}</div>`);
  bump(`[data-act="focus-cmt"][data-id="${f.dataset.id}"]`, 1);
});
document.addEventListener('input', (e) => {
  const t = e.target; const d = state.draft;
  if (t.dataset.act === 'ex-q') { ex.q = t.value; clearTimeout(_exT); _exT = setTimeout(exSearch, 280); return; }
  if (t.dataset.act === 'disc-q') { disc.q = t.value; renderDiscGrid(); return; }
  if (!d) return;
  if (t.dataset.d) { d[t.dataset.d] = t.value; renderPreview(); }
  if (t.dataset.st) { d.stats[t.dataset.st] = t.value; renderPreview(); }
  if (t.dataset.s) { const st = d.steps[+t.dataset.i]; st[t.dataset.s] = t.value; if (t.dataset.s === 'title') { const b = t.closest('.stepcard').querySelector('.t'); b.firstChild.textContent = t.value || 'Untitled step'; } if (t.dataset.s === 'kind') { t.closest('.stepcard').querySelector('.t small').textContent = t.value; } renderPreview(); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.act === 'setting') { saveSetting(t); return; }
  if (t.dataset.act === 'creator-toggle') { saveCreatorChoice(t); return; }
  if (t.dataset.act === 'disc-m') { disc.market = t.value; renderDiscGrid(); }
  if (t.dataset.act === 'disc-s') { disc.sort = t.value; render(true); }
  if (t.dataset.s === 'kind' && state.draft) { state.draft.steps[+t.dataset.i].kind = t.value; renderPreview(); }
  if (t.dataset.act === 'step-img' && t.files[0]) {
    const f = t.files[0]; if (!/^image\/(png|jpeg|gif|webp)$/.test(f.type)) { $('#bldErr').textContent = 'Example screenshots need to be PNG, JPG, GIF or WebP.'; return; }
    if (f.size > MAX_UPLOAD) { $('#bldErr').textContent = 'That image is over 50 MB.'; return; }
    const st = state.draft.steps[+t.dataset.i]; st.file = f; st.preview = URL.createObjectURL(f); renderBuilder();
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('chk-')) { e.preventDefault(); $(`[data-act="chk-add"][data-i="${e.target.id.slice(4)}"]`).click(); } });

/* ============ ROUTER ============ */
let lastRoute = null, _tok = 0;
function parseHash() { const h = location.hash.replace(/^#/, '') || '/'; const [path, qs] = h.split('?'); return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(qs || '') }; }
const ACTIVE = { p: 'floor', floor: 'floor', replays: 'replays', news: 'news', explore: 'explore', discover: 'discover', s: 'discover', u: 'explore', me: 'me', builder: 'discover', settings: 'me' };
async function render(keepScroll = false) {
  const tok = ++_tok; const y = scrollY; const { parts, params } = parseHash(); const r = parts[0] || '';
  destroyReplays(); destroyMedia(); if (_moreIO) _moreIO.disconnect(); if (_newsIO) _newsIO.disconnect(); destroyReels(); stopClips(); Landing.destroy(); POSTS.clear();
  const app = $('#app');
  if (r === '') { closeModal(); app.innerHTML = Landing.html(); document.title = 'The Trading Floor'; Landing.init(); window.scrollTo(0, 0); lastRoute = '#/'; return; }
  if (!keepScroll) app.innerHTML = shell(ACTIVE[r] || 'floor', `<div class="page">${loadingBlock()}</div>`);
  let html;
  try {
    if (r === 'floor') html = await feedView();
    else if (r === 'news') html = await newsView();
    else if (r === 'explore') html = await exploreView();
    else if (r === 'p') { html = await feedView(); setTimeout(() => parts[1] && openPostModal(decodeURIComponent(parts[1])), 60); }
    else if (r === 'replays') html = await replaysView();
    else if (r === 'discover') html = await discoverView();
    else if (r === 's') html = await strategyView(parts[1]);
    else if (r === 'me') { if (lastRoute !== '#/me') profTab = 'posts'; html = await meView(); }
    else if (r === 'u') { if (ME && parts[1] === ME.handle) { location.replace('#/me'); return; } if (lastRoute !== location.hash.split('?')[0]) profTab = 'posts'; html = await profileView(parts[1] || ''); }
    else if (r === 'builder') html = await builderView(params);
    else if (r === 'settings') html = await settingsView(parts[1] || '');
    else html = shell('floor', `<div class="page">${emptyBlock('Not on the floor.', 'That page does not exist.', `<a class="btn btn-floor" href="#/floor">Go to the feed</a>`)}</div>`);
  } catch (err) { console.error(err); html = shell(ACTIVE[r] || 'floor', `<div class="page">${errorBlock('Could not reach the server. Check your connection and try again.')}</div>`); }
  if (tok !== _tok) return; // a newer navigation started while this one was loading
  app.innerHTML = html;
  if (!['s', 'u', 'me'].includes(r) || !document.title.includes('|')) document.title = `${({ floor: 'The Floor', replays: 'Replays', news: 'News', explore: 'Explore', discover: 'Discover strategies', s: 'Strategy', u: 'Profile', me: 'Profile', builder: 'Strategy builder', settings: 'Settings' })[r] || 'Not found'} | The Trading Floor`;
  if (r === 'discover') renderDiscGrid();
  if (r === 'builder') renderBuilder();
  if (r === 'floor') watchFeedMore();
  if (r === 'floor' || r === 'replays') watchClips();
  maybeEnablePush();
  if (r === 'news') { watchNewsMore(); if (news.tab === 'video') watchReels(); }
  hydrateMedia(app);
  window.scrollTo(0, keepScroll ? y : 0);
  lastRoute = location.hash.split('?')[0];
}
function go() {
  const was = lastRoute === '#/' || lastRoute === '' || lastRoute === null; const toLanding = (location.hash || '#/') === '#/';
  closeModal();
  if (!reduced && window.gsap && lastRoute !== null && (was !== toLanding)) {
    const sh = $('#shutter');
    gsap.timeline().set(sh, { transformOrigin: 'bottom' }).to(sh, { scaleY: 1, duration: 0.4, ease: 'expo.inOut' })
      .add(() => render()).set(sh, { transformOrigin: 'top' }).to(sh, { scaleY: 0, duration: 0.5, ease: 'expo.inOut' });
  } else render();
}
addEventListener('hashchange', go);
/* the iOS app finishes sign-in after returning from the system browser */
addEventListener('tf:app-signin', async (e) => {
  if (e.detail) { toast(e.detail); return; }
  closeModal();
  if (SESSION && !ME) { openProfileSetup(); return; }
  if (ME) { toast('Signed in as @' + ME.handle); render(true); resume(); }
});
/* re-render when someone signs in or out in this tab or another */
addEventListener('tf:auth', () => { syncMotion(); if ((location.hash || '#/') !== '#/') render(true); });
