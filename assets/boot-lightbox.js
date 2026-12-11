// Click any screen to expand it in place, instead of leaving the page.
(function () {
  var box, img, cap;

  function build() {
    if (box) return;
    box = document.createElement('div');
    box.id = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.hidden = true;
    box.innerHTML =
      '<button type="button" class="lb-close" aria-label="Close">close ✕</button>' +
      '<figure class="lb-fig"><img alt=""><figcaption class="lb-cap"></figcaption></figure>';
    document.body.appendChild(box);
    img = box.querySelector('img');
    cap = box.querySelector('.lb-cap');
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.lb-close')) close();
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  function open(src, alt, caption) {
    build();
    img.src = src;
    img.alt = alt || '';
    cap.textContent = caption || '';
    cap.hidden = !caption;
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { box.dataset.in = '1'; });
    box.querySelector('.lb-close').focus();
  }

  function close() {
    if (!box || box.hidden) return;
    box.dataset.in = '0';
    document.documentElement.style.overflow = '';
    var v = box.querySelector('video');
    if (v) v.pause();
    setTimeout(function () {
      box.hidden = true;
      img.src = '';
      if (v) v.removeAttribute('src');
    }, 200);
  }

  function openVideo(src, label, caption) {
    build();
    img.hidden = true;
    var v = box.querySelector('video');
    if (!v) {
      v = document.createElement('video');
      v.autoplay = true; v.loop = true; v.muted = true; v.controls = true;
      v.setAttribute('playsinline', '');
      img.parentNode.insertBefore(v, img);
    }
    v.hidden = false;
    v.src = src;
    v.setAttribute('aria-label', label || '');
    cap.textContent = caption || '';
    cap.hidden = !caption;
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { box.dataset.in = '1'; });
    v.play().catch(function () {});
    box.querySelector('.lb-close').focus();
  }

  document.addEventListener('click', function (e) {
    /* image and video popups are switched off site-wide; zoom links stay on the page */
    var z = e.target.closest && e.target.closest('a.plate.zoom');
    if (z) e.preventDefault();
    return;
    var vb = e.target.closest && e.target.closest('.vidbox');
    if (vb) {
      var vid = vb.querySelector('video');
      var card = vb.closest('.col-4, .plate');
      var head = card && card.parentElement ? card.parentElement.querySelector('h3') : null;
      if (vid) openVideo(vid.getAttribute('src'), vid.getAttribute('aria-label'), head && head.textContent);
      return;
    }
    var a = e.target.closest && e.target.closest('a.plate.zoom');
    if (!a) return;
    e.preventDefault();
    if (img) img.hidden = false;
    var lv = box && box.querySelector('video');
    if (lv) { lv.hidden = true; lv.pause(); }
    var shot = a.querySelector('img');
    var wrap = a.parentElement;
    var fig = wrap && wrap.querySelector ? wrap.querySelector('.fig') : null;
    open(a.getAttribute('href'), shot && shot.alt, fig && fig.textContent);
  });
})();
