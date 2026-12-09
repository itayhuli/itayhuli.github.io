/* Landing page behaviour: header state, reveal on scroll, visitor-flow drawing,
   landing-page anatomy highlights, WhatsApp links and the page-review form */
{
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- header hairline, and the floating WhatsApp button once past the opening ---------- */
const bar = document.getElementById('topbar');
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    bar.classList.toggle('scrolled', window.scrollY > 8);
    document.documentElement.classList.toggle('show-fab', window.scrollY > window.innerHeight * 0.7);
    ticking = false;
  });
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- reveal on scroll ---------- */
const items = document.querySelectorAll('[data-r]');
if (reduce || !('IntersectionObserver' in window)) {
  items.forEach(el => el.classList.add('in'));
} else {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(el => revealObs.observe(el));
  /* never leave content hidden: anything still waiting appears after a short while */
  setTimeout(() => items.forEach(el => el.classList.add('in')), 4000);
}

/* ---------- visitor flow: many clicks, few inquiries ---------- */
const dots = document.querySelector('.dots');
if (dots) {
  let s = 20261130;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const H = dots.parentElement.clientHeight || 210;
  const mid = H / 2;
  let html = '';
  for (let i = 0; i < 46; i++) {
    const stay = i % 6 === 0;
    const y = Math.round(28 + rnd() * (H - 56));
    const t = (5 + rnd() * 3.5).toFixed(2);
    const dl = (-rnd() * 9).toFixed(2);
    const x = rnd().toFixed(2);
    const k = Math.round(22 + rnd() * 50);
    const up = Math.round((rnd() < 0.5 ? -1 : 1) * (24 + rnd() * 40));
    html += '<i class="dot' + (stay ? '' : ' lv') + '" style="--y:' + y + 'px;--cy:' + Math.round(mid - y) + 'px;--t:' + t + 's;--dl:' + dl + 's;--x:' + x + ';--k:' + k + ';--up:' + up + 'px"></i>';
  }
  dots.innerHTML = html;
}

/* ---------- anatomy: hovering an item lights its pin on the drawing ---------- */
const mock = document.querySelector('.mock');
document.querySelectorAll('.al li').forEach(li => {
  li.addEventListener('mouseenter', () => { mock.dataset.on = li.dataset.pin; });
  li.addEventListener('mouseleave', () => { mock.dataset.on = '0'; });
});

/* ---------- contact form: two service tracks ----------
   Delivery: the site is hosted on GitHub Pages, which cannot receive forms, so
   FORM_ENDPOINT is empty and the form opens WhatsApp with the details ready to send.
   To collect submissions with a form service (Formspree, Netlify Forms...), set
   FORM_ENDPOINT to its address and update privacy.html, the form notice and the CSP. */
const FORM_ENDPOINT = '';
const WA_NUMBER = '972522010678';
const wa = t => 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(t);

const form = document.getElementById('lead-form');
const body = form.querySelector('.cf-body');
const sent = document.getElementById('cf-sent');
const fail = document.getElementById('cf-fail');
const hint = document.getElementById('pick-hint');
const choices = form.querySelector('.choices');
const tracks = { new: document.getElementById('track-new'), improve: document.getElementById('track-improve') };
const $ = id => document.getElementById(id);

const LABELS = { new: 'אני רוצה דף נחיתה חדש', improve: 'אני רוצה לשדרג את דף הנחיתה שלי' };
const DEFAULT_LABEL = 'שלחו לי פרטים – בואו נתחיל';
let track = null;
const setLabel = () => { form.querySelector('.send-t').textContent = LABELS[track] || DEFAULT_LABEL; };

const showTrack = key => {
  track = key;
  setLabel();
  Object.entries(tracks).forEach(([k, el]) => {
    const on = k === key;
    el.hidden = !on;
    el.querySelectorAll('input,textarea').forEach(f => { f.disabled = !on; });
  });
  hint.hidden = !!key;
  choices.removeAttribute('aria-invalid');
  $('f-service-err').hidden = true;
};
form.querySelectorAll('input[name=service]').forEach(r => r.addEventListener('change', () => showTrack(r.dataset.track)));

/* buttons around the page open the form with a service already chosen */
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => {
  const r = form.querySelector('input[data-track="' + a.dataset.pick + '"]');
  r.checked = true;
  showTrack(a.dataset.pick);
}));

