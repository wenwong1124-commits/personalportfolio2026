/* Contact page: mail form, flip card and QR code (static rebuild of the canvas logic). */
(function () {
  function email() {
    return window.__mailAddr ? window.__mailAddr() : ['wenwong1124', 'gmail.com'].join('@');
  }

  function vcard() {
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Wong;Wendy',
      'FN:Wendy Wong',
      'TITLE:Product & UX designer',
      'ORG:CPII',
      'EMAIL:' + email(),
      'URL:https://www.linkedin.com/in/wendy-wong-512918174/',
      'END:VCARD'
    ].join('\n') + '\n';
  }

  function wireCard(tries) {
    tries = tries || 0;
    var box = document.getElementById('qrbox');
    var link = document.getElementById('vcf');
    if (!box || !link) return;
    var text = vcard();
    if (window.makeQRSvg) {
      try {
        box.innerHTML = window.makeQRSvg(text, { dark: 'var(--ink)' });
      } catch (e) {
        box.innerHTML = '<p class="t-micro" style="margin:0;color:var(--ink-3)">QR unavailable, use the file</p>';
      }
    } else if (tries < 200) { setTimeout(function () { wireCard(tries + 1); }, 80); return; }
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/vcard;charset=utf-8' }));
  }

  function send(e) {
    e.preventDefault();
    var f = e.currentTarget;
    var get = function (n) { return (f.elements[n] && f.elements[n].value) || ''; };
    var topic = get('topic') || 'Hello';
    var name = get('name');
    var body = get('message') + '\n\n' + name + (get('email') ? ' · ' + get('email') : '') +
      '\nSent from the contact form on Wendy Wong\'s portfolio';
    window.location.href = 'mailto:' + email() + '?subject=' +
      encodeURIComponent(topic + (name ? ': ' + name : '')) + '&body=' + encodeURIComponent(body);
  }

  function flip(el) { el.dataset.flipped = el.dataset.flipped === '1' ? '0' : '1'; }

  function init() {
    var form = document.querySelector('main form') || document.querySelector('form');
    if (form) form.addEventListener('submit', send);
    var card = document.getElementById('flipcard');
    if (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        flip(card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(card); }
      });
    }
    wireCard();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
