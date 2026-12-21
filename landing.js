/* landing page: promo video button, the request forms (open WhatsApp) and the offer countdown */
{/* click-to-play videos; only one plays at a time */
const all=[...document.querySelectorAll('.player video')];
document.querySelectorAll('.player').forEach(pl=>{const v=pl.querySelector('video'),b=pl.querySelector('button');
v.addEventListener('play',()=>all.forEach(o=>{if(o!==v)o.pause()}));
b.addEventListener('click',()=>{v.controls=true;v.play();b.remove();v.focus()})})}
{/* open WhatsApp with a ready message; nothing is stored on the site */
const openWA=(t,msg)=>{const a=document.createElement('a');a.href='https://wa.me/972522010678?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';
msg.textContent='';msg.classList.add('ok');msg.append('פותחים את וואטסאפ. לא נפתח? ',Object.assign(a.cloneNode(),{textContent:'לחצו כאן'}));a.click()};
const OK='\n\n✓ אישרתי את מדיניות הפרטיות ואת תנאי השימוש';
const bad=(el,on)=>{if(on)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')};
const needOk=(ok,msg)=>{bad(ok,!ok.checked);if(!ok.checked){msg.classList.remove('ok');msg.textContent='כדי לשלוח, סמנו שקראתם את מדיניות הפרטיות ואת תנאי השימוש.';ok.focus();return true}return false};

document.querySelectorAll('.wform').forEach(w=>{const err=w.querySelector('.ferr'),el=k=>w.elements[k],val=k=>el(k).value.trim();
w.addEventListener('submit',e=>{e.preventDefault();err.textContent='';
const miss=['name','biz'].filter(k=>val(k).length<2);['name','biz'].forEach(k=>bad(el(k),miss.includes(k)));
if(miss.length){err.classList.remove('ok');err.textContent='כתבו את השם שלכם ומה העסק עושה, כדי שאדע עם מי אני מדבר.';el(miss[0]).focus();return}
if(needOk(el('consent'),err))return;
openWA(w.dataset.intro+'\nשם: '+val('name')+'\nהעסק: '+val('biz')+(val('url')?'\nקישור: '+val('url'):'')+OK,err)});
w.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid'))bad(e.target,false)})});
}
{/* countdown to a fixed end date; when it passes, the whole offer is removed from the page */
const box=document.getElementById('free');
if(box){const end=Date.parse(box.dataset.end),q=k=>box.querySelector('[data-t="'+k+'"]'),pad=n=>String(n).padStart(2,'0');
const tick=()=>{let r=Math.floor((end-Date.now())/1000);if(r<=0){box.remove();clearInterval(id);return}
q('d').textContent=Math.floor(r/86400);q('h').textContent=pad(Math.floor(r%86400/3600));q('m').textContent=pad(Math.floor(r%3600/60));q('s').textContent=pad(r%60)};
const id=setInterval(tick,1000);tick()}}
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
{/* gentle fade-in of sections while scrolling */
const els=document.querySelectorAll('.sec>.in, .promo-card, .story-card');
if('IntersectionObserver' in window){els.forEach(e=>e.classList.add('rv'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
els.forEach(e=>io.observe(e))}}
{/* "what you get" glass cards rise in when reached */
const g=document.querySelector('.incl');
if(g){if('IntersectionObserver' in window){g.classList.add('armed');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){g.classList.add('go');io.disconnect()}}),{threshold:.2});io.observe(g)}else g.classList.add('go')}}
{/* reveal blocks marked .fx as they scroll into view */
const fx=document.querySelectorAll('.fx');
if(fx.length&&'IntersectionObserver' in window){document.documentElement.classList.add('fx-on');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
fx.forEach(e=>io.observe(e))}}
{/* FAQ chat: tap a question, see "typing", then the answer */
const chat=document.querySelector('.chat');
if(chat){chat.classList.add('js');const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
chat.querySelectorAll('.cq').forEach(b=>b.addEventListener('click',()=>{const li=b.parentElement,open=!li.classList.contains('open');
li.classList.toggle('open',open);b.setAttribute('aria-expanded',String(open));clearTimeout(li._t);
if(open&&!rm){li.classList.add('typingnow');li._t=setTimeout(()=>li.classList.remove('typingnow'),650)}else li.classList.remove('typingnow')}))}}
