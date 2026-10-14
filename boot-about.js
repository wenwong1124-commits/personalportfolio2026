// About page boot: repeat-reveal on scroll + sticky topbar state.
(function () {
  var io = null;
  function reveal() {
    var els = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!els.length) return false;
    if (!io && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          // a zero-size rect means the node has not laid out yet; never hide on that
          if (!e.isIntersecting && (!e.boundingClientRect.height || !e.boundingClientRect.width)) return;
          e.target.dataset.in = e.isIntersecting ? '1' : '0';
        });
      }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    }
    els.forEach(function (el) {
      if (el.dataset.in === undefined) el.dataset.in = '1';
      if (io && !el.__revObserved) { el.__revObserved = true; io.observe(el); }
    });
    return true;
  }

  // the DC runtime re-renders and swaps in untagged nodes; keep tagging them
  function watch() {
    var root = document.getElementById('dc-root') || document.body;
    if (!root || !('MutationObserver' in window)) return;
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; reveal(); });
    }).observe(root, { childList: true, subtree: true });
  }
  function stick() {
    var bar = document.getElementById('topbar');
    if (!bar) return;
    var on = function () { bar.dataset.stuck = window.scrollY > 8 ? '1' : '0'; };
    window.addEventListener('scroll', on, { passive: true });
    on();
  }
  // sliding nav underscore, same behaviour as the landing page
  function navline() {
    var nav = document.querySelector('.nav');
    if (!nav) return false;
    var line = nav.querySelector('.nav-underscore');
    var links = nav.querySelectorAll('a');
    if (!line || !links.length) return false;
    function moveTo(el) {
      if (!el) return;
      var n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
      line.style.width = r.width + 'px';
      line.style.transform = 'translate(' + (r.left - n.left) + 'px,' + (r.bottom - n.top - 1) + 'px)';
    }
    function current() { return nav.querySelector('a[aria-current="page"]') || links[0]; }
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveTo(a); });
      a.addEventListener('focus', function () { moveTo(a); });
    });
    nav.addEventListener('mouseleave', function () { moveTo(current()); });
    moveTo(current());
    addEventListener('resize', function () { moveTo(current()); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveTo(current()); });
    return true;
  }

  var tries = 0;
  (function tick() {
    var ok = reveal() && navline();
    if (ok || ++tries > 400) { stick(); navline(); watch(); return; }
    setTimeout(tick, 60);
  })();
})();
