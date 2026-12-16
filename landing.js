/* landing page: promo video button and the free-check form (opens WhatsApp) */
{const v=document.querySelector('.player video'),b=document.querySelector('.player button');b.addEventListener('click',()=>{v.controls=true;v.play();b.remove()})}
{/* open WhatsApp with a ready message; nothing is stored on the site */
const openWA=(t,msg)=>{const a=document.createElement('a');a.href='https://wa.me/972522010678?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';
msg.textContent='';msg.classList.add('ok');msg.append('פותחים את וואטסאפ. לא נפתח? ',Object.assign(a.cloneNode(),{textContent:'לחצו כאן'}));a.click()};
const OK='\n\n✓ אישרתי את מדיניות הפרטיות ואת תנאי השימוש';
const bad=(el,on)=>{if(on)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')};
const needOk=(ok,msg)=>{bad(ok,!ok.checked);if(!ok.checked){msg.classList.remove('ok');msg.textContent='כדי לשלוח, סמנו שקראתם את מדיניות הפרטיות ואת תנאי השימוש.';ok.focus();return true}return false};

const f=document.getElementById('lead'),m=document.getElementById('lead-msg'),fine=m.textContent;
f.addEventListener('submit',e=>{e.preventDefault();const v=i=>document.getElementById(i).value.trim();
const n=document.getElementById('f-name'),p=document.getElementById('f-phone');
bad(n,v('f-name').length<2);bad(p,v('f-phone').replace(/\D/g,'').length<9);
if(v('f-name').length<2||v('f-phone').replace(/\D/g,'').length<9){m.classList.remove('ok');m.textContent='כתבו שם וטלפון כדי שאוכל לחזור אליכם.';(v('f-name').length<2?n:p).focus();return}
if(needOk(document.getElementById('f-ok'),m))return;
openWA('היי איתי, הגעתי מהאתר ואשמח לבדיקה חינם.\nשם: '+v('f-name')+'\nטלפון: '+v('f-phone')+(v('f-url')?'\nהדף: '+v('f-url'):'')+OK,m)});

document.querySelectorAll('.wform').forEach(w=>{const err=w.querySelector('.ferr'),el=k=>w.elements[k],val=k=>el(k).value.trim();
w.addEventListener('submit',e=>{e.preventDefault();err.textContent='';
const miss=['name','biz'].filter(k=>val(k).length<2);['name','biz'].forEach(k=>bad(el(k),miss.includes(k)));
if(miss.length){err.classList.remove('ok');err.textContent='כתבו את השם שלכם ומה העסק עושה, כדי שאדע עם מי אני מדבר.';el(miss[0]).focus();return}
if(needOk(el('consent'),err))return;
openWA(w.dataset.intro+'\nשם: '+val('name')+'\nהעסק: '+val('biz')+(val('url')?'\nקישור: '+val('url'):'')+OK,err)});
w.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid'))bad(e.target,false)})});
}
