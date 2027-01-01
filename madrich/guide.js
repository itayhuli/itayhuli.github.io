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
{/* site.js is written for the site root: load it, then point its links one folder up */
const s=document.createElement('script');s.src='../site.js?v=1797760000';
s.onload=()=>document.querySelectorAll('.a11y-panel a,.cookie a,.cdlg a').forEach(a=>{const h=a.getAttribute('href');if(/^[a-z]+\.html$/.test(h))a.setAttribute('href','../'+h)});
document.body.append(s)}
