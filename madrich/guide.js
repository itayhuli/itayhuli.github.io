/* guide page: copy buttons, contact form, and the shared accessibility menu and cookie notice */
{
for(const b of document.querySelectorAll('.copy button'))b.addEventListener('click',async()=>{
  const p=b.closest('.copy').querySelector('pre');let ok=true
  try{await navigator.clipboard.writeText(p.textContent)}catch{ok=false;const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r)}
  b.textContent=ok?'הועתק':'סומן, העתיקו';setTimeout(()=>b.textContent='העתקה',2000)})
}
{/* contact form: opens WhatsApp with a ready message; nothing is stored on the site */
const f=document.getElementById('hform'),err=f.querySelector('.ferr'),{name,story,consent}=Object.fromEntries(['name','story','consent'].map(k=>[k,f.elements[k]]));
const fail=(el,t)=>{err.className='ferr';err.textContent=t;el.setAttribute('aria-invalid','true');el.focus()};
f.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));
f.addEventListener('submit',e=>{e.preventDefault();
if(name.value.trim().length<2)return fail(name,'כתבו את השם המלא שלכם.');
if(!consent.checked)return fail(consent,'כדי לשלוח, סמנו שקראתם את מדיניות הפרטיות ואת תנאי השימוש.');
const t='היי איתי, הגעתי מהמדריך ואשמח לשיחה אישית על הסרטון שלי.\nשם: '+name.value.trim()+(story.value.trim()?'\nהסיפור שלי: '+story.value.trim():'')+'\n\n✓ אישרתי את מדיניות הפרטיות ואת תנאי השימוש';
const a=Object.assign(document.createElement('a'),{href:'https://wa.me/972522010678?text='+encodeURIComponent(t),target:'_blank',rel:'noopener',textContent:'לחצו כאן'});
err.className='ferr ok';err.textContent='פותחים את וואטסאפ. לא נפתח? ';err.append(a);a.click()})}
{/* shared site.js gives the accessibility menu and the cookie bar. Here the bar offers a real choice:
   the visit counter (GoatCounter) loads only after "accept"; the choice is kept under its own key */
const KEY='guide-consent',get=()=>{try{return localStorage.getItem(KEY)}catch{return null}},put=v=>{try{localStorage.setItem(KEY,v)}catch{}};
let counting=false;
const count=()=>{if(counting)return;counting=true;const c=document.createElement('script');c.dataset.goatcounter='https://itayhuli.goatcounter.com/count';c.src='https://gc.zgo.at/count.js';document.body.append(c)};
if(get()==='yes')count();
const s=document.createElement('script');s.src='../site.js?v=1797760000';
s.onload=()=>{const bar=document.querySelector('.cookie');
bar.innerHTML='<p><strong>עוגיות ופרטיות.</strong> אפשר לספור את הכניסה שלכם למדריך? הספירה נעשית ב־GoatCounter, בלי עוגיות, בלי פרסום ובלי לזהות אתכם. המדריך עובד אותו דבר גם אם תדחו. <a href="cookies.html">מדיניות העוגיות</a></p><div class="cbtns"><button type="button" data-g="yes">אישור</button><button type="button" data-g="no">דחייה</button></div>';
bar.hidden=!!get();
bar.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const was=counting;put(b.dataset.g);bar.hidden=true;if(b.dataset.g==='yes')count();else if(was)location.reload()});
document.querySelector('[data-gcookies]').addEventListener('click',()=>{bar.hidden=false;bar.querySelector('button').focus()});
document.querySelectorAll('.a11y-panel a,.cookie a').forEach(a=>{const h=a.getAttribute('href');if(/^[a-z]+\.html$/.test(h))a.setAttribute('href','../'+h)})};
document.body.append(s)}
