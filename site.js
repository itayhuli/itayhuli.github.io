/* Shared on every page: accessibility menu */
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

/* The site uses no cookies and no tracking tools, so it shows no cookie notice.
   Before adding any analytics or ad tool, ask for consent first and update privacy.html. */
}
