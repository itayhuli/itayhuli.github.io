/* Luxury layer: drifting gold dust in the opening, and the three reels player
   (one plays at a time, with sound, after a tap). The dust is decoration only,
   skipped under reduced motion and paused by "stop animations". */
{
const d = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = () => d.classList.contains('a-still');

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
    const n = Math.round(Math.min(90, W * H / 14000));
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
  let last = performance.now();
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
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      g.addColorStop(0, 'rgba(214,176,86,' + a + ')');
      g.addColorStop(1, 'rgba(214,176,86,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, 6.283);
      ctx.fill();
    }
  };
  requestAnimationFrame(frame);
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
