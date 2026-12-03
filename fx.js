/* Motion layer: every effect tells the page's story (visitors who leave, and
   become inquiries). All of it is skipped under "reduce motion", and stops when
   the accessibility menu's "stop animations" is on. Pointer effects run only
   with a mouse or trackpad. */
{
const d = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const still = () => d.classList.contains('a-still');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

if (!reduce) {
  d.classList.add('fx');

  /* ---------- 1. the headline assembles from points of light ("visitors") ---------- */
  const h1 = document.getElementById('hero-title');
  const assemble = () => {
    if (!h1 || still()) { d.classList.add('fx-h1-done'); return; }
    const box = h1.getBoundingClientRect();
    if (box.width < 10) { d.classList.add('fx-h1-done'); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cv = document.createElement('canvas');
    cv.className = 'fx-h1';
    cv.setAttribute('aria-hidden', 'true');
    const W = Math.ceil(box.width), H = Math.ceil(box.height);
    const pad = 40;
    cv.width = (W + pad * 2) * dpr;
    cv.height = (H + pad * 2) * dpr;
    cv.style.cssText = 'width:' + (W + pad * 2) + 'px;height:' + (H + pad * 2) + 'px;inset-inline-start:' + (-pad) + 'px;top:' + (-pad) + 'px';
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    /* draw the real lines off screen, then sample their pixels as targets */
    const off = document.createElement('canvas');
    off.width = W + pad * 2; off.height = H + pad * 2;
    const o = off.getContext('2d');
    o.direction = 'rtl';
    o.textAlign = 'right';
    o.textBaseline = 'alphabetic';
    const spans = [...h1.querySelectorAll('span')];
    spans.forEach(sp => {
      const cs = getComputedStyle(sp);
      o.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      o.fillStyle = cs.color;
      /* draw each word exactly where the browser laid it out, so wrapped lines match */
      const node = sp.firstChild;
      if (!node || node.nodeType !== 3) return;
      const text = node.textContent;
      const re = /\S+/g;
      let mt;
      while ((mt = re.exec(text))) {
        const range = document.createRange();
        range.setStart(node, mt.index);
        range.setEnd(node, mt.index + mt[0].length);
        const rr = range.getBoundingClientRect();
        const m = o.measureText(mt[0]);
        const base = rr.top - box.top + pad + (rr.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        o.fillText(mt[0], rr.right - box.left + pad, base);
      }
    });
    const img = o.getImageData(0, 0, off.width, off.height).data;
    const step = W < 500 ? 4 : 5;
    const pts = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const i = (y * off.width + x) * 4;
        if (img[i + 3] > 140) pts.push({ x, y, c: 'rgb(' + img[i] + ',' + img[i + 1] + ',' + img[i + 2] + ')' });
      }
    }
    if (!pts.length) { d.classList.add('fx-h1-done'); return; }
    let s = 9301;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    /* visitors arrive from the right (where an RTL reader starts), in a loose stream */
    const parts = pts.map(p => ({
      tx: p.x, ty: p.y, c: p.c,
      x: off.width + 40 + rnd() * W * 0.6,
      y: p.y + (rnd() - 0.5) * H * 1.4,
      delay: rnd() * 520 + (off.width - p.x) / off.width * 380,
      size: step * 0.42 + rnd() * 0.6
    }));
    h1.appendChild(cv);
    const dur = 1100;
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 4);
    const frame = now => {
      ctx.clearRect(0, 0, off.width, off.height);
      let done = true;
      for (const p of parts) {
        const t = clamp((now - t0 - p.delay) / dur, 0, 1);
        if (t < 1) done = false;
        const e = ease(t);
        const x = p.x + (p.tx - p.x) * e;
        const y = p.y + (p.ty - p.y) * e + Math.sin((1 - e) * 6 + p.tx * 0.05) * 6 * (1 - e);
        ctx.globalAlpha = 0.25 + 0.75 * e;
        ctx.fillStyle = t < 1 ? '#8fb3ff' : p.c;
        ctx.beginPath();
        ctx.arc(x, y, p.size * (1.6 - 0.6 * e), 0, 6.283);
        ctx.fill();
      }
      if (!done && !still()) requestAnimationFrame(frame);
      else {
        d.classList.add('fx-h1-done');
        cv.classList.add('out');
        setTimeout(() => cv.remove(), 700);
      }
    };
    requestAnimationFrame(frame);
  };
  const introDelay = d.classList.contains('intro') ? 1000 : 0; /* wait for the opening scene */
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => requestAnimationFrame(assemble), introDelay));
  setTimeout(() => d.classList.add('fx-h1-done'), 3200 + introDelay); /* never leave the headline hidden */

  /* ---------- 2. headings rise word by word ---------- */
  document.querySelectorAll('.h2').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) + '</span></span>').join(' ');
  });

  /* ---------- 3. scroll-driven story: leaving visitors become inquiries ---------- */
  const flow = document.querySelector('.flow');
  const leavers = flow ? [...flow.querySelectorAll('.dot.lv')] : [];
  const flowNote = document.createElement('span');
  if (flow) {
    flowNote.className = 'flow-note';
    flowNote.setAttribute('aria-hidden', 'true');
    flowNote.innerHTML = '<b class="a">בלי דף נחיתה</b><b class="b">עם דף נחיתה</b>';
    flow.appendChild(flowNote);
  }
  let saved = 0;
  const qs = document.querySelector('.qs');
  const qItems = qs ? [...qs.querySelectorAll('.q')] : [];
  const mrows = [...document.querySelectorAll('.mrow')];
  const progress = el => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return clamp((vh - r.top) / (vh + r.height), 0, 1);
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (still()) return;
      if (flow) {
        const p = clamp((progress(flow) - 0.25) / 0.45, 0, 1);
        flow.style.setProperty('--save', p.toFixed(3));
        const want = Math.round(p * leavers.length * 0.85);
        if (want !== saved) {
          leavers.forEach((dot, i) => dot.classList.toggle('saved', i < want));
          saved = want;
        }
        flow.classList.toggle('converted', p > 0.5);
      }
      if (qs) {
        const r = qs.getBoundingClientRect();
        const line = clamp((window.innerHeight * 0.62 - r.top) / r.height, 0, 1);
        qs.style.setProperty('--draw', line.toFixed(3));
        qItems.forEach(q => {
          const qr = q.getBoundingClientRect();
          q.classList.toggle('lit', qr.top < window.innerHeight * 0.62);
        });
      }
      mrows.forEach((row, i) => {
        const p = progress(row);
        row.style.setProperty('--slide', ((1 - clamp((p - 0.05) / 0.35, 0, 1)) * (i % 2 ? -1 : 1)).toFixed(3));
      });
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- 4. the landing-page drawing explains itself ---------- */
  const mock = document.querySelector('.mock');
  if (mock && 'IntersectionObserver' in window) {
    let pin = 0, timer = null, hovering = false;
    const al = document.querySelectorAll('.al li');
    al.forEach(li => {
      li.addEventListener('mouseenter', () => { hovering = true; });
      li.addEventListener('mouseleave', () => { hovering = false; });
    });
    const cycle = () => {
      if (hovering || still()) return;
      pin = pin % 6 + 1;
      mock.dataset.on = String(pin);
      al.forEach(li => li.classList.toggle('on', li.dataset.pin === String(pin)));
    };
    const mockObs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !timer) timer = setInterval(cycle, 1600);
      if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; al.forEach(li => li.classList.remove('on')); }
    }), { threshold: 0.4 });
    mockObs.observe(mock);
  }

  /* ---------- 5. pointer effects (mouse and trackpad only) ---------- */
  if (fine) {
    const spot = document.createElement('div');
    spot.className = 'fx-spot';
    spot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(spot);
    let mx = -999, my = -999, raf = 0;
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (still()) return;
        d.style.setProperty('--mx', mx + 'px');
        d.style.setProperty('--my', my + 'px');
      });
    }, { passive: true });

    /* magnetic buttons */
    document.querySelectorAll('.btn, .sound').forEach(b => {
      b.classList.add('mag');
      b.addEventListener('pointermove', e => {
        if (still()) return;
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.setProperty('--tx', (x * 10).toFixed(1) + 'px');
        b.style.setProperty('--ty', (y * 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });

    /* 3D tilt with a glass glare */
    document.querySelectorAll('.player, .mock, .path, .cform').forEach(el => {
      el.classList.add('tilt');
      const max = el.classList.contains('cform') ? 3 : 7;
      el.addEventListener('pointermove', e => {
        if (still()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.classList.remove('tilting');
      });
    });
  }
}
}
