/*
 * Reemplazo mínimo del comportamiento del header que en el sitio real hace Angular.
 * (El dropdown "Portal Privado" y los collapse con data-bs-toggle los maneja Bootstrap.)
 */
(function () {
  var header = document.getElementById('header');
  if (!header) return;

  /* ---------- Desktop: mega menú ---------- */
  var panels = header.querySelectorAll('.only-desktop > .accordion-item > .accordion-collapse');
  var navLinks = header.querySelectorAll('nav li.nav-item[role="button"] > a');
  // Orden real: Nosotros → panel 0, Crédito Automotriz → panel 1, Seguros → navega, Ayuda → panel 2
  var map = [0, 1, null, 2];

  function closePanels() {
    panels.forEach(function (p) { p.classList.remove('show'); });
  }

  navLinks.forEach(function (a, i) {
    var target = map[i];
    if (target === null || target === undefined) {
      a.setAttribute('href', 'https://www.mafchile.com/seguros');
      return;
    }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var panel = panels[target];
      var wasOpen = panel.classList.contains('show');
      closePanels();
      if (!wasOpen) panel.classList.add('show');
    });
  });

  // Clic fuera del menú lo cierra
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.only-desktop')) closePanels();
  });

  /* ---------- Mobile: hamburguesa ---------- */
  var toggler = header.querySelector('.navbar-toggler');
  var collapse = header.querySelector('.navbar-collapse');
  if (toggler && collapse) {
    toggler.addEventListener('click', function () {
      var open = !collapse.classList.contains('show');
      collapse.classList.toggle('show', open);
      toggler.classList.toggle('open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      header.style.minHeight = open ? '100vh' : 'auto';
    });
  }

  /* ---------- Mobile: acordeón (uno abierto a la vez) ---------- */
  var items = header.querySelectorAll('.menu-mobile > .accordion-item');
  items.forEach(function (item) {
    var btn = item.querySelector('.accordion-button');
    var subs = item.querySelectorAll(':scope > .accordion-collapse');
    if (!btn || !subs.length) return;
    btn.addEventListener('click', function () {
      var open = !btn.classList.contains('open');
      items.forEach(function (other) {
        var b = other.querySelector('.accordion-button');
        if (b) b.classList.remove('open');
        other.querySelectorAll(':scope > .accordion-collapse').forEach(function (s) { s.classList.remove('show'); });
      });
      if (open) {
        btn.classList.add('open');
        subs.forEach(function (s) { s.classList.add('show'); });
      }
    });
  });
})();
