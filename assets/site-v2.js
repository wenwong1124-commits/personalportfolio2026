// Wendy Wong portfolio, v2 behaviour. Shared by the landing page and the
// case studies. Every part waits for its own markup (the page template is
// streamed in), binds once, and does nothing if its markup is absent.
(function () {
  if (window.__siteV2) return; window.__siteV2 = true;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function when(sel, fn, tries) {
    tries = tries || 0;
    var el = document.querySelector(sel);
    if (el) { fn(el); return; }
    if (tries < 300) setTimeout(function () { when(sel, fn, tries + 1); }, 60);
  }

  /* ---- blur reveal: sections and cards blur and fade in as they enter the screen,
          and blur out again as they leave, in both scroll directions ---- */
  (function () {
    if (reduce || !('IntersectionObserver' in window)) return;
    var css = document.createElement('style');
    css.textContent =
      '[data-br="0"]{opacity:0;filter:blur(8px);translate:0 12px}' +
      '[data-br="0"][data-br-up]{translate:0 -12px}' +
      '[data-br="1"]{animation:br-in .6s cubic-bezier(.2,.7,.2,1) var(--br-d,0ms) backwards}' +
      '[data-br="0"][data-br-seen]{animation:br-out .45s cubic-bezier(.4,0,.6,1) backwards}' +
      '@keyframes br-in{from{opacity:0;filter:blur(8px);translate:0 var(--br-y,12px)}to{opacity:1;filter:blur(0);translate:0 0}}' +
      '@keyframes br-out{from{opacity:1;filter:blur(0);translate:0 0}to{opacity:0;filter:blur(8px);translate:0 var(--br-y,12px)}}' +
      '@media print{[data-br]{opacity:1!important;filter:none!important;translate:none!important;animation:none!important}}';
    document.head.appendChild(css);

    var SEL = [
      'main section > *', '.cs-sec > *', '.cs-cover', '.cs-head > *', '.cs-two > *',
      '.lp-hero > div:first-child', '.lp-tabs', '.lp-grid > .lp-card',
      '.grid > [class*="col-"]', '.ab-time > li', '.edu-list > *', '.ab-skills > *', '.ab-board > *',
      '.cs-cards > *', '.cs-impact > *', '.cs-ladder > *',
      '.lp-foot-grid > *', '.lp-foot-links'
    ].join(',');
    var SKIP = '.ho, .lp-top, .cs-rail, .sr-only, script, style, [aria-hidden="true"].scrollprog';

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var el = e.target, r = e.boundingClientRect;
        if (!r.width || !r.height) return;              // not laid out yet: never hide on that
        if (e.isIntersecting) {
          if (el.dataset.br === '1') return;
          el.removeAttribute('data-br-up');
          el.style.setProperty('--br-y', r.top < 0 ? '-12px' : '12px');
          el.dataset.br = '1'; el.dataset.brSeen = '';
        } else {
          var up = r.bottom <= 0;
          if (up) el.setAttribute('data-br-up', ''); else el.removeAttribute('data-br-up');
          el.style.setProperty('--br-y', up ? '-12px' : '12px');
          el.dataset.br = '0';
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

    function scan() {
      var c = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) {
        if (el.closest(SKIP)) return false;
        var cs = getComputedStyle(el);
        return cs.display !== 'contents' && cs.display !== 'none' && cs.position !== 'fixed' && cs.position !== 'sticky';
      });
      var set = new Set(c), parentOf = new Set();
      c.forEach(function (el) { for (var p = el.parentElement; p; p = p.parentElement) if (set.has(p)) parentOf.add(p); });
      c.forEach(function (el) {
        if (parentOf.has(el) || el.__br) return;        // most granular only, each node once
        el.__br = true;
        var sib = 0, s = el.previousElementSibling;
        while (s) { if (s.__br) sib++; s = s.previousElementSibling; }
        el.style.setProperty('--br-d', Math.min(sib, 5) * 70 + 'ms');
        el.dataset.br = '0';
        io.observe(el);
      });
    }
    var q = 0;
    function soon() { if (!q) q = setTimeout(function () { q = 0; scan(); }, 120); }
    when('body', function () {
      scan();
      if ('MutationObserver' in window) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    });
  })();

  /* ---- the work link always lands on the landing bento grid (filter tabs at the top) ---- */
  var WK = 'wwGoWork';
  function workTop() { var w = document.getElementById('work'); return w && w.querySelector('.lp-grid') ? w : null; }
  function toWork(smooth) {
    var w = workTop(); if (!w) return false;
    var y = w.getBoundingClientRect().top + window.pageYOffset - 84;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    return true;
  }
  function awaitWork() {
    var n = 0, t = setInterval(function () {
      if (workTop() || ++n > 60) {
        clearInterval(t);
        try { sessionStorage.removeItem(WK); } catch (_) {}
        setTimeout(function () { toWork(false); }, 120); setTimeout(function () { toWork(false); }, 700);
      }
    }, 100);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#work"]'); if (!a) return;
    if (workTop()) { e.preventDefault(); toWork(true); return; }
    try { sessionStorage.setItem(WK, '1'); } catch (_) {}
    awaitWork();
  }, true);
  try { if (sessionStorage.getItem(WK) === '1' || location.hash === '#work') awaitWork(); } catch (_) {}

  /* ---- footer clock, Hong Kong time ---- */
  when('[data-clock]', function (el) {
    var f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true, timeZone: 'Asia/Hong_Kong' });
    function tick() { el.textContent = '© Wendy Wong | ' + f.format(new Date()).toUpperCase() + ' HKT'; }
    tick(); setInterval(tick, 1000);
  });

  /* ---- masonry index + filter tabs ---- */
  when('.lp-grid', function (grid) {
    var cards = [].slice.call(grid.querySelectorAll('.lp-card'));
    // true masonry: each card goes to the shortest column, in reading order
    function layout() {
      var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      // a bento grid places its own cards (sizes come from CSS), so masonry stands down
      if (cols < 2 || grid.classList.contains('lp-grid--feature')) {
        grid.classList.remove('is-masonry');
        cards.forEach(function (c) { c.style.gridRow = ''; c.style.gridColumn = ''; });
        return;
      }
      grid.classList.add('is-masonry');
      var gap = parseFloat(getComputedStyle(cards[0]).marginBottom) || 16;
      var hs = []; for (var k = 0; k < cols; k++) hs.push(1);
      cards.forEach(function (c) {
        if (c.hidden) return;
        var span = Math.ceil((c.getBoundingClientRect().height + gap) / 2);
        var pin = parseInt(c.dataset.col, 10);
        var col = pin && pin <= cols ? pin - 1 : hs.indexOf(Math.min.apply(null, hs));
        c.style.gridColumn = (col + 1) + ' / span 1';
        c.style.gridRow = hs[col] + ' / span ' + span;
        hs[col] += span;
      });
    }
    var raf = 0;
    function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; layout(); }); }
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(soon); cards.forEach(function (c) { ro.observe(c); }); }
    addEventListener('resize', soon);
    grid.querySelectorAll('img').forEach(function (i) { if (!i.complete) i.addEventListener('load', soon); });
    layout();

    var tabs = document.querySelector('.lp-tabs');
    if (!tabs) return;
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]'); if (!b) return;
      var f = b.dataset.filter;
      tabs.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      cards.forEach(function (c) {
        var show = f === 'all' || (' ' + (c.dataset.cats || '') + ' ').indexOf(' ' + f + ' ') > -1;
        if (show && c.hidden) { c.hidden = false; if (!reduce) { c.dataset.fresh = '1';
          requestAnimationFrame(function () { requestAnimationFrame(function () { c.dataset.fresh = '0'; }); }); } }
        else if (!show) c.hidden = true;
      });
      layout();
    });
  });

  /* ---- the voice line: a waveform that listens to the cursor and,
          when clicked, says one of the things I design for ---- */
  when('.vl-stage', function (stage) {
    var cv = stage.querySelector('canvas'), ctx = cv.getContext('2d');
    var said = document.querySelector('.vl-said');
    var root = getComputedStyle(document.documentElement);
    var INK = root.getPropertyValue('--ink').trim() || '#17181A';
    var ACC = root.getPropertyValue('--accent-vivid').trim() || '#C2531F';
    var LINES = [
      'voice interfaces for older adults',
      'cognitive screening people can finish alone',
      'explainable AI a clinician can trust',
      'research that changes what ships',
      'health services that fund each other'
    ];
    var N = 64, w = 0, h = 0, dpr = 1, hx = -1, idx = -1, talk = null, t0 = performance.now();
    var lv = new Float32Array(N);
    function size() {
      var r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      N = Math.max(28, Math.min(72, Math.round(w / 8))); lv = new Float32Array(N);
    }
    function noise(i, t) { return (Math.sin(i * 1.7 + t * 2.1) + Math.sin(i * .63 - t * 3.3) + Math.sin(i * 3.1 + t * 1.3)) / 3; }
    function frame(now) {
      var t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var step = w / N, bw = Math.max(2, Math.min(3.2, step * .42)), base = h - 1;
      var head = talk ? (now - talk.at) / talk.dur : -1;
      if (talk && head > 1.15) talk = null;
      for (var i = 0; i < N; i++) {
        var x = i / (N - 1);
        var target = .1 + .06 * (noise(i, t) + 1);                    // idle breath
        if (hx >= 0) target += .62 * Math.exp(-Math.pow((x - hx) / .085, 2)) * (.7 + .3 * noise(i * 2, t * 3)); // listening
        if (talk && head >= 0) {                                        // speaking: a syllable envelope sweeping left to right
          var d = x - head, env = Math.exp(-Math.pow(d / .16, 2));
          target += env * (.45 + .45 * Math.abs(Math.sin(i * 2.3 + now / 70)));
        }
        lv[i] += (Math.min(1, target) - lv[i]) * (reduce ? 1 : .18);
        var bh = Math.max(2, lv[i] * (h - 6)), cx = step * (i + .5);
        var hot = talk && head >= 0 && Math.abs(x - head) < .1;
        ctx.fillStyle = hot ? ACC : INK; ctx.globalAlpha = hot ? 1 : .78;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - bw / 2, base - bh, bw, bh, bw / 2); else ctx.rect(cx - bw / 2, base - bh, bw, bh);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduce || talk || hx >= 0) requestAnimationFrame(frame); else setTimeout(function () { requestAnimationFrame(frame); }, 400);
    }
    function speak() {
      idx = (idx + 1) % LINES.length;
      var words = LINES[idx].split(' ');
      talk = { at: performance.now(), dur: 380 + words.length * 260 };
      if (!said) return;
      said.innerHTML = '';
      words.forEach(function (wd, k) {
        var s = document.createElement('span'); s.className = 'w'; s.textContent = wd;
        said.appendChild(s); said.appendChild(document.createTextNode(' '));
        setTimeout(function () { s.dataset.on = '1'; }, reduce ? 0 : 140 + k * (talk.dur / words.length));
      });
    }
    stage.addEventListener('pointermove', function (e) { var r = stage.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width; });
    stage.addEventListener('pointerleave', function () { hx = -1; });
    stage.addEventListener('click', speak);
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage); else addEventListener('resize', size);
    size(); requestAnimationFrame(frame);
  });

  /* ---- the matcha bowl: a soft-wash illustration in the hero, six steps
          from powder to sakura. Art from the matcha-soft-wash pack: a 128 x 128
          logical grid, sprite centres, clockwise degrees, anchors normalised
          inside each unrotated sprite. A tap or Enter does any step for you.
          data-feel on .mt picks the motion: juicy, still, cine, physics
          (combinable, space separated). A .mt-play button runs a demo loop. ---- */
  function matchaBowl(stage) {
    if (stage.__mt) return; stage.__mt = true;
    var box = stage.closest('.mt') || document;
    var base = (box.getAttribute && box.getAttribute('data-src')) || 'assets/matcha/';
    var feel = ' ' + ((box.getAttribute && box.getAttribute('data-feel')) || '') + ' ';
    var FRAME = (box.getAttribute && box.getAttribute('data-frame')) || 'box', CUT = FRAME !== 'box';
    var J = feel.indexOf(' juicy ') > -1, S = feel.indexOf(' still ') > -1, C = feel.indexOf(' cine ') > -1, P = feel.indexOf(' physics ') > -1;
    var cv = stage.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = box.querySelector('.mt-msg'), dots = box.querySelectorAll('.mt-steps i'), playBtn = box.querySelector('.mt-play');
    var G = 128, RAD = Math.PI / 180, PAPER = [4.3, 4.3, 119.3, 119.3];   // the blue sheet inside the white margin
    var SPR = { scoop: [44, 39], 'loaded-scoop': [44, 42], teapot: [62, 42], whisk: [34, 62], petal: [9, 8] };
    var ANC = { teapot: [.055, .353], whisk: [.53, .93], scoop: [.1, .94], 'loaded-scoop': [.12, .93] };
    var BOWL = { x: 29, y: 61, w: 69, h: 15 }, TEA = [63.5, 68.6, 30, 5.6];   // tea surface ellipse: cx, cy, rx, ry
    var MOUND = [51, 69, 23, 9.6];               // the powder pile, set low so the front rim hides its foot
    var MX = 6;                                  // the M sits 6 units right of the pack's, centred in the bowl
    var MPATH = [[45, 70], [53.5, 66.5], [62.5, 71.6], [72, 66.4], [82, 71.5]];
    var SEQ = [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4];   // three passes of the M, back and forth like a real whisk
    var LAND = [{ x: 58, y: 68.5, r: -40, w: 6.2 }, { x: 68.5, y: 67, r: 28, w: 6.6 }, { x: 63.5, y: 71.5, r: -14, w: 5.6 }];
    var POT_REST = { x: 122, y: 16, r: 0 }, POT_POUR = { x: 120, y: 8, r: -14 }, POUR_TO = [62.5, 70];
    var STEPS = [
      { t: 'Add the matcha', h: 'Drag the scoop into the bowl.' },
      { t: 'Pour hot water', h: 'Hold the teapot to pour.' },
      { t: 'Ready to whisk', h: 'Pick up the whisk.' },
      { t: 'Whisk an M', h: 'Trace the M, three times.' },
      { t: 'Foam forms', h: 'Lift the whisk out.' },
      { t: 'Matcha ready', h: 'Tap to make another.' }
    ];
    var N = STEPS.length, SLOW = S ? 1.35 : 1;
    var FILES = { empty: 'plates/empty', pouring: 'plates/pouring', mixed: 'plates/mixed', foam: 'plates/foam',
      mound: 'sprites/mound', 'powder-fall': 'effects/powder-fall', 'm-guide': 'effects/m-guide', front: 'effects/bowl-front',
      scoop: 'sprites/scoop', 'loaded-scoop': 'sprites/loaded-scoop', teapot: 'sprites/teapot',
      whisk: 'sprites/whisk', petal: 'sprites/petal' };
    if (CUT) ['empty', 'pouring', 'mixed', 'foam'].forEach(function (k) { FILES[k + '-cut'] = 'plates/' + k + '-cut'; }), FILES.paper = 'plates/paper';
    // the art is listed in the markup (.mt-art) so the host resolves its paths; data-src is only a fallback
    var IMG = {}, pending = 0, loaded = false;
    function ok() { if (--pending === 0) { loaded = true; kick(); } }
    Object.keys(FILES).forEach(function (k) {
      pending++;
      var im = box.querySelector && box.querySelector('.mt-art img[data-k="' + k + '"]');
      if (!im) { im = new Image(); im.src = base + FILES[k] + '.webp'; }
      IMG[k] = im;
      if (im.complete && im.naturalWidth) ok();
      else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', function () { im.__bad = true; ok(); }, { once: true }); }
    });
    var step = 0, plate = 'empty', prevPlate = null, plateAt = 0, plateMs = 320, actor = null;
    var fx = { 'powder-fall': [0, 0], 'm-guide': [0, 0] };   // [now, target]
    var mk = 0, petals = [], busy = false, tw = null, drag = null, pour = null, timers = [];
    var now = performance.now(), last = now, running = false, hover = null;
    var wob = 0, wobV = 0, bumpAt = -1e9, bumpAmp = 0, parts = [], spd = 0, effort = 0, lastTip = null;
    var cam = { x: 64, y: 64, z: 1 }, camT = { x: 64, y: 64, z: 1, k: .06 }, drift = null, driftNext = now + 2500;

    function later(fn, ms) { timers.push(setTimeout(function () { now = performance.now(); fn(); }, reduce ? 0 : ms * SLOW)); }
    function inOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    function sine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
    function back(t) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    function setPlate(p, ms) { if (p === plate) return; prevPlate = plate; plate = p; plateAt = now; plateMs = (ms || 320) * SLOW; }
    function fxOn(n, on) { fx[n][1] = on ? 1 : 0; if (reduce) fx[n][0] = fx[n][1]; }
    function dims(a) { var s = SPR[a.id]; return [a.w, a.w * s[1] / s[0]]; }
    function anchor(a) {
      var d = dims(a), n = ANC[a.id] || [.5, .5], lx = (n[0] - .5) * d[0], ly = (n[1] - .5) * d[1];
      var c = Math.cos(a.r * RAD), s = Math.sin(a.r * RAD);
      return [a.x + lx * c - ly * s, a.y + lx * s + ly * c];
    }
    function poseAt(a, tx, ty, r) {      // where the sprite centre goes so its anchor lands on (tx, ty)
      var b = { id: a.id, x: 0, y: 0, r: r, w: a.w }, p = anchor(b);
      return { x: tx - p[0], y: ty - p[1], r: r };
    }
    function hit(p, pad) {
      if (!actor) return false;
      var d = dims(actor), c = Math.cos(actor.r * RAD), s = Math.sin(actor.r * RAD), dx = p[0] - actor.x, dy = p[1] - actor.y;
      var lx = dx * c + dy * s, ly = -dx * s + dy * c; pad = pad || 3;
      return Math.abs(lx) <= d[0] / 2 + pad && Math.abs(ly) <= d[1] / 2 + pad;
    }
    function inBowl(p, pad) { pad = pad || 0; return p[0] > BOWL.x - pad && p[0] < BOWL.x + BOWL.w + pad && p[1] > BOWL.y - pad && p[1] < 116; }
    function inTea(x, y, s) { var dx = (x - TEA[0]) / (TEA[2] * (s || 1)), dy = (y - TEA[1]) / (TEA[3] * (s || 1)); return dx * dx + dy * dy <= 1; }
    function moveTo(to, ms, done, kind) {
      if (!actor) { if (done) done(); return; }
      if (reduce || !ms) { actor.x = to.x; actor.y = to.y; actor.r = to.r; if (done) done(); return; }
      tw = { from: { x: actor.x, y: actor.y, r: actor.r }, to: to, at: now, ms: ms * SLOW, done: done, kind: kind || (J ? 'back' : S ? 'sine' : 'inout') }; kick();
    }
    function jolt(a) { if (!reduce && (J || S)) { wobV += a * (J ? 1 : .4); kick(); } }
    function bump(a) { if (!reduce && J) { bumpAt = now; bumpAmp = a; kick(); } }
    function look(x, y, z, k) { if (C && !reduce) { camT = { x: x, y: y, z: z, k: k || .06 }; kick(); } }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function spawn(o) { if (!reduce) { o.at = now; parts.push(o); kick(); } }
    function puff(x, y) { for (var i = 0; i < 12; i++) spawn({ t: 'puff', x: x + rnd(-5, 5), y: y + rnd(-1.5, 1), vx: rnd(-.25, .25), vy: rnd(-.35, -.08), r: rnd(.8, 2), life: rnd(500, 900) }); }
    function splash(x, y, n) {
      for (var i = 0; i < n; i++) spawn({ t: 'drop', x: x + rnd(-1, 1), y: y, vx: rnd(-.55, .55), vy: rnd(-1.1, -.45), g: .07, r: rnd(.3, .6), life: rnd(350, 600) });
      spawn({ t: 'ring', x: x, y: y + .5, r: 1, life: 700 });
    }
    function bubble(x, y) {
      var a = rnd(0, 6.28), d = rnd(0, 5), bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d * .3;
      if (inTea(bx, by, .92)) spawn({ t: 'bubble', x: bx, y: by, r: rnd(.35, .9), life: rnd(300, 650) });
    }
    function round() { return mk < 5 ? 1 : mk < 9 ? 2 : 3; }

    function say() {
      var St = STEPS[step], h = St.h;
      if (step === 3 && mk > 0) h = 'Round ' + round() + ' of 3.';
      if (msg) msg.innerHTML = '<b>' + (step + 1) + '/' + N + ' · ' + St.t + '</b><span>' + h + '</span>';
      dots.forEach(function (d, j) { d.dataset.on = j < step ? 'done' : j === step ? 'now' : ''; });
      stage.setAttribute('aria-label', 'Matcha step ' + (step + 1) + ' of ' + N + ': ' + St.t + '. ' + h + (step < N - 1 ? ' Or press Enter.' : ''));
      stage.dataset.drag = step === 0 || step === 1 || step === 3 || step === 4 ? '1' : '0';
    }
    function enter(i) {
      step = i; busy = false; drag = null;
      if (i === 0) { setPlate('empty'); petals = []; mk = 0; effort = 0; actor = { id: 'loaded-scoop', x: 76.5, y: 37, r: 2, w: 44 }; look(66, 58, 1.35, .05); }
      if (i === 1) { actor = { id: 'teapot', x: 170, y: POT_REST.y, r: 0, w: 124 }; moveTo(POT_REST, 450); look(70, 56, 1.05); }
      if (i === 2) { setPlate('mixed'); actor = { id: 'whisk', x: 48, y: 32, r: -34, w: 34 }; jolt(4); look(58, 56, 1.15); }
      if (i === 3) { mk = 0; fxOn('m-guide', true); look(63.5, 66, 1.65); }
      if (i === 4) { setPlate('foam'); fxOn('m-guide', false); look(66, 56, 1.2); }
      if (i === 5) { look(63.5, 69, 1.75, .2); later(function () { look(64, 64, 1, .012); }, 350); }
      say(); kick();
    }

    /* step actions; each also runs on its own for a tap or Enter */
    function drop() {
      busy = true; look(64, 70, 1.7);
      moveTo({ x: 72, y: 47, r: -18 }, 420, function () {
        actor.id = 'scoop'; jolt(-6);
        if (P) {                                   // grains pour off the scoop and settle into a pile
          var c = anchor(actor);
          for (var i = 0; i < 70; i++) spawn({ t: 'grain', x: c[0] + rnd(-1.2, 1.2), y: c[1] + rnd(-.5, .5), vx: rnd(-.12, .1) - .05, vy: rnd(0, .25), g: rnd(.035, .06), floor: rnd(72.4, 74.6), r: rnd(.25, .5), life: rnd(900, 1300), delay: i * 9 });
          setPlate('powder', 900);
        } else { setPlate('powder'); fxOn('powder-fall', true); later(function () { fxOn('powder-fall', false); }, 650); }
        later(function () { bump(1); if (J) puff(62.5, 72.5); }, P ? 520 : 260);
        later(function () { moveTo({ x: 150, y: 10, r: 20 }, 420, function () { enter(1); }, 'inout'); }, 950);
      });
    }
    function pourStart(auto) {
      if (pour) return;
      pour = { at: now, auto: !!auto }; jolt(3);
      moveTo(POT_POUR, 220); setPlate('pouring', 700); look(66, 52, 1.05);
    }
    function pourStop() {
      if (!pour || pour.done) return;
      pour = null; setPlate('powder'); moveTo(POT_REST, 220);
    }
    function pourDone() {
      pour.done = true; busy = true;
      later(function () {
        setPlate('mixed'); bump(.5);
        moveTo(POT_REST, 240, function () { pour = null; moveTo({ x: 170, y: 6, r: 0 }, 380, function () { enter(2); }, 'inout'); });
      }, 380);
    }
    function pick(cont) {
      busy = true; jolt(-5);
      var q = MPATH[SEQ[0]], to = poseAt(actor, q[0], q[1], 0);
      moveTo(to, 360, function () {
        var d = drag; enter(3); drag = cont ? d : null; bump(.4);
        if (cont && drag) { var t = anchor(actor); drag.off = [t[0] - drag.last[0], t[1] - drag.last[1]]; drag.grab = true; }
      });
    }
    function checkM() {
      var t = anchor(actor), q = MPATH[SEQ[mk]], tol = matchMedia('(pointer: coarse)').matches ? 7 : 5;
      if (q && Math.hypot(t[0] - q[0], t[1] - q[1]) <= tol) {
        var r0 = round(); mk++; jolt(mk % 2 ? 2.5 : -2.5);
        if (mk === SEQ.length) mDone(); else if (round() !== r0) { say(); bump(.35); }
      }
    }
    function mDone() {
      busy = true; drag = null;
      later(function () { setPlate('foam'); fxOn('m-guide', false); bump(.6); moveTo({ x: 75, y: 44.8, r: 0 }, 420, function () { enter(4); }); }, 200);
    }
    function trace(k) {
      busy = true;
      if (k >= SEQ.length) { mk = k; mDone(); return; }
      var q = MPATH[SEQ[k]], to = poseAt(actor, q[0], q[1], k % 2 ? 6 : -6);
      moveTo(to, k ? 170 : 300, function () { var r0 = round(); mk = k + 1; if (round() !== r0) say(); trace(k + 1); }, 'inout');
    }
    function lift() {
      busy = true; drag = null; jolt(6);
      moveTo({ x: actor.x + 16, y: actor.y - 30, r: 14 }, 380, function () {
        moveTo({ x: actor.x + 30, y: -40, r: 24 }, 380, function () { actor = null; sakura(); }, 'inout');
      });
    }
    function sakura() {                     // falls by itself once the whisk is out
      petals = [];
      LAND.forEach(function (L, i) {
        petals.push({ L: L, sx: L.x + (i - 1) * 12 + 4, sy: -8 - i * 6, sr: L.r + 160, at: now + (reduce ? 0 : (150 + i * 260) * SLOW), ms: reduce ? 0 : (1500 + i * 120) * SLOW, x: L.x, y: L.y, vx: 0, vy: 0, r: L.r });
      });
      look(63.5, 60, 1.25, .04);
      later(function () { enter(5); }, 2300);
      kick();
    }
    function auto() {
      if (busy) return;
      if (step === 0) drop(); else if (step === 1) { pourStart(true); }
      else if (step === 2) pick(false); else if (step === 3) trace(mk); else if (step === 4) lift();
      else enter(0);
    }

    /* demo loop for the lab: plays every step by itself, then starts again */
    var demo = 0;
    function demoTick() {
      if (!demo) return;
      if (!busy && !tw && !pour) {
        if (step === 5) { demo = setTimeout(function () { now = performance.now(); enter(0); demo = setTimeout(demoTick, 900); }, 2600); return; }
        now = performance.now(); auto();
      }
      demo = setTimeout(demoTick, step === 0 ? 900 : 600);
    }
    if (playBtn) playBtn.addEventListener('click', function () {
      if (demo) { clearTimeout(demo); demo = 0; playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = 'Play demo'; }
      else { playBtn.setAttribute('aria-pressed', 'true'); playBtn.textContent = 'Stop'; demo = setTimeout(demoTick, 200); }
    });

    /* input: the camera is undone so a drag lands where the finger is */
    function pt(e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * G, y = (e.clientY - r.top) / r.height * G;
      return C ? [(x - 64) / cam.z + cam.x, (y - 64) / cam.z + cam.y] : [x, y];
    }
    stage.addEventListener('pointerdown', function (e) {
      now = performance.now();
      if (busy || !loaded || e.button > 0) return;
      var p = pt(e); drag = { p0: p, last: p, t0: now, moved: false, grab: false };
      try { stage.setPointerCapture(e.pointerId); } catch (x) {}
      if (step === 0 && hit(p, 4)) { drag.grab = true; drag.off = [actor.x - p[0], actor.y - p[1]]; jolt(-4); }
      else if (step === 1 && (hit(p, 2) || inBowl(p, 4))) { drag.grab = true; pourStart(false); }
      else if (step === 2 && hit(p, 5)) { pick(true); }
      else if ((step === 3 || step === 4) && hit(p, 5)) { var t = anchor(actor); drag.grab = true; drag.off = [t[0] - p[0], t[1] - p[1]]; jolt(3); }
      kick();
    });
    stage.addEventListener('pointermove', function (e) {
      now = performance.now(); var p = pt(e); hover = p;
      if (!drag) {                                    // hover cue
        var g = !busy && actor && hit(p, 4) && step < 5;
        stage.style.cursor = g ? (step === 1 || step === 2 ? 'pointer' : 'grab') : 'pointer';
        if (P && step === 5) kick();
        return;
      }
      if (Math.hypot(p[0] - drag.p0[0], p[1] - drag.p0[1]) > 1.8) drag.moved = true;
      var dx = p[0] - drag.last[0]; drag.last = p;
      if (!drag.grab || busy || tw) return;
      stage.style.cursor = 'grabbing';
      if (step === 0) { actor.x = p[0] + drag.off[0]; actor.y = p[1] + drag.off[1]; actor.r = Math.max(-18, Math.min(10, actor.r - dx * .8)); }
      if (step === 3 || step === 4) {
        var tx = Math.max(22, Math.min(106, p[0] + drag.off[0])), ty = Math.max(8, Math.min(step === 3 ? 76 : 74, p[1] + drag.off[1]));
        var r = Math.max(-12, Math.min(12, actor.r * .7 + dx * 2.2)), to = poseAt(actor, tx, ty, r);
        actor.x = to.x; actor.y = to.y; actor.r = r;
        if (step === 3) checkM(); else if (anchor(actor)[1] < BOWL.y - 5) lift();
      }
      kick();
    });
    stage.addEventListener('pointerleave', function () { hover = null; });
    function up(e) {
      now = performance.now();
      if (!drag) return;
      var d = drag, tap = !d.moved && now - d.t0 < 600; drag = null; stage.style.cursor = '';
      if (busy && step !== 1) return;
      if (step === 0) {
        if (d.grab && d.moved) { var c = anchor(actor); if (inBowl(c, 6) && c[1] < BOWL.y + BOWL.h + 6) drop(); else { moveTo({ x: 76.5, y: 37, r: 2 }, 300); jolt(4); } }
        else drop();
      }
      else if (step === 1) { if (pour && !pour.done) { if (now - pour.at < 240) pour.auto = true; else pourStop(); } else if (!pour) pourStart(true); }
      else if (step === 2) { if (!busy) pick(false); }
      else if (step === 3) { if (tap) trace(mk); }
      else if (step === 4) { if (tap) lift(); }
      else enter(0);
      kick();
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', function () { drag = null; if (step === 1) pourStop(); });
    stage.addEventListener('click', function (e) { if (e.detail === 0) { now = performance.now(); auto(); } });   // keyboard: Enter or Space

    /* drawing */
    function paint(im, x, y, w, h) { if (im && im.naturalWidth && !im.__bad) ctx.drawImage(im, x, y, w, h); }
    function pl(name) { return IMG[CUT ? name + '-cut' : name]; }
    function drawPlate(name) {
      if (name === 'powder') { paint(pl('empty'), 0, 0, G, G); paint(IMG.mound, MOUND[0], MOUND[1], MOUND[2], MOUND[3]); paint(IMG.front, 0, 0, G, G); }
      else paint(pl(name), 0, 0, G, G);
    }
    /* holders: the shape the scene sits in, instead of a plain square */
    function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function shadow() {
      ctx.save(); ctx.translate(63.5, 116.6); ctx.scale(1, .13);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 36); g.addColorStop(0, 'rgba(23,24,26,.16)'); g.addColorStop(1, 'rgba(23,24,26,0)');
      ctx.fillStyle = g; ctx.fillRect(-36, -36, 72, 72); ctx.restore();
    }
    function paperIn(path) { ctx.save(); path(); ctx.clip(); paint(IMG.paper, 0, 0, G, G); ctx.restore(); }
    var born = performance.now();
    function holder(t) {
      if (FRAME === 'arch') {
        paperIn(function () { ctx.beginPath(); ctx.moveTo(15, 113); ctx.lineTo(15, 57); ctx.arc(64, 57, 49, Math.PI, 0); ctx.lineTo(113, 113); ctx.closePath(); });
        ctx.fillStyle = 'rgba(23,24,26,.10)'; ctx.fillRect(15, 112.6, 98, .5);
      } else if (FRAME === 'blob') {
        paperIn(function () {
          ctx.beginPath();
          for (var i = 0; i <= 120; i++) {
            var a = i / 120 * Math.PI * 2, r = 52 * (1 + .055 * Math.sin(3 * a + t * .32) + .035 * Math.sin(5 * a - t * .23) + .02 * Math.sin(2 * a + t * .17));
            var x = 64 + Math.cos(a) * r, y = 63 + Math.sin(a) * r * .97;
            if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          }
          ctx.closePath();
        });
      } else if (FRAME === 'washi') {
        var deckle = function () {
          ctx.beginPath(); var pts = [], i, n = 0;
          for (i = 0; i <= 50; i++) pts.push([13 + i * 2.04, 11 + (hash(n++) - .5) * 1.3]);
          for (i = 0; i <= 50; i++) pts.push([115 + (hash(n++) - .5) * 1.3, 11 + i * 2.02]);
          for (i = 50; i >= 0; i--) pts.push([13 + i * 2.04, 112 + (hash(n++) - .5) * 1.3]);
          for (i = 50; i >= 0; i--) pts.push([13 + (hash(n++) - .5) * 1.3, 11 + i * 2.02]);
          pts.forEach(function (q, j) { if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        };
        ctx.save(); ctx.translate(64, 62); ctx.rotate(-2.2 * RAD); ctx.translate(-64, -62);
        ctx.save(); ctx.translate(1, 1.8); deckle(); ctx.fillStyle = 'rgba(30,40,60,.10)'; ctx.fill(); ctx.restore();
        paperIn(deckle);
        ctx.restore();
        ctx.save(); ctx.translate(64, 10.5); ctx.rotate(3.5 * RAD);             // a strip of sakura washi tape
        ctx.beginPath(); ctx.moveTo(-14, -3.4);
        for (var k2 = 0; k2 <= 6; k2++) ctx.lineTo(14 + (k2 % 2 ? .8 : 0), -3.4 + k2 * 1.13);
        ctx.lineTo(-14, 3.4);
        for (k2 = 6; k2 >= 0; k2--) ctx.lineTo(-14 - (k2 % 2 ? .8 : 0), -3.4 + k2 * 1.13);
        ctx.closePath(); ctx.fillStyle = 'rgba(246,190,205,.78)'; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; for (k2 = -10; k2 <= 10; k2 += 5) { ctx.beginPath(); ctx.arc(k2, 0, .9, 0, 7); ctx.fill(); }
        ctx.restore();
      } else if (FRAME === 'enso') {
        paperIn(function () { ctx.beginPath(); ctx.arc(64, 64, 51, 0, 7); });
        var pr = reduce ? 1 : Math.min(1, (now - born) / 1500), pe = 1 - Math.pow(1 - pr, 3);
        var a0 = -48 * RAD, sw = 322 * RAD * pe, M = 140, outer = [], inner = [];
        for (var i3 = 0; i3 <= M; i3++) {
          var u = i3 / M, a = a0 + sw * u, gu = u * pe;
          var w = .7 + 4.6 * Math.pow(Math.sin(Math.PI * Math.min(1, gu * 1.25 + .06)), .6) * (1 - .4 * gu);
          var r = 55 * (1 + .012 * Math.sin(3 * a + 1)) + (hash(i3) - .5) * .35;
          outer.push([64 + Math.cos(a) * (r + w / 2), 64 + Math.sin(a) * (r + w / 2)]);
          inner.push([64 + Math.cos(a) * (r - w / 2), 64 + Math.sin(a) * (r - w / 2)]);
        }
        ctx.beginPath(); outer.forEach(function (q, j) { if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
        for (i3 = inner.length - 1; i3 >= 0; i3--) ctx.lineTo(inner[i3][0], inner[i3][1]);
        ctx.closePath(); ctx.fillStyle = 'rgba(38,46,30,.82)'; ctx.fill();
        ctx.strokeStyle = 'rgba(208,220,236,.55)'; ctx.lineWidth = .25;          // dry-brush streaks
        for (var sI = 0; sI < 3; sI++) {
          ctx.beginPath(); var off = (sI - 1) * 1.1;
          for (i3 = Math.round(M * .55); i3 <= M; i3++) { var a4 = a0 + sw * i3 / M, r4 = 55 + off; if (hash(i3 + sI * 300) > .35) ctx.lineTo(64 + Math.cos(a4) * r4, 64 + Math.sin(a4) * r4); else ctx.moveTo(64 + Math.cos(a4) * r4, 64 + Math.sin(a4) * r4); }
          ctx.stroke();
        }
        if (pr < 1) kick();
      }
      shadow();
    }
    var fade = null;
    function edgeFade() {                 // tools dissolve at the edges instead of being cut off
      if (!fade) {
        fade = document.createElement('canvas'); fade.width = fade.height = 128;
        var fc = fade.getContext('2d'), id = fc.createImageData(128, 128);
        for (var y = 0; y < 128; y++) for (var x = 0; x < 128; x++) {
          var d = Math.min(x, y, 127 - x, 127 - y), a = Math.min(1, d / 9); a = a * a * (3 - 2 * a);
          id.data[(y * 128 + x) * 4 + 3] = Math.round(a * 255);
        }
        fc.putImageData(id, 0, 0);
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(fade, 0, 0, cv.width, cv.height); ctx.restore();
    }
    function size() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), px = Math.round(r.width * dpr);
      if (px > 0 && cv.width !== px) { cv.width = px; cv.height = px; }
    }
    function sprite(id, x, y, r, w, alpha) {
      var im = IMG[id], s = SPR[id], h = w * s[1] / s[0];
      ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.translate(x, y); ctx.rotate(r * RAD);
      paint(im, -w / 2, -h / 2, w, h); ctx.restore();
    }
    function teaClip() { ctx.beginPath(); ctx.ellipse(TEA[0], TEA[1], TEA[2], TEA[3], 0, 0, 7); ctx.clip(); }
    function stream() {                 // hot water from the spout, drawn live so it follows the big teapot
      if (!actor || actor.id !== 'teapot' || actor.r > -9) return;
      var s = anchor(actor), w = reduce ? 0 : Math.sin(now / 60) * .35;
      ctx.save(); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s[0], s[1] + .5);
      ctx.quadraticCurveTo(s[0] - 1.6 + w, s[1] + 8, POUR_TO[0] + w * .5, POUR_TO[1]);
      ctx.strokeStyle = 'rgba(214,232,246,.75)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = .55; ctx.stroke();
      ctx.restore();
      if ((J || P) && Math.random() < .5) splash(POUR_TO[0] + rnd(-1, 1), POUR_TO[1] - .5, J ? 2 : 1);
      if (P && Math.random() < .6) spawn({ t: 'drop', x: s[0] + rnd(-.4, .2), y: s[1] + rnd(2, 20), vx: rnd(-.15, .05), vy: rnd(.2, .6), g: .05, r: rnd(.25, .45), life: 380 });
    }
    function steam(t) {                 // three soft strands once there is hot water in the bowl
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
      for (var i = 0; i < 3; i++) {
        var bx = 53 + i * 10.5, ph = t * (.9 + i * .17) + i * 2.1, top = 22 + i * 4;
        for (var y = 62; y > top; y -= 2) {
          var u = (62 - y) / (62 - top), a = .32 * Math.sin(Math.PI * u) * (.65 + .35 * Math.sin(t * .7 + i));
          var x1 = bx + Math.sin(y * .16 + ph) * 2.6 * u, x2 = bx + Math.sin((y - 2) * .16 + ph) * 2.6 * u;
          ctx.strokeStyle = (CUT ? 'rgba(150,168,192,' + (a * 1.2).toFixed(3) : 'rgba(255,255,255,' + a.toFixed(3)) + ')';
          ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y - 2); ctx.stroke();
        }
      }
      ctx.restore();
    }
    function shimmer(t) {
      ctx.save(); teaClip();
      var x = TEA[0] + Math.sin(t * .45) * 16, g = ctx.createRadialGradient(x, TEA[1] - 1, 0, x, TEA[1] - 1, 11);
      g.addColorStop(0, 'rgba(255,255,240,.32)'); g.addColorStop(1, 'rgba(255,255,240,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 12, TEA[1] - 8, 24, 16); ctx.restore();
    }
    function slosh(t) {                 // the surface answers the whisk: faster whisk, bigger waves
      if (spd < .05) return;
      ctx.save(); teaClip(); ctx.lineWidth = .5;
      for (var j = 0; j < 3; j++) {
        ctx.beginPath();
        for (var x = TEA[0] - TEA[2]; x <= TEA[0] + TEA[2]; x += 2) {
          var y = TEA[1] - 3 + j * 2.6 + Math.sin(x * .32 + t * 9 + j * 1.7) * Math.min(1.4, spd * .9);
          if (x === TEA[0] - TEA[2]) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(240,255,200,' + Math.min(.55, spd * .4).toFixed(3) + ')'; ctx.stroke();
      }
      ctx.restore();
    }
    function particles(dt) {
      var live = false;
      parts = parts.filter(function (o) {
        var age = now - o.at - (o.delay || 0); if (age < 0) { live = true; return true; }
        if (age > o.life) return false;
        live = true; var u = age / o.life;
        if (o.t === 'grain') {
          if (o.y < o.floor) { o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > o.floor) o.y = o.floor; }
          ctx.fillStyle = 'rgba(132,190,40,' + (u > .7 ? (1 - u) / .3 : 1).toFixed(3) + ')';
          ctx.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
        } else if (o.t === 'drop') {
          o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
          ctx.fillStyle = 'rgba(232,244,255,' + (1 - u).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill();
        } else if (o.t === 'ring') {
          ctx.strokeStyle = 'rgba(255,255,255,' + (.6 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = .45;
          ctx.beginPath(); ctx.ellipse(o.x, o.y, 1 + u * 9, (1 + u * 9) * .3, 0, 0, 7); ctx.stroke();
        } else if (o.t === 'puff') {
          o.x += o.vx * dt; o.y += o.vy * dt;
          ctx.fillStyle = 'rgba(176,222,96,' + (.45 * (1 - u)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (1 + u * 1.6), 0, 7); ctx.fill();
        } else if (o.t === 'bubble') {
          var rr = o.r * (u < .8 ? .6 + u * .5 : 1.2 + (u - .8) * 3);
          ctx.strokeStyle = 'rgba(255,255,255,' + (u < .8 ? .85 : .85 * (1 - u) / .2).toFixed(3) + ')'; ctx.lineWidth = .3;
          ctx.beginPath(); ctx.arc(o.x, o.y, rr, 0, 7); ctx.stroke();
        }
        return true;
      });
      return live;
    }
    function frame(t) {
      var dt = Math.min(3, (t - last) / 16.7); last = t; now = t; running = false;
      if (!loaded) return;
      size();
      var k = cv.width / G, live = false, ts = now / 1000;
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      if (tw) {
        var u = Math.min(1, (now - tw.at) / tw.ms), e = tw.kind === 'back' ? back(u) : tw.kind === 'sine' ? sine(u) : inOut(u);
        actor.x = tw.from.x + (tw.to.x - tw.from.x) * e; actor.y = tw.from.y + (tw.to.y - tw.from.y) * e; actor.r = tw.from.r + (tw.to.r - tw.from.r) * e;
        if (u >= 1) { var dn = tw.done; tw = null; if (dn) dn(); }
        live = true;
      }
      if (pour && !pour.done && (pour.auto || (drag && drag.grab)) && now - pour.at >= (reduce ? 0 : 700 * SLOW)) pourDone();
      if (pour) live = true;
      // springs: tool wobble and the camera
      if (Math.abs(wob) > .01 || Math.abs(wobV) > .01) { wobV += -wob * .22 * dt; wobV *= Math.pow(.8, dt); wob += wobV * dt; live = true; } else { wob = 0; wobV = 0; }
      if (C) {
        var kk = 1 - Math.pow(1 - camT.k, dt);
        cam.x += (camT.x - cam.x) * kk; cam.y += (camT.y - cam.y) * kk; cam.z += (camT.z - cam.z) * kk;
        if (Math.abs(camT.z - cam.z) > .001 || Math.abs(camT.x - cam.x) > .01 || Math.abs(camT.y - cam.y) > .01) live = true;
        var hw = 64 / cam.z, lo = PAPER[0] + hw, hi = PAPER[0] + PAPER[2] - hw; cam.x = lo > hi ? 64 : Math.max(lo, Math.min(hi, cam.x)); cam.y = lo > hi ? 64 : Math.max(lo, Math.min(hi, cam.y));
      }
      // whisk speed, for the slosh and the foam
      if (actor && actor.id === 'whisk' && step === 3) {
        var tip = anchor(actor);
        if (lastTip) { var dv = Math.hypot(tip[0] - lastTip[0], tip[1] - lastTip[1]); spd += (dv / dt - spd) * .2; if (inTea(tip[0], tip[1], 1.2)) effort = Math.min(1, effort + dv * .0025); if (J && dv > .3 && inTea(tip[0], tip[1], 1.1)) { bubble(tip[0], tip[1]); if (dv > 1.2) bubble(tip[0], tip[1]); } }
        lastTip = tip;
      } else { lastTip = null; spd *= Math.pow(.9, dt); }
      if (spd > .05) live = true;

      if (CUT) { ctx.clearRect(0, 0, G, G); ctx.save(); holder(ts); if (FRAME === 'blob') live = true; }
      else { ctx.fillStyle = '#FFFFFE'; ctx.fillRect(0, 0, G, G); ctx.save(); ctx.beginPath(); ctx.rect(PAPER[0], PAPER[1], PAPER[2], PAPER[3]); ctx.clip(); }   // the box: everything stays on the blue sheet
      if (C) { ctx.translate(64, 64); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); }
      // the bowl, with a little squash when something lands in it
      var bt = (now - bumpAt) / 1000, sq = bt < .7 ? Math.sin(bt * 26) * Math.exp(-bt * 7) * bumpAmp : 0;
      if (sq) live = true;
      ctx.save();
      if (sq) { ctx.translate(63.5, 112); ctx.scale(1 + sq * .035, 1 - sq * .045); ctx.translate(-63.5, -112); }
      var pa = reduce ? 1 : Math.min(1, (now - plateAt) / plateMs);
      if (prevPlate && pa < 1) { drawPlate(prevPlate); live = true; }
      ctx.globalAlpha = pa; drawPlate(plate); ctx.globalAlpha = 1;
      if (step === 3 && (mk > 0 || effort > 0)) { ctx.globalAlpha = .85 * (P ? Math.max(mk / SEQ.length * .6, effort) : mk / SEQ.length); paint(pl('foam'), 0, 0, G, G); ctx.globalAlpha = 1; }   // foam builds as you whisk
      ctx.restore();
      var hot = plate === 'pouring' || plate === 'mixed' || plate === 'foam';
      if (S && hot && step >= 1) { shimmer(ts); live = true; }
      if (P && step === 3) slosh(ts);
      Object.keys(fx).forEach(function (n) {
        var f = fx[n]; if (f[0] !== f[1]) { f[0] += Math.sign(f[1] - f[0]) * Math.min(Math.abs(f[1] - f[0]), .09 * dt); live = true; }
        if (f[0] > 0) { ctx.globalAlpha = f[0]; paint(IMG[n], n === 'm-guide' ? MX : 0, n === 'powder-fall' ? 2.6 : 0, G, G); ctx.globalAlpha = 1; }
      });
      if (step === 3 && !busy) {                       // the five points of the M; the next one breathes
        var nx = SEQ[mk];
        MPATH.forEach(function (q, j) {
          ctx.beginPath(); ctx.arc(q[0], q[1], j === nx ? 1.9 + (reduce ? 0 : .5 * Math.sin(now / 220)) : 1.1, 0, 7);
          ctx.fillStyle = j === nx ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.5)'; ctx.fill();
        });
        live = true;
      }
      if (particles(dt)) live = true;
      stream();
      if (actor) {
        var rest = !drag && !tw && !busy && !reduce;
        var bob = rest && (step === 0 || step === 2) ? Math.sin(now / 420) * .7 : 0;
        var sway = S && rest ? Math.sin(ts * 1.1) * 1.6 : 0;
        if (bob || sway) live = true;
        sprite(actor.id, actor.x, actor.y + bob, actor.r + wob + sway, actor.w);
      }
      if (actor && actor.id !== 'teapot' && anchor(actor)[1] > 62) paint(IMG.front, 0, 0, G, G);   // the front rim covers a tool dipped in the bowl
      if (S && hot && step >= 1) steam(ts);
      if (S && step < 5 && !reduce) {                // now and then a single petal drifts past
        if (!drift && now > driftNext) drift = { at: now, y: rnd(14, 40), ms: rnd(7000, 9000) };
        if (drift) {
          var du = (now - drift.at) / drift.ms;
          if (du >= 1) { drift = null; driftNext = now + rnd(4000, 8000); }
          else sprite('petal', -6 + du * 140, drift.y + Math.sin(du * 9) * 5 + du * 14, du * 520, 5.5, Math.min(1, Math.min(du, 1 - du) * 8) * .9);
        }
        live = true;
      }
      petals.forEach(function (Pt) {
        var u = Pt.ms ? Math.max(0, Math.min(1, (now - Pt.at) / Pt.ms)) : 1, e = 1 - Math.pow(1 - u, 2.2), L = Pt.L;
        if (u < 1) {
          live = true;
          var x = Pt.sx + (L.x - Pt.sx) * e + Math.sin(u * 7 + L.x) * 4 * (1 - u), y = Pt.sy + (L.y - Pt.sy) * e;
          sprite('petal', x, y, Pt.sr + (L.r - Pt.sr) * e, L.w, Math.min(1, u * 4 + .2));
          return;
        }
        var lt = now - Pt.at - Pt.ms, by = 0;
        if (J && lt < 600) { by = -Math.abs(Math.sin(lt / 600 * Math.PI * 2)) * Math.exp(-lt / 220) * 1.6; live = true; if (lt < 40 && !Pt.rung) { Pt.rung = 1; spawn({ t: 'ring', x: Pt.x, y: Pt.y + .6, r: 1, life: 600 }); } }
        if (P) {                                     // landed petals float, and drift away from the cursor
          if (hover && step === 5) { var dx = Pt.x - hover[0], dy = Pt.y - hover[1], d = Math.hypot(dx, dy); if (d < 12 && d > .01) { Pt.vx += dx / d * (12 - d) * .012 * dt; Pt.vy += dy / d * (12 - d) * .004 * dt; } }
          Pt.vx *= Math.pow(.94, dt); Pt.vy *= Math.pow(.94, dt);
          Pt.x += Pt.vx * dt; Pt.y += Pt.vy * dt; Pt.r += Pt.vx * 4 * dt;
          var ex = (Pt.x - TEA[0]) / (TEA[2] - 4), ey = (Pt.y - TEA[1]) / (TEA[3] - 1.5), ed = Math.hypot(ex, ey);
          if (ed > 1) { Pt.x = TEA[0] + ex / ed * (TEA[2] - 4); Pt.y = TEA[1] + ey / ed * (TEA[3] - 1.5); Pt.vx *= -.4; Pt.vy *= -.4; }
          if (Math.abs(Pt.vx) + Math.abs(Pt.vy) > .005) live = true;
          by += Math.sin(ts * 1.3 + Pt.L.x) * .25; live = true;
        }
        if (S) { by += Math.sin(ts * 1.1 + Pt.L.x) * .2; live = true; }
        sprite('petal', Pt.x, Pt.y + by, Pt.r, L.w);
      });
      ctx.restore();
      if (CUT) edgeFade();
      if (live) kick();
    }
    function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
    if ('ResizeObserver' in window) new ResizeObserver(kick).observe(stage); else addEventListener('resize', kick);
    enter(0);
  }
  when('.mt-stage', function () { document.querySelectorAll('.mt-stage').forEach(matchaBowl); });


  /* ---- case study: left rail scroll-spy + smooth anchors ---- */
  when('#cs-rail', function (nav) {
    var links = [].slice.call(nav.querySelectorAll('a[data-sec]')), raf = 0;
    function q(s) { return document.querySelector(s); }
    function update() {
      raf = 0;
      var locked = q('[data-nda-locked]'), isLocked = !!locked && locked.style.display === 'none';
      nav.dataset.unlocked = isLocked ? '0' : '1';
      var head = q('.cs-head'), foot = q('.lp-foot');
      // a page drawn at its full height (a design canvas) has nothing to scroll: pin the rail
      // beside the top of the case study and keep it visible instead of floating it mid-page
      var tall = document.documentElement.scrollHeight <= innerHeight + 4 && innerHeight > 1600;
      nav.dataset.tall = tall ? '1' : '0';
      if (tall) { var hb = head || q('main'); nav.style.top = ((hb ? hb.getBoundingClientRect().top + scrollY : 120) + 8) + 'px'; nav.dataset.show = '1'; }
      else { nav.style.top = ''; nav.dataset.show = head && head.getBoundingClientRect().bottom < innerHeight * .4 && !(foot && foot.getBoundingClientRect().top < innerHeight * .8) ? '1' : '0'; }
      var line = innerHeight * .35, cur = links[0];
      links.forEach(function (a) { var s = document.getElementById(a.dataset.sec);
        if (s && s.offsetParent && s.getBoundingClientRect().top <= line) cur = a; });
      if (isLocked) { var g = q('#nda-gate'); if (g && g.getBoundingClientRect().top <= line) cur = nav.querySelector('[data-gate-item]') || cur; }
      links.forEach(function (a) { a.dataset.active = a === cur ? '1' : '0'; });
    }
    function on() { if (!raf) raf = requestAnimationFrame(update); }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); setInterval(on, 900); update();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-sec], a.cs-skip');
    if (!a) return;
    var id = a.dataset.sec || (a.getAttribute('href') || '').slice(1);
    var locked = document.querySelector('[data-nda-locked]');
    if (a.hasAttribute('data-locked-item') && locked && locked.style.display === 'none') id = 'nda-gate';
    var t = document.getElementById(id); if (!t) return;
    e.preventDefault();
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 84, behavior: reduce ? 'auto' : 'smooth' });
  });
  /* ---- project cursor: over a project thumbnail the pointer becomes a dark pill that
          reads "View project" (or "Visit site" for an outside link) and trails the mouse.
          Its top-left corner is sharp and sits on the pointer, so it still reads as a cursor ---- */
  (function () {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || document.querySelector('.v2-vp')) return;
    var css = document.createElement('style');
    css.textContent =
      'a.lp-card, a.lp-card *{cursor:none}' +
      '.v2-vp{position:fixed;left:0;top:0;z-index:70;pointer-events:none;display:inline-flex;align-items:center;gap:8px;' +
      'padding:11px 16px 11px 18px;border-radius:3px 999px 999px 999px;background:#1D1D22;transform-origin:0 0;color:#fff;white-space:nowrap;' +
      'font:500 14px/1 "Figtree",var(--sans,system-ui);letter-spacing:.01em;box-shadow:0 12px 30px -12px rgba(20,16,30,.5);' +
      'opacity:0;scale:.4;transition:opacity .2s ease,scale .32s cubic-bezier(.2,.9,.25,1.25);will-change:transform}' +
      '.v2-vp[data-on="1"]{opacity:1;scale:1}' +
      '.v2-vp svg{width:15px;height:15px;transition:transform .3s cubic-bezier(.2,.8,.25,1.3)}' +
      '.v2-vp[data-down="1"]{scale:.9}' +
      '@media (prefers-reduced-motion:reduce){.v2-vp{transition:opacity .15s ease}}';
    document.head.appendChild(css);
    var el = document.createElement('div'); el.className = 'v2-vp'; el.setAttribute('aria-hidden', 'true');
    var IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
    var OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
    document.body.appendChild(el);
    var mx = -200, my = -200, x = mx, y = my, on = false, raf = 0, label = '';
    function tick() {
      raf = 0;
      var k = reduce ? 1 : .22;
      x += (mx - x) * k; y += (my - y) * k;
      el.style.transform = 'translate(' + (x + 2).toFixed(1) + 'px,' + (y + 2).toFixed(1) + 'px)';   // the sharp top-left corner is the pointer tip
      if (Math.abs(mx - x) > .3 || Math.abs(my - y) > .3) raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      var card = e.target.closest && e.target.closest('a.lp-card');
      var want = !!card;
      if (want) {
        var ext = card.target === '_blank' || /^https?:/.test(card.getAttribute('href') || '');
        var l = ext ? 'out' : 'in';
        if (l !== label) { label = l; el.innerHTML = '<span>' + (ext ? 'Visit site' : 'View project') + '</span>' + (ext ? OUT : IN); }
        if (!on) { x = mx; y = my; }
      }
      if (want !== on) { on = want; el.dataset.on = on ? '1' : '0'; }
      kick();
    }, { passive: true });
    addEventListener('pointerdown', function () { if (on) el.dataset.down = '1'; });
    addEventListener('pointerup', function () { el.dataset.down = '0'; });
    document.addEventListener('mouseleave', function () { on = false; el.dataset.on = '0'; });
    addEventListener('scroll', function () {   // the page moves under a still mouse: re-check what is under it
      var t = document.elementFromPoint(mx, my), want = !!(t && t.closest && t.closest('a.lp-card'));
      if (want !== on) { on = want; el.dataset.on = on ? '1' : '0'; }
    }, { passive: true });
  })();

  /* ---- back to top: a small dock button, bottom right, on every page ----
          appears after the first screen, rides above the footer card when the footer comes in,
          and on a page drawn at full height (a design canvas) it sits just above the footer */
  (function () {
    if (document.querySelector('.v2-top')) return;
    var css = document.createElement('style');
    css.textContent =
      '.v2-top{position:fixed;right:clamp(16px,2.4vw,28px);bottom:clamp(16px,2.4vw,28px);z-index:60;width:46px;height:46px;padding:0;border:0;border-radius:14px;' +
      'display:grid;place-items:center;cursor:pointer;color:#1D1D22;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);' +
      'box-shadow:0 0 0 1px rgba(29,29,34,.08),0 12px 28px -14px rgba(40,30,60,.45);opacity:0;transform:translateY(10px);pointer-events:none;' +
      'transition:opacity .25s ease,transform .25s ease,background-color .2s ease}' +
      '.v2-top[data-show="1"]{opacity:1;transform:none;pointer-events:auto}' +
      '.v2-top:hover{background:#FFF5EC;transform:translateY(-2px)}' +
      '.v2-top:focus-visible{outline:2px solid #1D1D22;outline-offset:3px}' +
      '.v2-top svg{width:20px;height:20px}' +
      '.v2-top::after{content:"back to top";position:absolute;right:calc(100% + 8px);top:50%;translate:0 -50%;padding:4px 9px;border-radius:8px;background:#1D1D22;color:#fff;' +
      'font:500 12px/1 var(--sans,system-ui);letter-spacing:.02em;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}' +
      '.v2-top:hover::after,.v2-top:focus-visible::after{opacity:1}' +
      '.v2-top[data-tall="1"]{position:absolute;bottom:auto}' +
      '@media (prefers-reduced-motion:reduce){.v2-top{transition:none}}';
    document.head.appendChild(css);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'v2-top'; btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5.5 11.5 6.5-6.5 6.5 6.5"/></svg>';
    btn.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); btn.blur(); });
    document.body.appendChild(btn);
    var raf = 0;
    function place() {
      raf = 0;
      var foot = document.querySelector('.lp-foot');
      var tall = document.documentElement.scrollHeight <= innerHeight + 4 && innerHeight > 1600;
      btn.dataset.tall = tall ? '1' : '0';
      if (tall) {
        var ft = foot ? foot.getBoundingClientRect().top + scrollY : document.documentElement.scrollHeight - 80;
        btn.style.top = (ft - 62) + 'px'; btn.style.bottom = ''; btn.dataset.show = '1'; return;
      }
      btn.style.top = '';
      var base = innerWidth < 640 ? 16 : Math.min(28, Math.max(16, innerWidth * .024));
      var lift = foot ? innerHeight - foot.getBoundingClientRect().top + 16 : 0;
      btn.style.bottom = Math.max(base, lift) + 'px';
      btn.dataset.show = scrollY > innerHeight * .6 ? '1' : '0';
    }
    function on() { if (!raf) raf = requestAnimationFrame(place); }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); setInterval(on, 1000); place();
  })();
  /* ---- click a figure to see it large ---- */
  var lb = null;
  function closeLb() { if (!lb || lb.hidden) return; lb.dataset.in = '0'; document.documentElement.style.overflow = '';
    setTimeout(function () { lb.hidden = true; lb.querySelector('img').src = ''; }, 200); }
  document.addEventListener('click', function (e) {
    return; /* image popups are switched off site-wide */
    var im = e.target.closest && e.target.closest('img[data-zoom]');
    if (!im) { if (lb && !lb.hidden && (e.target === lb || e.target.closest('.v2-lb-x'))) closeLb(); return; }
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'v2-lb'; lb.hidden = true;
      lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<button type="button" class="v2-lb-x">close ✕</button><figure><img alt=""><figcaption></figcaption></figure>';
      document.body.appendChild(lb);
      addEventListener('keydown', function (k) { if (k.key === 'Escape') closeLb(); });
    }
    var fig = im.closest('figure'), cap = fig && fig.querySelector('figcaption');
    lb.querySelector('img').src = im.currentSrc || im.src; lb.querySelector('img').alt = im.alt || '';
    lb.querySelector('figcaption').textContent = cap ? cap.textContent : '';
    lb.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.dataset.in = '1'; });
    lb.querySelector('.v2-lb-x').focus();
  });
  /* ---- compare slider: first iteration vs final ---- */
  /* Delegated on the document, so it keeps working when a page section is
     re-rendered, and driven by pointer events, so a swipe anywhere on the
     image works on touch screens (an invisible range thumb cannot be grabbed). */
  function cmpSet(c, v) {
    v = Math.max(0, Math.min(100, v));
    c.style.setProperty('--pos', v + '%');
    var r = c.querySelector('.cs-cmp-range'); if (r && String(r.value) !== String(Math.round(v))) r.value = Math.round(v);
  }
  function cmpAt(c, x) { var b = c.getBoundingClientRect(); return b.width ? (x - b.left) / b.width * 100 : 50; }
  if (!window.__v2cmp) {
    window.__v2cmp = true;
    var drag = null;
    document.addEventListener('input', function (e) {
      var r = e.target; if (!r.classList || !r.classList.contains('cs-cmp-range')) return;
      var c = r.closest('.cs-cmp'); if (c) c.style.setProperty('--pos', r.value + '%');
    }, true);
    document.addEventListener('pointerdown', function (e) {
      var c = e.target.closest && e.target.closest('.cs-cmp'); if (!c || e.button > 0) return;
      drag = { c: c, id: e.pointerId, x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' };
      if (drag.on) { e.preventDefault(); cmpSet(c, cmpAt(c, e.clientX)); }
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        var dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { drag = null; return; }      /* vertical: let the page scroll */
        drag.on = true;
      }
      e.preventDefault(); cmpSet(drag.c, cmpAt(drag.c, e.clientX));
    }, { capture: true, passive: false });
    function end(e) {
      if (drag && !drag.on && e.type === 'pointerup' && drag.c) cmpSet(drag.c, cmpAt(drag.c, e.clientX));   /* tap to jump */
      drag = null;
    }
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', function () { drag = null; }, true);
  }
  function bindCmp() {
    document.querySelectorAll('.cs-cmp').forEach(function (c) {
      if (c.style.getPropertyValue('--pos')) return;
      var r = c.querySelector('.cs-cmp-range'); cmpSet(c, r ? +r.value : 50);
    });
  }
  /* ---- step carousel: auto-advances, pause, click a segment to jump ---- */
  function bindStp() {
    document.querySelectorAll('.stp').forEach(function (st) {
      if (st.__b) return; st.__b = true;
      var figs = st.querySelectorAll('.stp-media > figure'), segs = st.querySelectorAll('.seg'), caps = st.querySelectorAll('.stp-cap > div');
      var n = figs.length, i = 0, ms = parseInt(st.dataset.ms || '3800', 10), t = 0, btn = st.querySelector('.stp-play');
      st.style.setProperty('--stp-ms', ms + 'ms');
      function show(k) {
        i = (k + n) % n;
        for (var j = 0; j < n; j++) {
          figs[j].dataset.on = j === i ? '1' : '0'; if (caps[j]) caps[j].dataset.on = j === i ? '1' : '0';
          segs[j].dataset.done = j < i ? '1' : '0'; segs[j].dataset.on = j === i ? '1' : '0'; segs[j].dataset.reset = j === i ? '1' : '0';
        }
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (segs[i]) segs[i].dataset.reset = '0'; }); });
        clearTimeout(t); if (st.dataset.paused !== '1' && !reduce) t = setTimeout(function () { show(i + 1); }, ms);
      }
      segs.forEach(function (s, k) { s.addEventListener('click', function () { show(k); }); });
      if (btn) btn.addEventListener('click', function () {
        var p = st.dataset.paused === '1'; st.dataset.paused = p ? '0' : '1';
        btn.setAttribute('aria-label', p ? 'Pause' : 'Play'); btn.querySelector('.ic-pause').style.display = p ? '' : 'none'; btn.querySelector('.ic-play').style.display = p ? 'none' : '';
        if (p) show(i); else clearTimeout(t);
      });
      if (reduce) st.dataset.paused = '1';
      show(0);
    });
  }
  /* ---- cover flow ---- */
  function bindCfl() {
    document.querySelectorAll('.cfl').forEach(function (cf) {
      if (cf.__b) return; cf.__b = true;
      var cards = cf.querySelectorAll('.cfl-track > button'), dots = cf.querySelectorAll('.cfl-dots button'), cap = cf.querySelector('.cfl-cap'), i = 0;
      function show(k) {
        i = Math.max(0, Math.min(cards.length - 1, k));
        cards.forEach(function (c, j) {
          var d = j - i, a = Math.abs(d);
          c.style.transform = 'translateX(calc(-50% + ' + (d * 34 + (d ? Math.sign(d) * 18 : 0)) + '%)) rotateY(' + (-Math.sign(d) * Math.min(a, 1) * 52) + 'deg) scale(' + (a ? .82 : 1) + ')';
          c.style.zIndex = String(50 - a); c.style.opacity = a > 3 ? '0' : String(1 - a * .18);
          c.style.filter = a ? 'saturate(.6)' : 'none'; c.setAttribute('aria-current', a ? 'false' : 'true');
        });
        dots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'true' : 'false'); });
        if (cap) cap.textContent = cards[i].getAttribute('data-cap') || '';
      }
      cards.forEach(function (c, j) { c.addEventListener('click', function () { show(j); }); });
      dots.forEach(function (d, j) { d.addEventListener('click', function () { show(j); }); });
      show(Math.floor(cards.length / 2));
    });
  }
  when('.cs-cmp, .stp, .cfl', function () { bindCmp(); bindStp(); bindCfl();
    if ('MutationObserver' in window) new MutationObserver(function () { bindCmp(); bindStp(); bindCfl(); }).observe(document.body, { childList: true, subtree: true });
  });
})();

