/* Email links: the address is put together only when a link is used, so it is not in the page or shown on hover.
   Without scripts the links go to the Contact page. */
(function () {
  var parts = ['moc.liamg', '4211gnownew'];
  function addr() { return parts.map(function (p) { return p.split('').reverse().join(''); }).reverse().join('@'); }
  window.__mailAddr = addr;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-mail]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var q = a.getAttribute('data-mail-q');
    window.location.href = 'mailto:' + addr() + (q ? '?' + q : '');
  });
})();
