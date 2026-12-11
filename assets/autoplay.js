// Autoplay clips: muted, looping, and started whenever they come into view (iOS needs muted + playsinline).
(function () {
  function prep(v) {
    if (v.__ap) return; v.__ap = true;
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    var go = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
    v.__go = go;
    v.addEventListener('canplay', go);
    if (io) io.observe(v); else go();
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) e.target.__go(); });
  }, { rootMargin: '200px 0px' }) : null;
  function scan() { [].forEach.call(document.querySelectorAll('video[autoplay]'), prep); }
  scan();
  document.addEventListener('DOMContentLoaded', scan);
  window.addEventListener('load', scan);
  // first touch anywhere unlocks playback on browsers that held it back
  ['touchstart', 'click'].forEach(function (t) {
    window.addEventListener(t, function () { [].forEach.call(document.querySelectorAll('video[autoplay]'), function (v) { v.__go && v.__go(); }); }, { once: true, passive: true });
  });
})();
