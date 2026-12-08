/* Motion layer: word-by-word section titles, kinetic type moved by the scroll,
   cards that tilt toward the pointer, a soft gold light following the cursor
   and gold rings drifting in the cream sections. All decoration: skipped under
   reduced motion, and frozen by "stop animations" in the accessibility menu. */
{
const d = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const still = () => d.classList.contains('a-still');

/* ---------- titles: wrap each word (plain-text titles only) ---------- */
if (!reduce) {
  document.querySelectorAll('.h2[data-r], .final h2[data-r]').forEach(h => {
    if (h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span');
      o.className = 'w';
      o.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.textContent = w;
      inner.style.setProperty('--i', i);
      o.appendChild(inner);
      h.appendChild(o);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
    const g = document.createElement('span');
    g.className = 'glint';
    g.setAttribute('aria-hidden', 'true');
    h.style.setProperty('--n', words.length);
    h.appendChild(g);
    h.classList.add('split');
  });
  /* highlights live in paragraphs revealed by main.js; ones outside a [data-r] reveal on their own */
  const marks = [...document.querySelectorAll('mark.hl')].filter(m => !m.closest('[data-r]'));
  if (marks.length && 'IntersectionObserver' in window) {
    const mo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.parentElement.classList.add('in'); mo.unobserve(e.target); } }), { threshold: .6 });
    marks.forEach(m => mo.observe(m));
  }
}

if (!reduce) {
  /* ---------- kinetic type + drifting rings, one scroll loop ---------- */
  const kin = document.querySelector('.kinetic');
  const rings = [];
  document.querySelectorAll('.band.cream').forEach((band, b) => {
    const layer = document.createElement('div');
    layer.className = 'orns';
    layer.setAttribute('aria-hidden', 'true');
    [[-6, 12, 260, .25], [78, 62, 180, -.18]].forEach(([x, y, size, speed], k) => {
      const r = document.createElement('i');
      const side = (b + k) % 2 ? 'left' : 'right';
      r.style.cssText = side + ':' + x + '%;top:' + y + '%;width:' + size + 'px;height:' + size + 'px';
      layer.appendChild(r);
      rings.push({ el: r, band, speed });
    });
    band.prepend(layer);
  });
  let ticking = false;
  const update = () => {
    ticking = false;
    if (still()) return;
    const vh = innerHeight;
    if (kin) {
      const r = kin.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) kin.style.setProperty('--k', ((vh - r.top) * 0.35).toFixed(1));
    }
    rings.forEach(o => {
      const r = o.band.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const t = (r.top + r.height / 2 - vh / 2);
      o.el.style.transform = 'translateY(' + (t * o.speed).toFixed(1) + 'px) rotate(' + (t * o.speed * .2).toFixed(1) + 'deg)';
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  /* ---------- pointer-only touches ---------- */
  if (fine) {
    document.querySelectorAll('.losses li, .path').forEach(card => {
      card.classList.add('tilt');
      card.addEventListener('pointermove', e => {
        if (still()) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--mx', (x * 100) + '%');
        card.style.setProperty('--my', (y * 100) + '%');
        card.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 6).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 7).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.transform = ''; });
    });
    const glow = document.createElement('div');
    glow.className = 'glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    let gx = 0, gy = 0, tx = 0, ty = 0, run = false;
    const follow = () => {
      gx += (tx - gx) * .14; gy += (ty - gy) * .14;
      glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
      if (Math.abs(tx - gx) + Math.abs(ty - gy) > .5) requestAnimationFrame(follow); else run = false;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      glow.classList.toggle('on', !still());
      if (!run) { run = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
  }
}
}
