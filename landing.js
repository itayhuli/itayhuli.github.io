/* landing page: the request forms (open WhatsApp) */
{/* open WhatsApp with a ready message; nothing is stored on the site */
const openWA=(t,msg)=>{const a=document.createElement('a');a.href='https://wa.me/972522010678?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';
msg.textContent='';msg.classList.add('ok');msg.append('פותחים את וואטסאפ. לא נפתח? ',Object.assign(a.cloneNode(),{textContent:'לחצו כאן'}));a.click()};
const OK='\n\n✓ אישרתי את מדיניות הפרטיות ואת תנאי השימוש';
const bad=(el,on)=>{if(on)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')};
const needOk=(ok,msg)=>{bad(ok,!ok.checked);if(!ok.checked){msg.classList.remove('ok');msg.textContent='כדי לשלוח, סמנו שקראתם את מדיניות הפרטיות ואת תנאי השימוש.';ok.focus();return true}return false};

document.querySelectorAll('.wform').forEach(w=>{const err=w.querySelector('.ferr'),el=k=>w.elements[k],val=k=>el(k)?el(k).value.trim():'';
w.addEventListener('submit',e=>{e.preventDefault();err.textContent='';
const miss=['name','biz'].filter(k=>val(k).length<2);['name','biz'].forEach(k=>bad(el(k),miss.includes(k)));
if(miss.length){err.classList.remove('ok');err.textContent='כתבו את השם שלכם ומה העסק עושה, כדי שאדע עם מי אני מדבר.';el(miss[0]).focus();return}
if(needOk(el('consent'),err))return;
openWA(w.dataset.intro+'\nשם: '+val('name')+'\nהעסק: '+val('biz')+(val('url')?'\nקישור: '+val('url'):'')+OK,err)});
w.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid'))bad(e.target,false)})});
}
{/* mobile menu: open/close, close after choosing a section or with Escape */
const btn=document.querySelector('.menu-btn'),nav=document.getElementById('mnav');
if(btn&&nav){const set=o=>{nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);btn.setAttribute('aria-label',o?'סגירת התפריט':'פתיחת התפריט')};
btn.addEventListener('click',()=>set(btn.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus()}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('.topbar'))set(false)})}}
{/* highlight the section currently on screen in the menu */
const links=[...document.querySelectorAll('#mnav a[href^="#"]')],map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
const secs=[...map.keys()].map(id=>document.getElementById(id)).filter(Boolean);
if('IntersectionObserver' in window&&secs.length){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.removeAttribute('aria-current'));const a=map.get(e.target.id);if(a)a.setAttribute('aria-current','location')}})},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>io.observe(s))}}
{/* story: each part fades in when it comes on screen; without this script, or with animations off, everything simply shows */
const parts=[...document.querySelectorAll('.rv')];
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.classList.contains('a-still')){
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,n)=>{io.unobserve(e.target);e.target.style.setProperty('--d',n*.13+'s');e.target.classList.replace('wait','go')}),{threshold:.12});
parts.forEach(p=>{if(p.getBoundingClientRect().bottom>0){p.classList.add('wait');io.observe(p)}})}}
{/* sample numbers screen: count up once, together with its entrance (which never runs when animations are off) */
const f=document.querySelector('.dash-f');
if(f)f.addEventListener('animationstart',e=>{if(e.target!==f)return;
const ns=[...f.querySelectorAll('[data-n]')].map(el=>[el,+el.textContent]),t0=performance.now();
const tick=t=>{const p=Math.min(1,Math.max(0,(t-t0)/1300)),k=1-(1-p)**3;ns.forEach(([el,n])=>{el.textContent=Math.round(n*k)});if(p<1)requestAnimationFrame(tick)};
requestAnimationFrame(tick)})}
