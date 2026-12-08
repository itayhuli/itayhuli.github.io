/* Runs in <head> before the page paints. Marks that scripts run, and decides
   whether to play the opening scene: first visit of the browser tab only,
   never with reduced motion or with "stop animations" switched on. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var a11y = JSON.parse(localStorage.getItem('a11y') || '{}') || {};
    if (!reduce && !a11y['a-still'] && !sessionStorage.getItem('introSeen')) d.classList.add('intro', 'op-run');
  } catch (e) { /* storage blocked: skip the opening scene */ }
})();
