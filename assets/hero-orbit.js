/* Hero orbit: eight records on a ring, each the full artwork (disc, handwritten label, sleeve).
   On the ring only the disc shows; the record at the right-most point (the top on narrow
   screens) grows and reveals its label and sleeve. Auto-advances every 3.5 seconds; holding it down pauses it;
   turns with drag, arrow keys or a click. Re-arms if the host re-renders the markup. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DWELL = 3500;                         // ms per record, start to start; only a press-and-hold stops it

  function norm(a) { a = a % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; return a; }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }

  // each record is the full artwork (disc + handwritten label + sleeve), 4:3.
  // the disc sits at 34.1% / 48.6% of the artwork and is 60% of its width.
  var DX = 0.341, DY = 0.486, DW = 0.6, AR = 0.75;
  // the handwritten label's box in the artwork: x 65.5% to 90.5%, y 27% to 49%
  var NX0 = 0.655, NX1 = 0.905, NY0 = 0.27, NY1 = 0.49, NAR = (NX1 - NX0) / ((NY1 - NY0) * AR);
  var NLY = 0.36;                           // the label's pointer line meets its left edge at this height
  var WSC = 1.2;                            // wide screens: the label at 120% of its size in the artwork
  var HOLE = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + NX0 * 100 + '% ' + NY0 * 100 + '%, ' + NX1 * 100 + '% ' + NY0 * 100 + '%, ' + NX1 * 100 + '% ' + NY1 * 100 + '%, ' + NX0 * 100 + '% ' + NY1 * 100 + '%, ' + NX0 * 100 + '% ' + NY0 * 100 + '%)';
  var NSC = 0.62;                           // label width beside the disc, as a share of the disc's width (about 1.5x its size in the artwork)

  function arm(stage) {
    stage.setAttribute('data-ho', '1');
    var cards = Array.prototype.slice.call(stage.querySelectorAll('.ho-card'));
    var n = cards.length; if (!n) return;
    var step = Math.PI * 2 / n;
    var startK = stage.getAttribute('data-start');
    var startI = Math.max(0, cards.findIndex(function (c) { return c.getAttribute('data-k') === startK; }));
    var angle = -startI * step, target = null;
    var paused = false, dragging = false, moved = 0, lastX = 0, last = 0, idle = 0;
    var mqWide = window.matchMedia ? matchMedia('(min-width: 901px)') : { matches: true };
    var hero = stage.closest('.lp-hero');
    var fulls = cards.map(function (c) { return c.querySelector('.hv-full'); });
    var note = stage.querySelector('.ho-note');

    function t0() { return mqWide.matches ? 0 : Math.PI / 2; }
    function snap(a) { var base = t0(); return Math.round((a - base) / step) * step + base; }

    function layout() {
      var w = stage.clientWidth, h = stage.clientHeight;
      var wide = mqWide.matches && hero && hero.firstElementChild !== stage.parentNode;
      var Db, Ds, xR, yR, cx, cy, rx, ry;
      if (wide) {
        Db = Math.min(h * 0.5, w * 0.27, 420);              // the record at the right-most point
        Ds = Db * 0.62;                                     // records on the ring, overlapping
        xR = (w / 2 - 8) - (1 - DX) / DW * Db;              // full artwork's right edge meets the panel edge
        rx = ry = Math.max(120, h / 2 - Ds / 2 - 4);
        cy = yR = -h * 0.06;
        cx = xR - rx;
      } else {
        // narrow: the playing record (full artwork) on top, the others turn on a flat shelf below
        // the playing record sits on the left; its handwritten label is shown enlarged beside it (see note)
        Ds = Math.min(140, w * 0.34);
        Db = Math.max(120, Math.min(w * 0.58, h - Ds * 1.15 - 8));
        var G = Db * (1 + NSC) + 4;                         // record + gap + enlarged label, centred as a group
        xR = -G / 2 + Db / 2; yR = -h / 2 + Db / 2 + 4;
        ry = Ds * 0.2; cx = 0; cy = h / 2 - Ds / 2 - ry - 4; rx = Math.max(60, (w - Ds) / 2);
      }
      var W = Db / DW, H = W * AR;                          // every card is laid out at full-record size, then scaled
      var base = t0(), bestE = 0, bestI = -1, bx = 0, by = 0, bsc = 1;
      for (var i = 0; i < n; i++) {
        var t = norm(angle + i * step);
        var d = Math.abs(norm(t - base));
        var e = ease(1 - d / (step * 0.62));                // 1 at the playing spot
        var x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry;
        x += (xR - x) * e; y += (yR - y) * e;               // glide onto the playing spot
        var depth = wide ? (Math.sin(t) + 1) / 2 : (Math.sin(t) + 1) / 2;
        var sc = (Ds + (Db - Ds) * e) / Db;
        var c = cards[i];
        c.style.width = W.toFixed(1) + 'px'; c.style.height = H.toFixed(1) + 'px';
        c.style.transform = 'translate(' + (x - DX * W).toFixed(1) + 'px,' + (y - DY * H).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')';
        c.style.zIndex = e > 0.02 ? 80 + Math.round(e * 10) : 10 + Math.round(depth * 40);
        if (fulls[i]) fulls[i].style.opacity = wide ? ease((e - 0.55) / 0.45).toFixed(3) : '0';
        if (e > bestE) { bestE = e; bestI = i; bx = x; by = y; bsc = sc; }
        if (fulls[i]) fulls[i].style.clipPath = wide ? HOLE : '';
        c.setAttribute('aria-pressed', String(e > 0.5));
        c.tabIndex = 0;
      }
      // the playing record's handwritten label, cut from its artwork and enlarged:
      // narrow, beside the disc; wide, in its own place (cut out of the artwork) at WSC times its size
      if (!note) { note = document.createElement('div'); note.className = 'ho-note'; note.setAttribute('aria-hidden', 'true'); stage.appendChild(note); }
      if (bestI < 0) { note.style.opacity = '0'; }
      else {
        if (wide) {
          var nw = (NX1 - NX0) * W, nh = (NY1 - NY0) * H, oy = (NLY - NY0) / (NY1 - NY0);
          var px = bx + (NX0 - DX) * W * bsc, py = by + (NLY - DY) * H * bsc;
          note.style.width = nw.toFixed(1) + 'px'; note.style.height = nh.toFixed(1) + 'px';
          note.style.transformOrigin = '0 ' + (oy * 100).toFixed(2) + '%';
          note.style.transform = 'translate(' + px.toFixed(1) + 'px,' + (py - oy * nh).toFixed(1) + 'px) scale(' + (bsc * WSC).toFixed(4) + ')';
        } else {
          var nl = xR + Db / 2 + 4, nw = Db * NSC, nh = nw / NAR;
          note.style.width = nw.toFixed(1) + 'px'; note.style.height = nh.toFixed(1) + 'px';
          note.style.transformOrigin = '';
          note.style.transform = 'translate(' + nl.toFixed(1) + 'px,' + (yR - Db * 0.12 - nh / 2).toFixed(1) + 'px)';
        }
        var src = fulls[bestI] && (fulls[bestI].currentSrc || fulls[bestI].getAttribute('src'));
        if (src && note.getAttribute('data-src') !== src) { note.setAttribute('data-src', src); note.style.backgroundImage = 'url("' + src + '")'; }
        note.style.opacity = ease((bestE - 0.55) / 0.45).toFixed(3);
      }
    }

    function frame(now) {
      if (!stage.isConnected) return;
      var dt = last ? Math.min(64, now - last) : 16; last = now;
      if (!dragging && !reduce) {
        idle += dt;
        if (idle > DWELL) { idle = 0; target = (target !== null ? target : snap(angle)) - step; }
      }
      if (target !== null) {
        var d = target - angle; angle += d * Math.min(1, dt / 160);
        if (Math.abs(d) < 0.0008) { angle = target; target = null; }
      }
      layout();
      requestAnimationFrame(frame);
    }
    function goTo(i) { var d = norm(angle + i * step - t0()); target = angle - d; idle = 0; }

    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) { e.preventDefault(); if (moved > 6) { e.stopPropagation(); return; } goTo(i); });
      c.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    stage.addEventListener('pointerdown', function (e) { dragging = true; moved = 0; lastX = e.clientX; target = null; });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      angle += dx * 0.006;
      if (moved > 6) stage.classList.add('is-drag');
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return; dragging = false; stage.classList.remove('is-drag');
      if (moved > 6) target = snap(angle);
      idle = 0; setTimeout(function () { moved = 0; }, 0);
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var b = target !== null ? target : snap(angle);
      target = b + (e.key === 'ArrowRight' ? -step : step); idle = 0;
    });
    window.addEventListener('resize', function () { angle = snap(angle); layout(); });
    angle += t0();
    layout();
    stage.classList.add('is-on');
    requestAnimationFrame(frame);
  }

  // muted autoplay loops: the host may drop the muted attribute, so set it as a property and start play
  function wake(v) {
    v.setAttribute('data-av', '1');
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
    v.loop = true; v.playsInline = true; v.setAttribute('playsinline', '');
    var go = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
    v.addEventListener('canplay', go); v.addEventListener('loadeddata', go);
    if (v.readyState < 2 && v.load) v.load();
    go();
  }

  function scan() {
    var s = document.querySelectorAll('.ho-stage:not([data-ho])');
    for (var i = 0; i < s.length; i++) arm(s[i]);
    var v = document.querySelectorAll('video[data-autoplay]:not([data-av])');
    for (var k = 0; k < v.length; k++) wake(v[k]);
  }
  setInterval(scan, 400);
  if (document.readyState !== 'loading') scan(); else document.addEventListener('DOMContentLoaded', scan);
})();