const setErr = (id, msg) => {
  const el = $(id), err = $(id + '-err');
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  err.hidden = !msg;
  err.textContent = msg || '';
  return !msg;
};
const validate = () => {
  const v = id => $(id).value.trim();
  const picked = form.querySelector('input[name=service]:checked');
  const checks = [
    ['f-name', v('f-name').length >= 2 ? '' : 'כתבו את השם המלא שלכם'],
    ['f-phone', v('f-phone').replace(/\D/g, '').length >= 9 ? '' : 'כתבו מספר טלפון שאפשר לחזור אליכם בו'],
    ['f-email', !v('f-email') || /^\S+@\S+\.\S+$/.test(v('f-email')) ? '' : 'כתובת האימייל לא נראית תקינה']
  ];
  if (picked && picked.dataset.track === 'new') checks.push(['f-about', v('f-about').length >= 5 ? '' : 'ספרו לי בכמה מילים על העסק ועל המטרה']);
  if (picked && picked.dataset.track === 'improve') checks.push(['f-url', /^\S+\.\S{2,}$/.test(v('f-url')) ? '' : 'הדביקו את הקישור לדף, למשל mysite.co.il']);
  let first = null;
  checks.forEach(([id, msg]) => { if (!setErr(id, msg) && !first) first = $(id); });
  /* consent box: required, never ticked in advance */
  if (!setErr('f-consent', $('f-consent').checked ? '' : 'כדי לשלוח, סמנו שקראתם את מדיניות הפרטיות ותנאי השימוש ושאתם מסכימים שאחזור אליכם') && !first) first = $('f-consent');
  const sErr = $('f-service-err');
  sErr.hidden = !!picked;
  sErr.textContent = picked ? '' : 'בחרו את השירות שמעניין אתכם';
  if (picked) choices.removeAttribute('aria-invalid'); else choices.setAttribute('aria-invalid', 'true');
  if (!picked && !first) first = form.querySelector('input[name=service]');
  if (first) first.focus();
  return !first;
};

const summary = () => {
  const v = id => $(id).value.trim();
  const picked = form.querySelector('input[name=service]:checked');
  const lines = ['היי איתי, אשמח לשמוע פרטים.', 'שם: ' + v('f-name'), 'טלפון: ' + v('f-phone')];
  if (v('f-email')) lines.push('אימייל: ' + v('f-email'));
  lines.push('שירות: ' + picked.value);
  if (picked.dataset.track === 'new') lines.push('על העסק: ' + v('f-about'));
  else {
    lines.push('קישור לדף: ' + v('f-url'));
    if (v('f-fix')) lines.push('מה דורש שיפור: ' + v('f-fix'));
    if (v('f-goal')) lines.push('מה רוצים להשיג: ' + v('f-goal'));
  }
  lines.push('אישור: קראתי את מדיניות הפרטיות ותנאי השימוש ואני מסכים/ה שתחזור אליי בנוגע לפנייה.');
  return lines.join('\n');
};

/* an error disappears as soon as the visitor fixes that field */
form.addEventListener('input', e => {
  const t = e.target;
  if (t.getAttribute('aria-invalid') === 'true' && $(t.id + '-err') && (t.type !== 'checkbox' || t.checked)) setErr(t.id, '');
});

const show = el => { [body, sent, fail].forEach(x => { x.hidden = x !== el; }); };
const btn = form.querySelector('.send');

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validate()) return;
  if (!FORM_ENDPOINT) {
    const name = $('f-name').value.trim().split(/\s+/)[0];
    const link = $('cf-sent-wa');
    link.href = wa(summary());
    link.hidden = false;
    $('cf-sent-t').textContent = 'ההודעה מוכנה, ' + name + '!';
    $('cf-sent-p').textContent = 'וואטסאפ נפתח עם כל הפרטים. כדי שההודעה תגיע אליי, לחצו שם על שליחה, ואחזור אליכם בהקדם.';
    show(sent);
    link.click();
    $('cf-sent-t').focus();
    return;
  }
  btn.setAttribute('aria-busy', 'true');
  btn.querySelector('.send-t').textContent = 'שולח...';
  let ok = false;
  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    });
    ok = res.ok;
  } catch (err) { ok = false; }
  btn.removeAttribute('aria-busy');
  setLabel();
  if (ok) {
    const name = $('f-name').value.trim().split(/\s+/)[0];
    $('cf-sent-t').textContent = 'הפרטים הגיעו אליי. תודה, ' + name + '!';
    $('cf-sent-p').textContent = 'אעבור על מה שכתבתם ואחזור אליכם בהקדם, בטלפון' + ($('f-email').value.trim() ? ' או באימייל' : '') + '.';
    show(sent);
    $('cf-sent-t').focus();
  } else {
    $('cf-wa').href = wa(summary());
    show(fail);
    $('cf-fail-t').focus();
  }
});
$('cf-again').addEventListener('click', () => {
  form.reset();
  showTrack(null);
  form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  show(body);
  $('f-name').focus();
});
$('cf-retry').addEventListener('click', () => { show(body); btn.focus(); });

