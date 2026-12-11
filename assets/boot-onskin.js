// Case-study motion: reading progress, counting metrics, drifting screens.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function progress() {
    var bar = document.createElement('div');
    bar.id = 'readbar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var raf = 0;
    function on() {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var h = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      });
    }
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on, { passive: true });
    on();
  }

  // metrics count up the first time they scroll into view
  function counters() {
    var els = document.querySelectorAll('.metric .t-metric');
    if (!els.length || !('IntersectionObserver' in window)) return false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || e.target.__ran) return;
        e.target.__ran = true;
        var raw = e.target.textContent.trim();
        var m = raw.match(/^(\d+)(.*)$/);
        if (!m) return;
        var target = parseInt(m[1], 10), suffix = m[2], t0 = 0, dur = 900;
        if (reduce || target > 1000) return;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          e.target.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        e.target.textContent = '0' + suffix;
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
    return true;
  }

  // build-log screens drift slightly against the scroll
  function drift() {
    var els = [].slice.call(document.querySelectorAll('#log .shot, #story .shot'));
    if (!els.length || reduce) return false;
    var raf = 0;
    function apply() {
      raf = 0;
      var vh = innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var mid = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty('--drift', (-mid * 14).toFixed(2) + 'px');
      });
    }
    function on() { if (!raf) raf = requestAnimationFrame(apply); }
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on, { passive: true });
    apply();
    return true;
  }

  // section kickers wipe in when their section arrives
  function kickers() {
    var els = document.querySelectorAll('.sec-head .kicker');
    if (!els.length || !('IntersectionObserver' in window)) return false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.dataset.in = '1'; });
    }, { threshold: 1 });
    els.forEach(function (el) { io.observe(el); });
    return true;
  }

  // headings rise in once, the first time they scroll into view
  function headings() {
    var els = document.querySelectorAll('h1.t-display, h2.t-h2, h3.t-h3');
    if (!els.length || !('IntersectionObserver' in window)) return false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.dataset.seen = '1';
        io.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) {
      if (el.dataset.seen === '1') return;
      // anything already on screen at load plays straight away, no scroll needed
      var r = el.getBoundingClientRect();
      if (r.height && r.top < innerHeight && r.bottom > 0) {
        requestAnimationFrame(function () { el.dataset.seen = '1'; });
        return;
      }
      io.observe(el);
      setTimeout(function () { el.dataset.seen = el.dataset.seen || '1'; }, 2500);
    });
    return true;
  }

  // figure numbers follow document order, whatever the section order becomes
  function figures() {
    var els = document.querySelectorAll('.fig');
    if (!els.length) return false;
    [].forEach.call(els, function (el, i) {
      var label = el.dataset.label || el.textContent.replace(/^fig\.\s*\d+\s*[\u2014\u00b7]\s*/, '');
      el.dataset.label = label;
      var want = 'fig. ' + String(i + 1).padStart(2, '0') + ' · ' + label;
      if (el.textContent !== want) el.textContent = want;
    });
    return true;
  }

  var tries = 0;
  (function tick() {
    figures(); counters(); drift(); kickers();
    var ok = headings();
    if (ok || ++tries > 400) {
      progress();
      // the DC runtime re-renders; keep figure numbers in document order
      if ('MutationObserver' in window) {
        var root = document.getElementById('dc-root') || document.body, queued = false;
        var mo = new MutationObserver(function () {
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () {
            queued = false;
            mo.disconnect();
            counters(); drift(); kickers(); headings(); figures();
            mo.takeRecords();
            mo.observe(root, { childList: true, subtree: true });
          });
        });
        mo.observe(root, { childList: true, subtree: true });
      }
      return;
    }
    setTimeout(tick, 60);
  })();
})();
