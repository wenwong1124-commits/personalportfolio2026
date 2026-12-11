// Custom cursor: a coral dot at the pointer, a hairline ring trailing behind it.
(function () {
  var CURSOR_ENABLED = false; // paused on request; set to true to restore
  if (!CURSOR_ENABLED) return;
  if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = document.createElement('style');
  css.textContent = [
    '@media (hover: hover){ html.has-cursor, html.has-cursor *{ cursor:none !important } }',
    '.cur-dot,.cur-ring{position:fixed;top:0;left:0;z-index:9999;pointer-events:none;border-radius:50%;',
    '  will-change:transform;mix-blend-mode:normal}',
    '.cur-dot{width:7px;height:7px;background:var(--accent-vivid,#C2531F);margin:-3.5px 0 0 -3.5px}',
    '.cur-ring{width:34px;height:34px;margin:-17px 0 0 -17px;border:1px solid var(--accent-vivid,#C2531F);',
    '  opacity:.55;transition:width 220ms cubic-bezier(.2,.7,.2,1),height 220ms cubic-bezier(.2,.7,.2,1),',
    '  margin 220ms cubic-bezier(.2,.7,.2,1),opacity 220ms ease,background-color 220ms ease}',
    '.cur-ring[data-on="link"]{width:56px;height:56px;margin:-28px 0 0 -28px;opacity:.9}',
    '.cur-ring[data-on="text"]{width:3px;height:26px;margin:-13px 0 0 -1.5px;border-radius:2px;',
    '  background:var(--accent-vivid,#C2531F);opacity:.5}',
    '.cur-ring[data-on="drag"]{width:64px;height:64px;margin:-32px 0 0 -32px;opacity:.35;',
    '  background:color-mix(in oklch, var(--accent-vivid,#C2531F) 18%, transparent)}',
    '.cur-dot[data-hide="1"],.cur-ring[data-hide="1"]{opacity:0}'
  ].join('');
  document.head.appendChild(css);
  document.documentElement.classList.add('has-cursor');

  var dot = document.createElement('div'); dot.className = 'cur-dot';
  var ring = document.createElement('div'); ring.className = 'cur-ring';
  dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring); document.body.appendChild(dot);

  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = 0;

  function frame() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    raf = requestAnimationFrame(frame);
  }
  frame();

  var LINK = 'a,button,.btn,[role="button"],.chip,.logrow,.wcard,.metric,input,select,textarea,.sticker,image-slot';
  addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.dataset.hide = ring.dataset.hide = '0';
    var t = e.target;
    var state = '';
    if (t.closest && t.closest(LINK)) state = 'link';
    else if (t.closest && t.closest('.shot, img')) state = 'drag';
    else if (t.closest && t.closest('p, h1, h2, h3, li, figcaption')) state = 'text';
    if (ring.dataset.on !== state) ring.dataset.on = state;
  }, { passive: true });

  addEventListener('pointerdown', function () { ring.dataset.on = 'drag'; });
  addEventListener('pointerup', function () { ring.dataset.on = ''; });
  document.addEventListener('mouseleave', function () { dot.dataset.hide = ring.dataset.hide = '1'; });
  addEventListener('blur', function () { dot.dataset.hide = ring.dataset.hide = '1'; });
})();
