/* Scales the fixed-size drawing stages (device photo, image loop) to their card.
   The CSS does this with tan(atan2()) and container units, which some Safari versions
   cannot resolve; this sets the same scale as --k so every browser gets it. */
(function () {
  function base(el) {
    if (el.classList.contains('dv-stage')) return el.closest('.lp-grid--feature, .cs-fan') ? 1280 : 909.333;
    if (el.classList.contains('lo-stage')) return el.classList.contains('lo-stage--wide') ? 960 : 400;
    return 0;
  }
  function box(el) {
    var p = el.parentElement;
    while (p && getComputedStyle(p).containerType.indexOf('inline-size') < 0) p = p.parentElement;
    return p || el.parentElement;
  }
  function fit(el) {
    var b = base(el), c = box(el);
    if (!b || !c) return;
    var cs = getComputedStyle(c);
    var w = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (w > 0) el.style.setProperty('--k', (w / b).toFixed(5));
  }
  function init() {
    var els = [].slice.call(document.querySelectorAll('.dv-stage, .lo-stage'));
    els.forEach(fit);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { els.forEach(fit); });
      els.forEach(function (el) { ro.observe(box(el)); });
    } else {
      window.addEventListener('resize', function () { els.forEach(fit); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
