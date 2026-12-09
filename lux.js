/* Luxury layer: drifting gold dust in the opening, and the three reels player
   (one plays at a time, with sound, after a tap). The dust is decoration only,
   skipped under reduced motion and paused by "stop animations". */
{
const d = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = () => d.classList.contains('a-still');


/* ---------- opening scene: a gold ring draws, the name rises, the doors open ---------- */
if (d.classList.contains('intro')) {
  const op = document.createElement('div');
  op.className = 'opening';
  let sparks = '';
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * 6.283, r = 140 + (i % 3) * 70;
    sparks += '<i class="op-spark" style="--sx:' + Math.round(Math.cos(a) * r) + 'px;--sy:' + Math.round(Math.sin(a) * r) + 'px;animation-delay:' + (i % 4) * 0.04 + 's"></i>';
  }
  op.innerHTML = '<div aria-hidden="true"><div class="op-door l"></div><div class="op-door r"></div>' + sparks + '</div>' +
    '<div class="op-c" aria-hidden="true"><svg viewBox="0 0 128 128"><defs><linearGradient id="opg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0dca4"/><stop offset=".45" stop-color="#c29a42"/><stop offset="1" stop-color="#e6cd8a"/></linearGradient>' +
    '<linearGradient id="opg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a22"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#7a5c18"/></linearGradient></defs>' +
    '<circle class="op-ring2" cx="64" cy="64" r="63"/><circle class="op-ring" cx="64" cy="64" r="56"/><text class="op-mono" x="64" y="86" text-anchor="middle">א</text></svg>' +
    '<p class="op-name"><span>איתי</span><span>חולי</span></p><p class="op-rule"><i></i>דפי נחיתה<i></i></p></div>' +
    '<button type="button" class="op-skip" aria-label="דילוג על אנימציית הפתיחה">דילוג</button>';
  document.body.prepend(op);
  d.classList.remove('intro');
  try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  let done = false;
  const open = () => {
    if (done) return;
    done = true;
    op.classList.add('line', 'open');
    setTimeout(() => d.classList.remove('op-run'), 350);
    setTimeout(() => { const f = op.contains(document.activeElement); op.remove(); if (f) document.getElementById('main')?.focus({ preventScroll: true }); }, 1300);
  };
  setTimeout(() => op.classList.add('line'), 1500);
  const timer = setTimeout(open, 2050);
  op.querySelector('.op-skip').addEventListener('click', () => { clearTimeout(timer); open(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { clearTimeout(timer); open(); } }, { once: true });
} else {
  d.classList.remove('op-run');
}

/* ---------- gold dust ---------- */
const cv = document.querySelector('.dust');
if (cv && !reduce) {
  const hero = cv.parentElement;
  const ctx = cv.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0, specks = [], visible = true;
  let s = 7;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const size = () => {
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(W < 700 ? 40 : 90, W * H / 14000));
    specks = Array.from({ length: n }, () => ({
      x: rnd() * W, y: rnd() * H,
      r: 0.6 + rnd() * 2.2,
      vy: 6 + rnd() * 16,
      vx: (rnd() - 0.5) * 6,
      tw: rnd() * 6.28,
      sp: 0.6 + rnd() * 1.6
    }));
  };
  size();
  const dustRO = new ResizeObserver(size);
  dustRO.observe(hero);
  const dustObs = new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }));
  dustObs.observe(hero);
  /* one pre-drawn glowing speck, stamped with drawImage: far cheaper than a new gradient per speck per frame */
  const spr = document.createElement('canvas');
  spr.width = spr.height = 64;
  const sc = spr.getContext('2d');
  const sg = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, 'rgba(214,176,86,1)');
  sg.addColorStop(1, 'rgba(214,176,86,0)');
  sc.fillStyle = sg;
  sc.fillRect(0, 0, 64, 64);
  let last = performance.now(), started = false;
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden || still()) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of specks) {
      p.y -= p.vy * dt;
      p.x += p.vx * dt;
      p.tw += p.sp * dt;
      if (p.y < -10) { p.y = H + 10; p.x = rnd() * W; }
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw));
      const s = p.r * 6;
      ctx.drawImage(spr, p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  };
  /* start after the page has loaded and settled, so it never competes with the first paint */
  const go = () => { if (!started) { started = true; requestAnimationFrame(frame); } };
  if (document.readyState === 'complete') setTimeout(go, 600); else addEventListener('load', () => setTimeout(go, 600), { once: true });
}

/* ---------- reels: tap to play with sound, one at a time ---------- */
const reels = [...document.querySelectorAll('.reel')];
const hero = document.getElementById('promo');
const stopAll = except => {
  reels.forEach(r => {
    const v = r.querySelector('video');
    if (r !== except && !v.paused) v.pause();
  });
  if (except && hero && !hero.paused) hero.pause();
};
reels.forEach((r, i) => {
  const v = r.querySelector('video');
  const btn = r.querySelector('.reel-play');
  const bar = r.querySelector('.reel-bar i');
  const n = i + 1;
  const sync = () => {
    r.classList.toggle('playing', !v.paused);
    btn.setAttribute('aria-label', (v.paused ? 'הפעלת סרטון ' : 'השהיית סרטון ') + n);
  };
  btn.addEventListener('click', () => {
    if (v.paused) {
      stopAll(r);
      v.muted = false;
      if (v.ended) v.currentTime = 0;
      const p = v.play();
      if (p && p.catch) p.catch(sync);
    } else {
      v.pause();
    }
  });
  ['play', 'pause', 'ended'].forEach(ev => v.addEventListener(ev, sync));
  v.addEventListener('ended', () => { v.currentTime = 0; bar.style.width = '0%'; });
  v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
});
/* the hero video stops a playing reel when it starts with sound */
if (hero) hero.addEventListener('play', () => { if (!hero.muted) reels.forEach(r => r.querySelector('video').pause()); });
}
