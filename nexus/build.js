/* NEXUS – "60 שניות": הילוך חוזר של בניית הדף, בזמן אמת על הדף עצמו */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css=`
  .b60-pill{position:fixed;left:20px;bottom:20px;z-index:250;display:flex;align-items:center;gap:12px;background:#fff;color:#6b0f1a;border:1px solid rgba(107,15,26,.18);border-radius:999px;padding:8px 18px 8px 8px;font:500 .92rem Heebo,sans-serif;cursor:pointer;box-shadow:0 20px 40px -18px rgba(74,10,18,.45);transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .4s}
  .b60-pill:hover{transform:translateY(-3px)}
  .b60-pill .ring{width:42px;height:42px;border-radius:50%;background:#6b0f1a;color:#fff;display:grid;place-items:center;font:900 .95rem 'Frank Ruhl Libre',serif;position:relative}
  .b60-pill .ring::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid #6b0f1a;opacity:0;animation:b60p 2.2s infinite}
  @keyframes b60p{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.5);opacity:0}}
  .b60-pill small{display:block;color:#6f5b5e;font-weight:400;font-size:.78rem;line-height:1.2}
  .b60-pill b{display:block;line-height:1.2}
  body.b60-on .b60-pill{opacity:0;pointer-events:none}
  body.b60-on .ck{display:none}
  .b60-bp{position:absolute;inset:0;z-index:45;background-color:#fbf7f7;background-image:linear-gradient(rgba(107,15,26,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(107,15,26,.07) 1px,transparent 1px);background-size:32px 32px;display:flex;align-items:flex-start;justify-content:center;clip-path:inset(0 0 0 0);transition:clip-path 1.1s cubic-bezier(.77,0,.18,1)}
  .b60-bp::before{content:"";position:absolute;inset:18px;border:1.5px dashed rgba(107,15,26,.35);border-radius:14px}
  .b60-bp .lb{position:sticky;top:42vh;margin-top:min(42vh,40%);direction:ltr;font:500 .95rem ui-monospace,Menlo,Consolas,monospace;color:#6b0f1a;background:#fff;border:1px solid rgba(107,15,26,.25);padding:10px 18px;border-radius:10px;box-shadow:0 10px 30px -12px rgba(74,10,18,.3)}
  .b60-bp .sk{position:absolute;inset:auto 12% 22% 12%;display:grid;gap:12px}
  .b60-bp .sk i{height:12px;border-radius:6px;background:rgba(107,15,26,.1)}
  .b60-bp .sk i:nth-child(2){width:70%}.b60-bp .sk i:nth-child(3){width:45%}
  .b60-bp.go{clip-path:inset(0 0 0 100%)}
  .b60-bp.go::after{content:"";position:absolute;top:0;bottom:0;left:0;width:3px;background:#6b0f1a;box-shadow:0 0 24px 6px rgba(107,15,26,.5)}
  .b60-panel{position:fixed;left:50%;bottom:20px;transform:translate(-50%,160%);z-index:520;width:min(560px,94vw);background:#4a0a12;color:#fff;border-radius:20px;padding:18px 20px 16px;box-shadow:0 40px 80px -20px rgba(0,0,0,.55);transition:transform .7s cubic-bezier(.22,1,.36,1);font-family:Heebo,sans-serif}
  body.b60-on .b60-panel{transform:translate(-50%,0)}
  .b60-top{display:flex;align-items:center;justify-content:space-between;gap:14px}
  .b60-time{font:900 2.6rem/1 'Frank Ruhl Libre',serif;direction:ltr;letter-spacing:.02em}
  .b60-time span{opacity:.45;font-size:.5em}
  .b60-step{flex:1;font-size:.95rem;opacity:.92}
  .b60-step b{display:block;font-size:.72rem;letter-spacing:.18em;opacity:.6;font-weight:500}
  .b60-btns{display:flex;gap:6px}
  .b60-btns button{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:99px;padding:6px 12px;font:inherit;font-size:.8rem;cursor:pointer}
  .b60-btns button[aria-pressed=true]{background:#fff;color:#6b0f1a}
  .b60-bar{height:4px;background:rgba(255,255,255,.15);border-radius:4px;margin:14px 0 10px;overflow:hidden}
  .b60-bar i{display:block;height:100%;background:#fff;width:0;border-radius:4px}
  .b60-log{direction:ltr;text-align:left;font:.78rem/1.6 ui-monospace,Menlo,Consolas,monospace;height:3.2em;overflow:hidden;opacity:.8}
  .b60-log div{animation:b60l .4s ease}
  @keyframes b60l{from{opacity:0;transform:translateY(6px)}}
  .b60-done{position:fixed;inset:0;z-index:530;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .5s}
  .b60-done.on{opacity:1;pointer-events:auto}
  .b60-done .box{background:#6b0f1a;color:#fff;text-align:center;border-radius:28px;padding:44px 50px;box-shadow:0 60px 120px -30px rgba(0,0,0,.6);transform:scale(.85);transition:transform .7s cubic-bezier(.22,1,.36,1);max-width:92vw}
  .b60-done.on .box{transform:none}
  .b60-done .big{font:900 clamp(4rem,12vw,7rem)/1 'Frank Ruhl Libre',serif;direction:ltr}
  .b60-done p{font:700 1.5rem 'Frank Ruhl Libre',serif;margin:10px 0 22px}
  .b60-done button{background:#fff;color:#6b0f1a;border:0;border-radius:99px;padding:12px 24px;font:500 1rem Heebo,sans-serif;cursor:pointer;margin:0 4px}
  .b60-done button.o{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5)}
  .b60-conf{position:fixed;top:-20px;width:10px;height:16px;z-index:529;pointer-events:none;animation:b60f linear forwards}
  @keyframes b60f{to{transform:translateY(110vh) rotate(720deg)}}
  @media(max-width:560px){.b60-pill{left:10px;bottom:10px}.b60-time{font-size:2rem}.b60-btns button{padding:5px 9px}}
  `;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var STEPS=[
    {t:1, sel:null, name:'פלטת צבעים', log:'✓ palette  #6B0F1A burgundy / #FFFFFF white'},
    {t:4, sel:'.hero', name:'פתיח + כותרת ראשית', log:'✓ hero  intro · headline · photo cards'},
    {t:10,sel:'.marquee', name:'פס מסרים נע', log:'✓ marquee  infinite loop'},
    {t:14,sel:'#story', name:'הסיפור של משה', log:'✓ story  07:12 → 07:04 · scroll-driven'},
    {t:22,sel:'.statement', name:'המשפט המרכזי', log:'✓ statement  word-by-word reveal'},
    {t:27,sel:'#collection', name:'קולקציית החולצות', log:'✓ collection  6 shirts · horizontal scroll'},
    {t:34,sel:'#people', name:'אנשים אמיתיים, רגעים אמיתיים', log:'✓ people  mosaic · color on hover'},
    {t:40,sel:'#system', name:'המערכת: 12 פריטים', log:'✓ system  counter 0 → 140'},
    {t:45,sel:'.promise', name:'ההתחייבויות', log:'✓ promise  30-day returns'},
    {t:48,sel:'#faq', name:'שאלות נפוצות', log:'✓ faq  accordion'},
    {t:52,sel:'#join', name:'הרשמה + הסכמה לדיוור', log:'✓ form  opt-in consent (spam law)'},
    {t:56,sel:'footer', name:'פרטיות · עוגיות · נגישות', log:'✓ legal  privacy · cookies · terms · a11y'},
    {t:60,sel:null, name:'הדף באוויר', log:'✓ DONE  01:00'}
  ];

  var pill=document.createElement('button');pill.type='button';pill.className='b60-pill';
  pill.innerHTML='<span class="ring">60</span><span><b>הדף הזה נבנה ב־60 שניות</b><small>לחצו וצפו בבנייה ←</small></span>';
  var panel=document.createElement('div');panel.className='b60-panel';panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');
  panel.innerHTML='<div class="b60-top"><div class="b60-time" id="b60t">00:00<span> / 01:00</span></div><div class="b60-step"><b>BUILDING</b><span id="b60s">מתחילים…</span></div>'+
    '<div class="b60-btns"><button type="button" data-sp="1" aria-pressed="true">×1</button><button type="button" data-sp="4" aria-pressed="false">×4</button><button type="button" data-x>✕</button></div></div>'+
    '<div class="b60-bar"><i id="b60b"></i></div><div class="b60-log" id="b60l"></div>';
  var done=document.createElement('div');done.className='b60-done';
  done.innerHTML='<div class="box"><div class="big">01:00</div><p>דף נחיתה מלא. 60 שניות.</p><button type="button" data-again>לצפות שוב</button><button type="button" class="o" data-close>לגלוש בדף</button></div>';

  var running=false,el=0,last=0,speed=1,idx=0,raf,bps=[];
  function fmt(s){s=Math.min(60,Math.floor(s));return '00:'+(s<10?'0':'')+s}
  function log(t){var l=document.getElementById('b60l'),d=document.createElement('div');d.textContent=t;l.appendChild(d);while(l.children.length>2)l.removeChild(l.firstChild)}
  function cover(){
    bps.forEach(function(b){b.remove()});bps=[];
    STEPS.forEach(function(s){if(!s.sel)return;var sec=document.querySelector(s.sel);if(!sec)return;
      if(getComputedStyle(sec).position==='static')sec.style.position='relative';
      var b=document.createElement('div');b.className='b60-bp';b.setAttribute('aria-hidden','true');
      b.innerHTML='<span class="lb">&lt;/&gt; building: '+s.log.split('  ')[0].replace('✓ ','')+'</span><div class="sk"><i></i><i></i><i></i></div>';
      sec.appendChild(b);s.bp=b;bps.push(b)});
  }
  function go(s){
    document.getElementById('b60s').textContent=s.name;
    if(!s.sel){log(s.log);return}
    var sec=document.querySelector(s.sel);
    if(sec){var top=sec.getBoundingClientRect().top+scrollY-(s.sel==='footer'?innerHeight*.4:70);
      scrollTo({top:Math.max(0,top),behavior:reduce?'auto':'smooth'})}
    setTimeout(function(){if(s.bp)s.bp.classList.add('go');log(s.log)},Math.max(150,700/speed));
    setTimeout(function(){if(s.bp){s.bp.remove()}},Math.max(400,2100/speed));
  }
  function tick(now){
    var dt=(now-last)/1000;last=now;el+=dt*speed;
    document.getElementById('b60t').firstChild.nodeValue=fmt(el);
    document.getElementById('b60b').style.width=Math.min(100,el/60*100)+'%';
    while(idx<STEPS.length&&el>=STEPS[idx].t){go(STEPS[idx]);idx++}
    if(el>=60.6){finish();return}
    raf=requestAnimationFrame(tick);
  }
  function start(){
    if(running)return;running=true;el=0;idx=0;
    document.body.classList.add('b60-on');document.getElementById('b60l').innerHTML='';
    cover();scrollTo({top:0,behavior:'auto'});log('$ nexus build --brand "NEXUS" --colors burgundy,white');
    last=performance.now();raf=requestAnimationFrame(tick);
  }
  function stop(){running=false;cancelAnimationFrame(raf);bps.forEach(function(b){b.remove()});bps=[];document.body.classList.remove('b60-on')}
  function finish(){stop();done.classList.add('on');confetti();done.querySelector('[data-close]').focus()}
  function confetti(){if(reduce)return;var c=['#6b0f1a','#fff','#f6c9d0','#a83246'];
    for(var i=0;i<70;i++){var p=document.createElement('i');p.className='b60-conf';p.style.left=Math.random()*100+'vw';p.style.background=c[i%4];
      p.style.animationDuration=(1.8+Math.random()*1.8)+'s';p.style.animationDelay=Math.random()*.5+'s';p.style.borderRadius=i%3?'2px':'50%';
      document.body.appendChild(p);setTimeout(function(p){p.remove()}.bind(null,p),4200)}}

  pill.addEventListener('click',start);
  panel.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-x')){stop();return}
    speed=+b.dataset.sp;panel.querySelectorAll('[data-sp]').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});
  done.addEventListener('click',function(e){
    if(e.target.hasAttribute('data-again')){done.classList.remove('on');start()}
    else if(e.target.hasAttribute('data-close')||e.target===done){done.classList.remove('on');scrollTo({top:0,behavior:'smooth'})}});
  addEventListener('keydown',function(e){if(e.key==='Escape'){if(running)stop();done.classList.remove('on')}});

  function mount(){document.body.appendChild(pill);document.body.appendChild(panel);document.body.appendChild(done);
    if(location.hash==='#build60')setTimeout(start,600)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  window.nexusBuild60=start;
})();
