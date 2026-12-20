/* Shared on every page: accessibility menu and cookie / consent management */
{
const d = document.documentElement;
d.lang = 'he';
d.dir = 'rtl';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ================= accessibility menu ================= */
const modes = [
  ['a-contrast', 'ניגודיות גבוהה'],
  ['a-links', 'הדגשת קישורים'],
  ['a-font', 'גופן קריא'],
  ['a-spacing', 'ריווח טקסט'],
  ['a-still', 'עצירת אנימציות']
];
let st = get('a11y') || {};

const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'a11y-btn';
btn.setAttribute('aria-label', 'תפריט נגישות');
btn.setAttribute('aria-expanded', 'false');
btn.setAttribute('aria-controls', 'a11y-panel');
btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.2" r="2.2" fill="currentColor"/><path d="M4 8.2c2.7.8 5.3 1.2 8 1.2s5.3-.4 8-1.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 9.5v5.2M12 14.7l-3.4 6.5M12 14.7l3.4 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const panel = document.createElement('div');
panel.className = 'a11y-panel';
panel.id = 'a11y-panel';
panel.hidden = true;
panel.setAttribute('role', 'dialog');
panel.setAttribute('aria-labelledby', 'a11y-title');
panel.innerHTML =
  '<h2 id="a11y-title">הגדרות נגישות<button type="button" class="a11y-x" aria-label="סגירת תפריט הנגישות">×</button></h2>' +
  '<div class="a11y-grid"><button type="button" data-z aria-pressed="false">הגדלת טקסט</button>' +
  modes.map(([c, l]) => '<button type="button" data-m="' + c + '" aria-pressed="false">' + l + '</button>').join('') +
  '</div><div class="a11y-foot"><a href="accessibility.html">הצהרת נגישות</a><button type="button" class="linkbtn" data-reset>איפוס הגדרות</button></div>';

const zBtn = panel.querySelector('[data-z]');
const zLabels = ['הגדלת טקסט', 'טקסט גדול (115%)', 'טקסט גדול מאוד (130%)'];
const apply = () => {
  modes.forEach(([c]) => {
    d.classList.toggle(c, !!st[c]);
    panel.querySelector('[data-m="' + c + '"]').setAttribute('aria-pressed', st[c] ? 'true' : 'false');
  });
  d.classList.toggle('a-z1', st.z === 1);
  d.classList.toggle('a-z2', st.z === 2);
  zBtn.textContent = zLabels[st.z || 0];
  zBtn.setAttribute('aria-pressed', st.z ? 'true' : 'false');
};
const closePanel = focusBtn => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); };
panel.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.m) st[t.dataset.m] = !st[t.dataset.m];
  else if (t.hasAttribute('data-z')) st.z = ((st.z || 0) + 1) % 3;
  else if (t.hasAttribute('data-reset')) st = {};
  else if (t.classList.contains('a11y-x')) { closePanel(true); return; }
  put('a11y', st);
  apply();
});
btn.addEventListener('click', () => {
  if (panel.hidden) { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); panel.querySelector('.a11y-grid button').focus(); }
  else closePanel(true);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closePanel(true); });
document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) closePanel(false); });
document.body.append(btn, panel);
apply();

/* ================= cookies and consent =================
   TODAY THE SITE USES NO COOKIES AND NO TRACKING TOOLS, so the notice is
   informational only and nothing needs consent.
   Before adding any non-essential tool (Google Analytics, Meta Pixel, Hotjar...),
   register it here instead of pasting its code into the HTML. It will then:
   - switch the notice to "accept / reject / settings" with equal buttons,
   - stay OFF until the visitor turns its category on (nothing pre-ticked),
   - be listed in the settings dialog, where consent can be withdrawn.
   Also update privacy.html and cookies.html. Example:
   { category: 'analytics', name: 'Google Analytics', load() { ...insert the script... } } */
const TOOLS = [];
const CATS = {
  analytics: ['מדידה וסטטיסטיקה', 'עוזרות להבין כמה אנשים נכנסים לאתר, מאיפה הגיעו ובאילו חלקים השתמשו.'],
  marketing: ['שיווק ופרסום', 'מאפשרות למדוד את הצלחת המודעות ולהציג פרסום מותאם ברשתות.']
};
const KEY = 'consent';
const used = c => TOOLS.some(t => t.category === c);
const needsConsent = TOOLS.length > 0;
let consent = get(KEY);
if (consent && consent.v !== 2) consent = null;

const loaded = new Set();
const runTools = () => {
  if (!consent) return;
  TOOLS.forEach(t => { if (consent[t.category] && !loaded.has(t)) { loaded.add(t); try { t.load(); } catch (e) {} } });
};
window.siteConsent = () => consent;

