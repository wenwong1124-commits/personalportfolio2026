// Waits for the streamed template to exist, then runs the design system's
// preview script (an IIFE that reads the DOM once), plus this page's own
// scroll + drag behaviour.
(function () {
  var SRC = '_ds/wendy-portfolio-design-system-ec852703-2f55-433a-acb8-a74486c1d1fb/_preview/site.js';
  var tries = 0;

  function ready() {
    return document.getElementById('stickers') &&
           document.getElementById('topbar') &&
           document.querySelector('.work-row') &&
           document.querySelector('.foot');
  }

  // fade every reveal element in each time it enters the viewport, out when it leaves
  function repeatReveal() {
    var els = document.querySelectorAll('.reveal, .reveal-stagger');
    els.forEach(function (el) { el.dataset.in = '1'; });
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.dataset.in = e.isIntersecting ? '1' : '0';
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // drag-to-scroll the horizontal case row
  function dragScroll() {
    document.querySelectorAll('.work-row').forEach(function (row) {
      var down = false, moved = 0, startX = 0, startLeft = 0;
      row.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        down = true; moved = 0;
        startX = e.clientX; startLeft = row.scrollLeft;
      });
      row.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 4) {
          moved = 1;
          row.dataset.dragging = '1';
          row.setPointerCapture && row.setPointerCapture(e.pointerId);
        }
        if (moved) row.scrollLeft = startLeft - dx;
      });
      function end() {
        down = false;
        if (moved) setTimeout(function () { row.dataset.dragging = '0'; }, 0);
      }
      row.addEventListener('pointerup', end);
      row.addEventListener('pointercancel', end);
      row.addEventListener('pointerleave', end);
      row.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
  }

  // tool chips drift with the cursor
  function chipParallax() {
    var stack = document.querySelector('.stack');
    if (!stack) return;
    var chips = [].slice.call(stack.querySelectorAll('.chip'));
    if (!chips.length) return;
    chips.forEach(function (c, i) {
      c.dataset.depth = (6 + (i % 4) * 5).toString();
      c.style.transition = 'translate 420ms cubic-bezier(.2,.7,.3,1)';
    });
    var raf = 0, tx = 0, ty = 0;
    function apply() {
      raf = 0;
      chips.forEach(function (c) {
        var d = parseFloat(c.dataset.depth);
        c.style.translate = (tx * d) + 'px ' + (ty * d) + 'px';
      });
    }
    stack.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    stack.addEventListener('pointerleave', function () {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  // hero copy and the sticker field drift with the cursor
  function heroParallax() {
    var hero = document.querySelector('.hero-banner');
    if (!hero) return;
    var layers = [];
    var h1 = hero.querySelector('.t-hero');
    var host = hero.querySelector('.stickers');
    if (h1) layers.push([h1, 10]);
    if (host) layers.push([host, 16]);
    layers.forEach(function (l) {
      l[0].style.transition = 'translate 500ms cubic-bezier(.2,.7,.3,1)';
    });
    var raf = 0, tx = 0, ty = 0;
    function apply() {
      raf = 0;
      layers.forEach(function (l) {
        l[0].style.translate = (tx * l[1]) + 'px ' + (ty * l[1] * 0.6) + 'px';
      });
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  // each hero sticker names an area of expertise on hover or drag.
  // The label lives in its own un-rotated overlay: the sticker bodies spin
  // every frame, so a child element would spin with them.
  var KEYWORDS = ['voice interface','cognitive health','qualitative research',
    'quantitative research','project management','marketing','observational research',
    'international exposure','graphic design','UX design','mental health'];

  function stickerLabels(tries) {
    tries = tries || 0;
    var hero = document.querySelector('.hero-banner');
    var host = document.getElementById('stickers');
    var els = host ? host.querySelectorAll('.sticker') : [];
    if (!hero || !els.length) { if (tries < 200) setTimeout(function () { stickerLabels(tries + 1); }, 100); return; }

    var tip = document.createElement('span');
    tip.className = 'st-tip';
    tip.setAttribute('aria-hidden', 'true');
    hero.appendChild(tip);

    var active = null, held = false, raf = 0;

    function place() {
      raf = 0;
      if (!active) return;
      var hr = hero.getBoundingClientRect();
      var r = active.getBoundingClientRect();
      tip.style.left = (r.left + r.width / 2 - hr.left) + 'px';
      tip.style.top = (r.top - hr.top - 2) + 'px';
      if (held) raf = requestAnimationFrame(place);
    }

    function show(el, i) {
      active = el;
      tip.textContent = KEYWORDS[i % KEYWORDS.length];
      tip.dataset.on = '1';
      if (!raf) raf = requestAnimationFrame(place);
    }
    function hide(el) {
      if (active !== el || held) return;
      active = null;
      delete tip.dataset.on;
    }

    [].forEach.call(els, function (el, i) {
      el.addEventListener('pointerenter', function () { show(el, i); });
      el.addEventListener('pointerleave', function () { hide(el); });
      el.addEventListener('pointerdown', function () {
        held = true; show(el, i);
        hero.dataset.dragging = '1';
        el.dataset.dragged = '1';
      });
    });
    addEventListener('pointerup', function () {
      held = false;
      delete hero.dataset.dragging;
      [].forEach.call(els, function (el) { delete el.dataset.dragged; });
      if (!raf) raf = requestAnimationFrame(place);
    });
  }

  function go() {
    if (document.getElementById('ds-site-js')) return;
    var s = document.createElement('script');
    s.id = 'ds-site-js';
    s.src = SRC;
    s.onload = function () { repeatReveal(); dragScroll(); chipParallax(); heroParallax(); stickerLabels(); };
    (document.body || document.documentElement).appendChild(s);
    repeatReveal();
  }

  function tick() {
    if (ready() || ++tries > 600) { go(); return; }
    setTimeout(tick, 60);
  }
  tick();
})();
