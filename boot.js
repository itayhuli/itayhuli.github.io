/* Runs in <head> before the page paints. Marks that scripts run, and decides
   whether to play the short opening scene (first visit of the session only,
   never with reduced motion or with "stop animations" switched on). */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var a11y = JSON.parse(localStorage.getItem('a11y') || '{}') || {};
    var seen = sessionStorage.getItem('introSeen');
    if (!reduce && !a11y['a-still'] && !seen && document.title.indexOf('איתי') > -1) d.classList.add('intro');
  } catch (e) { /* storage blocked: skip the opening scene */ }
})();
