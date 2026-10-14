// Feature clips loop continuously; clicking one opens it large.
(function () {
  function wire() {
    var vids = [].slice.call(document.querySelectorAll('.vidbox video'));
    if (!vids.length) return false;
    vids.forEach(function (v) {
      if (v.__wired) return;
      v.__wired = true;
      v.muted = true;
      v.loop = true;
      v.setAttribute('playsinline', '');
      var go = function () { v.play().catch(function () {}); };
      go();
      v.addEventListener('canplay', go, { once: true });
      v.addEventListener('pause', function () {
        if (!v.__stopped) go();
      });
    });
    return true;
  }

  var tries = 0;
  (function tick() {
    if (wire() || ++tries > 400) {
      if ('MutationObserver' in window) {
        var root = document.getElementById('dc-root') || document.body, queued = false;
        new MutationObserver(function () {
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () { queued = false; wire(); });
        }).observe(root, { childList: true, subtree: true });
      }
      return;
    }
    setTimeout(tick, 60);
  })();
})();
