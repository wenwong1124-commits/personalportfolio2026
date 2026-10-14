// Charts grow from zero the first time they scroll into view.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function prime(el, prop) {
    if (el.dataset.primed === '1') return;
    var target = el.style.getPropertyValue(prop).trim();
    if (!target) return;
    el.dataset.primed = '1';
    el.dataset.target = target;
    if (!reduce) el.style.setProperty(prop, '0%');
  }

  function run() {
    var bars = [].slice.call(document.querySelectorAll('.track > span'));
    var cols = [].slice.call(document.querySelectorAll('.colgroup .col > b'));
    if (!bars.length && !cols.length) return false;
    if (!('IntersectionObserver' in window)) return true;

    bars.forEach(function (el) { prime(el, '--w'); });
    cols.forEach(function (el) { prime(el, '--h'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || e.target.__ran) return;
        e.target.__ran = true;
        var group = [].slice.call(e.target.querySelectorAll('.track > span, .colgroup .col > b'));
        group.forEach(function (el, i) {
          var prop = el.tagName === 'B' ? '--h' : '--w';
          var target = el.dataset.target;
          if (!target) return;
          setTimeout(function () { el.style.setProperty(prop, target); }, reduce ? 0 : i * 90);
        });
        io.unobserve(e.target);
      });
    }, { threshold: 0.25 });

    [].forEach.call(document.querySelectorAll('.chart, .cols'), function (el) { io.observe(el); });
    return true;
  }

  var tries = 0;
  (function tick() {
    var ok = run();
    if (ok || ++tries > 400) {
      if ('MutationObserver' in window) {
        var root = document.getElementById('dc-root') || document.body, queued = false;
        var mo = new MutationObserver(function () {
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () { queued = false; run(); });
        });
        mo.observe(root, { childList: true, subtree: true });
      }
      return;
    }
    setTimeout(tick, 60);
  })();
})();
