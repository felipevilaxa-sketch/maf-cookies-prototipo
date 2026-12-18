/*
 * Consentimiento de cookies del sitio público MAF (prototipo).
 *
 * Flujo (según "Flujo de cookies del sitio público"):
 * - Primera visita: banner fijo abajo. No bloquea la navegación.
 * - Aceptar todas / Rechazar opcionales / Configurar (abre el diálogo).
 * - Diálogo: Técnicas siempre activas; el resto parte desactivado.
 *   Rechazar opcionales / Aceptar todas / Guardar preferencias.
 *   La × , Esc o clic fuera cierran sin decidir (el banner sigue).
 * - Al decidir: se guarda la elección (versión de la política + 180 días),
 *   el banner se oculta y se confirma con un aviso breve.
 * - El banner vuelve si cambia la versión de la política o pasan 180 días.
 * - Accesos permanentes: [data-cookie-settings] abre el diálogo.
 *
 * Los textos son los del prototipo entregado por MAF (versión 6).
 * La elección se guarda solo en este navegador (localStorage).
 */
(function () {
  var POLICY_URL = 'politica-de-cookies.html';
  var KEY = 'maf_consent';
  var DAYS = 180;

  var CFG = {
    version: 6,
    texts: {
      bannerTitle: 'Centro de Preferencias',
      bannerPolicyLinkIntro: 'Para más información sobre cómo gestionar sus preferencias de privacidad, consulte nuestra',
      policyLinkLabel: 'Política de Cookies',
      acceptAllLabel: 'Aceptar todas',
      rejectOptionalLabel: 'Rechazar opcionales',
      configureLabel: 'Configurar',
      dialogTitle: 'Configuración de cookies',
      dialogIntro: 'Elija qué cookies opcionales autoriza. Puede cambiar su elección en cualquier momento desde «Configuración de cookies» al pie de la página.',
      saveLabel: 'Guardar preferencias',
      learnMoreLabel: 'Quiero saber más',
      alwaysActiveLabel: 'Siempre activas',
      // Textos nuevos de este prototipo (no vienen del documento de MAF)
      readMoreLabel: 'Ver más',
      readLessLabel: 'Ver menos',
      closeLabel: 'Cerrar sin cambiar la elección',
      savedToast: 'Sus preferencias de cookies se guardaron.'
    },
    bannerText: 'Cuando navega en este sitio web, este podrá guardar cookies en su navegador e información sobre usted, sus preferencias o el dispositivo con el cual navega. MAF utiliza cookies y otras tecnologías similares para que el sitio funcione según lo esperado, analizar sus preferencias y mostrarle contenidos y publicidad relevantes. Usted puede configurar y modificar aceptar o rechazar las cookies en cualquier momento accediendo al enlace "configuración de cookies".',
    purposes: [
      { code: 'necessary', anchor: 'cookies-tecnicas', name: 'Cookies Técnicas', required: true,
        description: 'Estas cookies son esenciales para el correcto funcionamiento del sitio, por lo que se mantienen activas. Usted puede configurar su navegador para bloquearlas o alertarle sobre ellas, pero algunas partes del sitio dejarán de funcionar correctamente.' },
      { code: 'analytics', anchor: 'cookies-analitica', name: 'Cookies de analítica',
        description: 'Permiten analizar el comportamiento de los usuarios en línea, sus clics, interacciones, el éxito de campañas y otras iniciativas para mejorar el funcionamiento y rendimiento del sitio. En el sitio de MAF estas cookies son administradas por plataformas externas (como Meta, Google Analytics y Google Tag Manager).' },
      { code: 'marketing', anchor: 'cookies-marketing', name: 'Cookies de marketing',
        description: 'Permiten ofrecerle productos, servicios y anuncios personalizados, acordes a su perfil de búsquedas, preferencias e interacciones en línea, con el propósito de que pueda ver oportunidades y productos de interés.' },
      { code: 'functional', anchor: 'cookies-personalizacion', name: 'Cookies de Personalización',
        description: 'Permiten al usuario acceder al sitio con características predefinidas (idioma, navegador, ubicación). Solo se activan si hay funciones que las requieran.' }
    ]
  };

  var t = CFG.texts;
  var optional = CFG.purposes.filter(function (p) { return !p.required; });
  var lastTrigger = null;

  // ---------- Estado guardado ----------
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (!c || c.version !== CFG.version || Date.now() > c.expires) return null;
      return c;
    } catch (e) { return null; }
  }
  function all(v) {
    var o = {};
    optional.forEach(function (p) { o[p.code] = v; });
    return o;
  }
  function decide(type, purposes) {
    var prev = read();
    localStorage.setItem(KEY, JSON.stringify({
      type: type, purposes: purposes, version: CFG.version,
      date: Date.now(), expires: Date.now() + DAYS * 864e5
    }));
    // En el sitio real, si se retira un permiso ya dado, se borran esas cookies
    // y se recarga la página para quitar los scripts de terceros.
    if (prev && optional.some(function (p) { return prev.purposes[p.code] && !purposes[p.code]; })) {
      console.info('[cookies] Se retiró un permiso: en el sitio real se recarga la página.');
    }
    closeDialog(false);
    hideBanner();
    toast(t.savedToast);
  }

  // ---------- Utilidades ----------
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function policyLink(anchor, label, cls) {
    return '<a class="' + (cls || 'cc-link') + '" href="' + POLICY_URL + (anchor ? '#' + anchor : '') + '">' + esc(label) + '</a>';
  }

  // ---------- Banner ----------
  var banner = null;
  var ro = null;

  function showBanner() {
    if (banner) return;
    banner = el(
      '<section class="cc-banner" role="region" aria-labelledby="cc-banner-title">' +
        '<div class="cc-banner__inner">' +
          '<div class="cc-banner__body">' +
            '<h2 class="cc-banner__title" id="cc-banner-title">' + esc(t.bannerTitle) + '</h2>' +
            '<p class="cc-banner__text" id="cc-banner-text">' + esc(CFG.bannerText) + ' ' + esc(t.bannerPolicyLinkIntro) + ' ' + policyLink('', t.policyLinkLabel) + '.</p>' +
            '<button type="button" class="cc-more" aria-controls="cc-banner-text" aria-expanded="false">' + esc(t.readMoreLabel) + '</button>' +
          '</div>' +
          '<div class="cc-banner__actions">' +
            // Una fila: Configurar (secundario) · Rechazar opcionales · Aceptar todas
            '<button type="button" class="cc-btn cc-btn--outline cc-btn--configure" data-cc="configure">' + esc(t.configureLabel) + '</button>' +
            '<button type="button" class="cc-btn cc-btn--choice" data-cc="reject">' + esc(t.rejectOptionalLabel) + '</button>' +
            '<button type="button" class="cc-btn cc-btn--choice" data-cc="accept">' + esc(t.acceptAllLabel) + '</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
    document.body.appendChild(banner);

    // "Ver más" solo cuando el texto está recortado (mobile)
    var text = banner.querySelector('.cc-banner__text');
    var more = banner.querySelector('.cc-more');
    function syncMore() {
      var expanded = text.classList.contains('is-expanded');
      more.hidden = !expanded && text.scrollHeight <= text.clientHeight + 1;
    }
    more.addEventListener('click', function () {
      var exp = text.classList.toggle('is-expanded');
      more.setAttribute('aria-expanded', exp);
      more.textContent = exp ? t.readLessLabel : t.readMoreLabel;
    });

    // Reserva espacio al final de la página para que el banner no tape el footer
    function pad() {
      var h = banner ? banner.offsetHeight : 0;
      document.body.style.paddingBottom = h ? h + 'px' : '';
      document.documentElement.style.setProperty('--cc-banner-h', h + 'px');
      if (banner) syncMore();
    }
    if (window.ResizeObserver) { ro = new ResizeObserver(pad); ro.observe(banner); }
    window.addEventListener('resize', pad);
    pad();
    requestAnimationFrame(function () { banner && banner.classList.add('is-visible'); });
  }

  function hideBanner() {
    if (!banner) return;
    if (ro) ro.disconnect();
    banner.remove();
    banner = null;
    document.body.style.paddingBottom = '';
    document.documentElement.style.setProperty('--cc-banner-h', '0px');
  }

  // ---------- Diálogo ----------
  var dialog = null;

  function openDialog(trigger) {
    if (dialog) return;
    lastTrigger = trigger || document.activeElement;
    var saved = read();
    var draft = saved ? saved.purposes : all(false);

    var items = CFG.purposes.map(function (p) {
      var control = p.required
        ? '<span class="cc-always">' + esc(t.alwaysActiveLabel) + '</span>'
        : '<span class="cc-switch"><input type="checkbox" role="switch" id="cc-sw-' + p.code + '" data-code="' + p.code + '"' +
            (draft[p.code] ? ' checked' : '') + ' aria-describedby="cc-desc-' + p.code + '"><span class="cc-switch__track" aria-hidden="true"></span></span>';
      return '<li class="cc-purpose">' +
        '<div class="cc-purpose__row">' +
          '<label class="cc-purpose__name" ' + (p.required ? '' : 'for="cc-sw-' + p.code + '"') + '>' + esc(p.name) + '</label>' +
          control +
        '</div>' +
        '<p class="cc-purpose__desc" id="cc-desc-' + p.code + '">' + esc(p.description) + '</p>' +
        policyLink(p.anchor, t.learnMoreLabel, 'cc-link cc-purpose__more') +
      '</li>';
    }).join('');

    dialog = el(
      '<div class="cc-modal">' +
        '<div class="cc-overlay" data-cc="close"></div>' +
        '<div class="cc-dialog" role="dialog" aria-modal="true" aria-labelledby="cc-dialog-title" tabindex="-1">' +
          '<div class="cc-dialog__header">' +
            '<h2 id="cc-dialog-title">' + esc(t.dialogTitle) + '</h2>' +
            '<button type="button" class="cc-close" data-cc="close" aria-label="' + esc(t.closeLabel) + '">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="cc-dialog__body">' +
            '<p class="cc-dialog__intro">' + esc(t.dialogIntro) + ' ' + policyLink('', t.policyLinkLabel) + '.</p>' +
            '<ul class="cc-purposes">' + items + '</ul>' +
          '</div>' +
          '<div class="cc-dialog__footer">' +
            '<button type="button" class="cc-btn cc-btn--outline cc-btn--save" data-cc="save">' + esc(t.saveLabel) + '</button>' +
            // Mismo orden que en el banner: Rechazar, Aceptar
            '<button type="button" class="cc-btn cc-btn--choice" data-cc="reject">' + esc(t.rejectOptionalLabel) + '</button>' +
            '<button type="button" class="cc-btn cc-btn--choice" data-cc="accept">' + esc(t.acceptAllLabel) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(dialog);
    document.documentElement.classList.add('cc-lock');
    requestAnimationFrame(function () {
      if (!dialog) return;
      dialog.classList.add('is-open');
      dialog.querySelector('.cc-dialog').focus();
    });
  }

  function closeDialog(restoreFocus) {
    if (!dialog) return;
    dialog.remove();
    dialog = null;
    document.documentElement.classList.remove('cc-lock');
    if (restoreFocus !== false && lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  function draftFromDialog() {
    var p = {};
    optional.forEach(function (x) {
      var i = dialog.querySelector('[data-code="' + x.code + '"]');
      p[x.code] = !!(i && i.checked);
    });
    return p;
  }

  // ---------- Aviso de confirmación ----------
  function toast(msg) {
    var old = document.querySelector('.cc-toast');
    if (old) old.remove();
    var n = el('<div class="cc-toast" role="status">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#EB0A1E"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + esc(msg) + '</span></div>');
    document.body.appendChild(n);
    requestAnimationFrame(function () { n.classList.add('is-visible'); });
    setTimeout(function () {
      n.classList.remove('is-visible');
      setTimeout(function () { n.remove(); }, 300);
    }, 3200);
  }

  // ---------- Eventos ----------
  document.addEventListener('click', function (e) {
    var settings = e.target.closest('[data-cookie-settings]');
    if (settings) { e.preventDefault(); openDialog(settings); return; }

    // Un enlace a la política dentro del diálogo lo cierra (útil si ya estamos en la política)
    if (dialog && e.target.closest('.cc-dialog a[href]')) { closeDialog(false); return; }

    var a = e.target.closest('[data-cc]');
    if (!a) return;
    var act = a.getAttribute('data-cc');
    if (act === 'accept') decide('accept_all', all(true));
    else if (act === 'reject') decide('reject_all', all(false));
    else if (act === 'configure') openDialog(a);
    else if (act === 'save') decide('customize', draftFromDialog());
    else if (act === 'close') closeDialog();
  });

  document.addEventListener('keydown', function (e) {
    if (!dialog) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(dialog.querySelectorAll('button, a[href], input:not([disabled])'));
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.querySelector('.cc-dialog'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---------- Solo prototipo: reiniciar el flujo ----------
  // Borra la elección guardada y vuelve a mostrar el banner, como en una primera visita.
  // No va en el sitio real: para quitarlo, borrar este bloque y .cc-proto-reset del CSS.
  // Además lleva al home (arriba de todo), donde empieza el flujo.
  var HOME_URL = './';
  var RESET_FLAG = 'maf_consent_reset';
  function resetFlow() {
    localStorage.removeItem(KEY);
    sessionStorage.setItem(RESET_FLAG, '1');   // para mostrar el aviso al llegar al home
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    location.href = HOME_URL;
  }
  if (sessionStorage.getItem(RESET_FLAG)) {
    sessionStorage.removeItem(RESET_FLAG);
    window.scrollTo(0, 0);
    toast('Flujo reiniciado: primera visita.');
  }
  var resetBtn = el(
    '<button type="button" class="cc-proto-reset" title="Solo prototipo: borra la elección guardada y vuelve a mostrar el banner">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>Reiniciar flujo de cookies</span>' +
    '</button>'
  );
  resetBtn.addEventListener('click', resetFlow);
  document.body.appendChild(resetBtn);

  // Para pruebas desde la consola
  window.MAFCookies = {
    open: function () { openDialog(); },
    reset: resetFlow,
    get: read
  };

  if (!read()) showBanner();

  // "Quiero saber más" lleva a la sección de la categoría en la política.
  // La página termina de armarse después del salto inicial del navegador,
  // así que se vuelve a llevar a la sección cuando todo cargó.
  function goToHash() {
    var id = location.hash.slice(1);
    var target = id && document.getElementById(id);
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  if (location.hash) {
    if (document.readyState === 'complete') goToHash();
    else window.addEventListener('load', goToHash);
  }
})();