/* hover magnifier: inside a plate marked data-magnify, the image zooms 2x toward the pointer */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover)').matches) return;
  document.addEventListener('pointermove', function (e) {
    var plate = e.target && e.target.closest && e.target.closest('[data-magnify]');
    if (!plate) return;
    var img = plate.querySelector('img');
    if (!img || !img.offsetWidth) return;
    var r = plate.getBoundingClientRect();
    var x = (e.clientX - r.left - img.offsetLeft) / img.offsetWidth;
    var y = (e.clientY - r.top - img.offsetTop) / img.offsetHeight;
    x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y));
    img.style.transformOrigin = (x * 100).toFixed(1) + '% ' + (y * 100).toFixed(1) + '%';
  }, { passive: true });
})();

/* photo card stacks (.pile): a click or tap keeps the card raised with its caption showing,
   until another card is chosen or the same card is clicked again */
(function () {
  document.addEventListener('click', function (e) {
    var card = e.target && e.target.closest && e.target.closest('.pile .tilecard');
    var piles = document.querySelectorAll('.pile');
    if (!card) {
      if (!(e.target && e.target.closest && e.target.closest('.pile'))) {
        piles.forEach(function (p) { p.querySelectorAll('.tilecard.is-on').forEach(function (c) { c.classList.remove('is-on'); }); });
      }
      return;
    }
    var on = card.classList.contains('is-on');
    card.parentElement.querySelectorAll('.tilecard.is-on').forEach(function (c) { c.classList.remove('is-on'); });
    if (!on) card.classList.add('is-on');
  });
})();
