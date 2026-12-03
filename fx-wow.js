/* Cinematic layer: opening scene, live ocean-light background (WebGL), giant
   moving text bands, circle reveal of the contact section, hero depth on scroll
   and a light ring that follows the mouse. Everything here is decoration
   (aria-hidden), skipped under reduced motion, and paused when the
   accessibility menu's "stop animations" is on. */
{
const d = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const still = () => d.classList.contains('a-still');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- opening scene ---------- */
if (d.classList.contains('intro')) {
  const c = document.createElement('div');
  c.className = 'curtain';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<div class="c-in"><svg viewBox="0 0 120 120"><circle class="c-ring" cx="60" cy="60" r="52"/><text x="60" y="80" text-anchor="middle">א</text></svg><p class="c-name">איתי חולי <span>דפי נחיתה</span></p></div>';
  document.body.appendChild(c);
  d.classList.remove('intro');
  try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  setTimeout(() => c.classList.add('lift'), 950);
  setTimeout(() => c.remove(), 1900);
}

if (!reduce) {
  d.classList.add('wow');

  /* ---------- live ocean-light background in the hero (WebGL) ---------- */
  const hero = document.querySelector('.hero');
  const sky = document.createElement('canvas');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  const gl = sky.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (hero && gl) {
    hero.prepend(sky);
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = [
      'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
      'return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
      'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}',
      'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(uv-.5)*vec2(r.x/r.y,1.);',
      'vec2 q=vec2(fb(p*1.3+vec2(t*.035,-t*.02)),fb(p*1.3+vec2(-t*.025,t*.03)+5.2));',
      'float v=fb(p*1.6+q*1.9+m*.35+vec2(0.,t*.015));',
      'vec3 base=vec3(.024,.039,.078),navy=vec3(.043,.122,.267),blue=vec3(.075,.188,.416),acc=vec3(.435,.592,.890);',
      'vec3 c=mix(base,navy,smoothstep(.25,.75,v));c=mix(c,blue,smoothstep(.48,.88,v)*.9);',
      'c+=acc*pow(smoothstep(.58,.96,v),2.5)*.5;',
      'float side=mix(.42,1.15,smoothstep(.92,.12,uv.x));',
      'float fade=smoothstep(0.,.32,uv.y)*smoothstep(1.,.82,uv.y);',
      'c=mix(base,c*side,fade);gl_FragColor=vec4(c,1.);}'
    ].join('');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uM = gl.getUniformLocation(prog, 'm');
      const scale = fine ? 0.55 : 0.4;
      const size = () => {
        sky.width = Math.max(2, Math.round(hero.clientWidth * scale));
        sky.height = Math.max(2, Math.round(hero.clientHeight * scale));
        gl.viewport(0, 0, sky.width, sky.height);
      };
      size();
      const skyRO = new ResizeObserver(size);
      skyRO.observe(hero);
      let tx = 0, ty = 0, mx = 0, my = 0, visible = true, last = 0, t = 8;
      window.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = .5 - e.clientY / innerHeight; }, { passive: true });
      const skyObs = new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }));
      skyObs.observe(hero);
      const draw = now => {
        requestAnimationFrame(draw);
        if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(0.05, (now - (last || now)) / 1000);
        last = now;
        if (!still()) t += dt;
        mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
        gl.uniform2f(uR, sky.width, sky.height);
        gl.uniform1f(uT, t);
        gl.uniform2f(uM, mx, my);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      requestAnimationFrame(draw);
      d.classList.add('has-sky');
    }
  }

  /* ---------- giant moving text bands ---------- */
  const words = ['דפי נחיתה חדשים', 'שדרוג דפים קיימים', 'מסר אחד ברור', 'פחות גולשים שיוצאים'];
  const star = '<i class="mq-star"><svg viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg></i>';
  const run = words.map((w, i) => '<span class="' + (i % 2 ? 'o' : '') + '">' + w + '</span>' + star).join('');
  const bands = [];
  const makeBand = (before, cls) => {
    if (!before) return;
    const b = document.createElement('div');
    b.className = 'marquee ' + cls;
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<div class="mq-track">' + run + run + run + '</div>';
    before.parentNode.insertBefore(b, before);
    bands.push({ el: b.firstChild, x: 0, dir: cls === 'tilt-band' ? -1 : 1 });
  };
  makeBand(document.getElementById('story'), 'plain-band');
  makeBand(document.getElementById('contact'), 'tilt-band');
  let lastY = window.scrollY, vel = 0, lastT = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    vel += (dy * 18 - vel) * 0.12;
    if (still()) return;
    bands.forEach(b => {
      const w = b.el.scrollWidth / 3;
      if (!w) return;
      const dirBoost = vel < 0 ? -1 : 1;
      b.x += (40 + Math.abs(vel)) * dt * b.dir * dirBoost;
      if (b.x > w) b.x -= w;
      if (b.x < 0) b.x += w;
      b.el.style.transform = 'translate3d(' + (b.x - w).toFixed(1) + 'px,0,0)';
    });
  };
  requestAnimationFrame(loop);

  /* ---------- hero depth + circle reveal of the contact section ---------- */
  const copy = document.querySelector('.hero-copy');
  const vid = document.querySelector('.vid');
  const contact = document.getElementById('contact');
  let tick = false;
  const onScroll = () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      tick = false;
      if (still()) return;
      const y = window.scrollY;
      if (hero && y < hero.offsetHeight * 1.2) {
        if (copy) copy.style.setProperty('--hy', (y * 0.12).toFixed(1) + 'px');
        if (vid) vid.style.setProperty('--vy', (y * -0.08).toFixed(1) + 'px');
        hero.style.setProperty('--dim', clamp(y / hero.offsetHeight, 0, 1).toFixed(3));
      }
      if (contact) {
        const r = contact.getBoundingClientRect();
        const p = clamp((innerHeight - r.top) / (innerHeight * 0.75), 0, 1);
        contact.style.setProperty('--reveal', (0.06 + p * 0.94).toFixed(3));
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- scroll cue ---------- */
  if (hero && fine) {
    const cue = document.createElement('div');
    cue.className = 'cue';
    cue.setAttribute('aria-hidden', 'true');
    cue.innerHTML = '<span>גללו</span><i></i>';
    hero.appendChild(cue);
    window.addEventListener('scroll', () => cue.classList.toggle('gone', window.scrollY > 60), { passive: true });
  }

  /* ---------- light ring that follows the mouse ---------- */
  if (fine) {
    const ring = document.createElement('div');
    ring.className = 'cur';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span></span>';
    document.body.appendChild(ring);
    const label = ring.firstChild;
    let x = -100, y = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; ring.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => ring.classList.remove('on'));
    document.addEventListener('pointerover', e => {
      const t = e.target;
      const onVideo = t.closest && t.closest('.player') && !t.closest('button');
      const onAction = t.closest && t.closest('a, button, label, summary, input, textarea');
      ring.classList.toggle('big', !!(onVideo || onAction));
      ring.classList.toggle('lab', !!onVideo);
      label.textContent = onVideo ? 'צפו' : '';
    });
    const follow = () => {
      requestAnimationFrame(follow);
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
    };
    requestAnimationFrame(follow);
  }
}
}