const bar = document.createElement('div');
bar.className = 'cookie';
bar.setAttribute('role', 'region');
bar.setAttribute('aria-label', 'הודעת עוגיות');
bar.innerHTML = needsConsent
  ? '<p><strong>עוגיות.</strong> אנחנו משתמשים בעוגיות חיוניות כדי שהאתר יעבוד. בעוגיות נוספות, למדידה או לפרסום, נשתמש רק אם תאשרו. אפשר לשנות את הבחירה בכל עת. <a href="cookies.html">מדיניות העוגיות</a></p>' +
    '<div class="cbtns"><button type="button" data-c="all">אישור הכול</button><button type="button" data-c="none">דחייה</button><button type="button" data-c="prefs">הגדרות</button></div>'
  : '<p><strong>עוגיות ופרטיות.</strong> האתר לא משתמש בעוגיות ולא בכלי מעקב או פרסום. הכניסות נספרות ב־GoatCounter, בלי עוגיות ובלי לזהות אתכם. נשמרות במכשיר שלכם רק הגדרות הנגישות שבחרתם וסגירת ההודעה הזו. <a href="cookies.html">מדיניות העוגיות</a></p>' +
    '<div class="cbtns"><button type="button" data-c="ok">הבנתי</button></div>';
bar.hidden = !!consent;

const dlg = document.createElement('dialog');
dlg.className = 'cdlg';
dlg.setAttribute('aria-labelledby', 'cdlg-t');
const catRow = c => used(c)
  ? '<label class="crow"><input type="checkbox" data-cat="' + c + '"><span><strong>' + CATS[c][0] + '</strong>' + CATS[c][1] + '<small>' + TOOLS.filter(t => t.category === c).map(t => t.name).join(', ') + '</small></span></label>'
  : '<div class="crow off"><span><strong>' + CATS[c][0] + '</strong>' + (c === 'analytics' ? 'ספירת כניסות בלי עוגיות (GoatCounter). לא שומרת דבר במכשיר שלכם ולא מזהה אתכם.' : 'לא בשימוש באתר כרגע.') + '</span></div>';
dlg.innerHTML =
  '<h2 id="cdlg-t">הגדרות עוגיות</h2>' +
  '<div class="crow on"><span><strong>חיוניות</strong>שמירת הגדרות הנגישות והבחירה שלכם בהודעה הזו. נשמרות רק במכשיר שלכם ותמיד פעילות.</span></div>' +
  Object.keys(CATS).map(catRow).join('') +
  '<div class="cbtns">' + (needsConsent ? '<button type="button" data-c="save">שמירת הבחירה</button>' : '') +
  '<button type="button" data-c="close">' + (needsConsent ? 'ביטול' : 'סגירה') + '</button></div>' +
  '<p class="cmore"><a href="cookies.html">מדיניות העוגיות המלאה</a></p>';

const save = obj => {
  const changedOff = consent && Object.keys(CATS).some(c => consent[c] && !obj[c]);
  consent = Object.assign({ v: 2, date: new Date().toISOString() }, obj);
  put(KEY, consent);
  bar.hidden = true;
  lift();
  if (changedOff) location.reload(); else runTools();
};
const openPrefs = () => {
  dlg.querySelectorAll('[data-cat]').forEach(i => { i.checked = !!(consent && consent[i.dataset.cat]); });
  try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
};
const onClick = e => {
  const t = e.target.closest('[data-c]');
  if (!t) return;
  const c = t.dataset.c;
  if (c === 'ok') save({});
  else if (c === 'all') save({ analytics: used('analytics'), marketing: used('marketing') });
  else if (c === 'none') save({ analytics: false, marketing: false });
  else if (c === 'prefs') openPrefs();
  else if (c === 'save') { const o = {}; dlg.querySelectorAll('[data-cat]').forEach(i => { o[i.dataset.cat] = i.checked; }); save(o); dlg.close(); }
  else if (c === 'close') dlg.close();
};
bar.addEventListener('click', onClick);
dlg.addEventListener('click', onClick);
const skipLink = document.querySelector('.skip');
if (skipLink) skipLink.after(bar); else document.body.prepend(bar);
document.body.append(dlg);
/* keep the floating accessibility and WhatsApp buttons above the notice */
const lift = () => d.style.setProperty('--cbh', bar.offsetHeight + 'px');
const liftObs = new ResizeObserver(lift);
liftObs.observe(bar);
lift();
document.querySelectorAll('[data-cookies]').forEach(b => b.addEventListener('click', openPrefs));
runTools();
}