/* ---------- hero video ----------
   The video tries to start WITH sound. Most browsers block sound until the visitor
   interacts with the page; then it starts muted (subtitles are burned in) and the
   sound turns on by itself at the visitor's first tap, click or key press,
   unless they chose to mute it. The mute and pause buttons are always available. */
{
  const v = document.getElementById('promo');
  const sound = document.getElementById('v-sound');
  const soundT = document.getElementById('v-sound-t');
  const play = document.getElementById('v-play');
  const prog = document.getElementById('v-prog');
  let userPaused = false;
  let userMuted = false;
  const syncPlay = () => {
    play.classList.toggle('paused', v.paused);
    play.setAttribute('aria-label', v.paused ? 'הפעלת הסרטון' : 'השהיית הסרטון');
  };
  const syncSound = () => {
    sound.classList.toggle('on', !v.muted);
    sound.setAttribute('aria-pressed', v.muted ? 'false' : 'true');
    soundT.textContent = v.muted ? 'הפעילו קול' : 'השתקה';
  };
  const withSound = (restart) => {
    v.muted = false;
    v.loop = false;
    if (restart) v.currentTime = 0;
    userPaused = false;
    return v.play();
  };
  const mutedPreview = () => {
    v.muted = true;
    v.loop = true;
    const p = v.play();
    if (p && p.catch) p.catch(syncPlay);
  };
  /* first interaction anywhere (except the page's own links, buttons and fields) turns the sound on */
  const firstTouch = e => {
    if (e.target.closest('a,button,input,textarea,select,label,summary')) return;
    disarm();
    if (userMuted || !v.muted) return;
    const p = withSound(true);
    if (p && p.catch) p.catch(mutedPreview);
  };
  const evs = ['pointerdown', 'keydown'];
  const disarm = () => evs.forEach(ev => document.removeEventListener(ev, firstTouch, true));
  const arm = () => evs.forEach(ev => document.addEventListener(ev, firstTouch, true));

  if (reduce) {
    v.pause();
  } else {
    const p = withSound(false);
    if (p && p.catch) p.catch(() => { mutedPreview(); arm(); });
  }

  sound.addEventListener('click', () => {
    disarm();
    if (v.muted) {
      userMuted = false;
      const p = withSound(true);
      if (p && p.catch) p.catch(syncPlay);
    } else {
      userMuted = true;
      v.muted = true;
    }
    syncSound();
  });
  play.addEventListener('click', () => {
    if (v.paused) {
      userPaused = false;
      if (v.ended) v.currentTime = 0;
      const p = v.play();
      if (p && p.catch) p.catch(syncPlay);
    } else { userPaused = true; v.pause(); }
  });
  ['play', 'pause', 'ended'].forEach(ev => v.addEventListener(ev, syncPlay));
  v.addEventListener('volumechange', syncSound);
  v.addEventListener('timeupdate', () => { if (v.duration) prog.style.width = (v.currentTime / v.duration * 100) + '%'; });
  /* a silent preview pauses while off screen, and resumes when it comes back */
  if ('IntersectionObserver' in window && !reduce) {
    const vidObs = new IntersectionObserver(es => es.forEach(e => {
      if (!v.muted || userPaused) return;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(syncPlay); } else v.pause();
    }), { threshold: 0.25 });
    vidObs.observe(v);
  }
  syncPlay();
  syncSound();
}
}
