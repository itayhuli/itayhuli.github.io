/* landing page: promo video button and the free-check form (opens WhatsApp) */
{const v=document.querySelector('.player video'),b=document.querySelector('.player button');b.addEventListener('click',()=>{v.controls=true;v.play();b.remove()})}
{const f=document.getElementById('lead'),m=document.getElementById('lead-msg');
f.addEventListener('submit',e=>{e.preventDefault();const v=i=>document.getElementById(i).value.trim();
if(v('f-name').length<2||v('f-phone').replace(/\D/g,'').length<9){m.textContent='כתבו שם וטלפון כדי שאוכל לחזור אליכם.';return}
const t='היי איתי, הגעתי מהאתר ואשמח לבדיקה חינם.\nשם: '+v('f-name')+'\nטלפון: '+v('f-phone')+(v('f-url')?'\nהדף: '+v('f-url'):'');
const a=document.createElement('a');a.href='https://wa.me/972522010678?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';
m.textContent='';m.append('פותחים את וואטסאפ. לא נפתח? ',Object.assign(a.cloneNode(),{textContent:'לחצו כאן'}));a.click()})}
