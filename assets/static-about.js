/* About page: rotating fact and the taped photo that drifts with the cursor (static rebuild). */
(function () {
  var facts = [
    'Ex-psychology student, still taking notes on everyone',
    'Has opinions about matcha whisks',
    '400+ programmes, and I remember the bad ones',
    'Paints in oils, badly, happily',
    'Will relocate for a good problem'
  ];
  function init() {
    var el = document.querySelector('.fact');
    if (el) {
      var i = 0;
      el.textContent = facts[0];
      setInterval(function () { i = (i + 1) % facts.length; el.textContent = facts[i]; }, 3800);
    }
    var card = document.querySelector('.photo-card');
    if (!card) return;
    card.style.transition = 'transform 420ms cubic-bezier(.2,.7,.3,1)';
    var raf = 0, tx = 0, ty = 0, rot = 1.6;
    var apply = function () {
      raf = 0;
      card.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
    };
    window.addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      tx = nx * 18; ty = ny * 12; rot = 1.6 + nx * 2.2;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
