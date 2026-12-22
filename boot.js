/* Runs in <head> before the page paints. Marks that scripts run, and decides
   whether to play the opening scene: first visit of the browser tab only,
   never with reduced motion or with "stop animations" switched on. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  /* clickjacking guard: on the real site, refuse to run inside another site's frame */
  try { if (/(^|\.)itayhuli\.(co\.il|github\.io)$/.test(location.hostname) && window.top !== window.self) window.top.location = window.self.location.href; } catch (e) { d.style.display = 'none'; }
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var a11y = JSON.parse(localStorage.getItem('a11y') || '{}') || {};
    if (!reduce && !a11y['a-still'] && !sessionStorage.getItem('introSeen')) d.classList.add('intro', 'op-run');
  } catch (e) { /* storage blocked: skip the opening scene */ }
})();
