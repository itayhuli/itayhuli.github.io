/* NEXUS – ניהול הסכמה לעוגיות. אין טעינת כלי מדידה/שיווק לפני הסכמה מפורשת. */
(function(){
  var KEY='nexus-consent-v1';
  function get(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
  function save(a,m){
    var c={necessary:true,analytics:!!a,marketing:!!m,date:new Date().toISOString()};
    try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}
    hide();document.dispatchEvent(new CustomEvent('nexus:consent',{detail:c}));
    /* כאן מחברים בעתיד כלי מדידה: if(c.analytics){ ...load analytics... } */
  }
  var el;
  function build(){
    el=document.createElement('div');el.className='ck';el.setAttribute('role','dialog');
    el.setAttribute('aria-labelledby','ck-t');el.setAttribute('aria-describedby','ck-d');
    el.innerHTML='<h3 id="ck-t">רגע לפני – עוגיות 🍪</h3>'+
      '<p id="ck-d">אנחנו משתמשים בעוגיות חיוניות כדי שהאתר יעבוד. עוגיות סטטיסטיקה ושיווק יופעלו רק אם תאשרו. אפשר לשנות בכל עת. <a href="cookies.html">מדיניות עוגיות</a> · <a href="privacy.html">מדיניות פרטיות</a></p>'+
      '<div class="prefs"><label>חיוניות (תמיד פעילות)<input type="checkbox" checked disabled></label>'+
      '<label for="ck-a">סטטיסטיקה ושיפור האתר<input id="ck-a" type="checkbox"></label>'+
      '<label for="ck-m">שיווק והתאמה אישית<input id="ck-m" type="checkbox"></label></div>'+
      '<div class="row"><button class="btn sm" data-a="all">אישור הכל</button>'+
      '<button class="btn sm ghost" data-a="none">רק חיוניות</button>'+
      '<button class="btn sm ghost" data-a="prefs">התאמה אישית</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click',function(e){
      var a=e.target.getAttribute('data-a');if(!a)return;
      if(a==='all')save(1,1);
      else if(a==='none')save(0,0);
      else if(a==='prefs'){
        if(el.classList.contains('open')){save(el.querySelector('#ck-a').checked,el.querySelector('#ck-m').checked)}
        else{el.classList.add('open');e.target.textContent='שמירת הבחירה'}
      }
    });
  }
  function show(){if(!el)build();var c=get();if(c){el.querySelector('#ck-a').checked=c.analytics;el.querySelector('#ck-m').checked=c.marketing}
    requestAnimationFrame(function(){el.classList.add('show')})}
  function hide(){if(el){el.classList.remove('show','open');var b=el.querySelector('[data-a=prefs]');if(b)b.textContent='התאמה אישית'}}
  window.nexusCookies={open:function(){show();if(el){el.classList.add('open');el.querySelector('[data-a=prefs]').textContent='שמירת הבחירה'}}};
  function init(){
    document.querySelectorAll('[data-cookie-settings]').forEach(function(b){b.addEventListener('click',window.nexusCookies.open)});
    if(!get())setTimeout(show,window.NEXUS_CK_DELAY||1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
