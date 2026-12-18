# Home MAF Chile · copia original

Copia estática del home de https://www.mafchile.com/ tal como estaba al capturarlo, con los 8 banners del slider funcionando.

- Base limpia para trabajar nuevas solicitudes sobre el home.
- Es independiente de `../home/` (versión con un solo banner, imagen Raize nueva y página de términos). Cambiar una carpeta no afecta a la otra.
- Ver en local: con `node serve.js` en la carpeta del proyecto, abrir http://localhost:5173/home-original/
- Los banners desktop y mobile están descargados en `external/adm.mafchile.com/img/Home/`.

## Banner de cookies (en revisión)

Flujo del documento "Flujo de cookies del sitio público", con los textos del prototipo de MAF (versión 6 de la política) y la estética del sitio.

- **Archivos:** `js/cookies.js` (textos, flujo y guardado), `css/cookies.css` (banner, diálogo y aviso), `politica-de-cookies.html` y `css/politica-cookies.css`.
- **Banner:** aparece en la primera visita, abajo y sin bloquear la página. Acciones: Aceptar todas, Rechazar opcionales (mismo estilo, por norma) y Configurar.
- **Diálogo:** Técnicas siempre activas y el resto desactivado de partida. La ×, Esc o un clic fuera cierran sin decidir y el banner sigue.
- **Guardado:** se guarda en este navegador (`maf_consent`), con versión de la política y 180 días de vigencia. Si cambia la versión o vence el plazo, vuelve a aparecer el banner.
- **Footer:** "Política de cookies" y "Configuración de cookies" en Información Normativa.
- **Reiniciar el flujo (solo prototipo):** botón "Reiniciar flujo de cookies" abajo a la izquierda. Borra la elección y lleva al inicio del home, con el banner como en una primera visita. No va en el sitio real: para quitarlo, borrar el bloque "Solo prototipo" de `js/cookies.js` y `.cc-proto-reset` de `css/cookies.css`.

Mejoras de UX/UI respecto del flujo original:
- Mobile: el banner ocupa un tercio de la pantalla (antes casi toda). El texto se recorta a 3 líneas con "Ver más".
- Diálogo: los botones quedan siempre visibles y solo se desplaza el contenido. En mobile se abre como hoja inferior.
- "Quiero saber más" lleva a la sección de esa categoría en la política, y la destaca.
- Aviso breve al guardar: "Sus preferencias de cookies se guardaron." (texto nuevo, a validar).
- Aceptar y Rechazar van en el mismo orden en el banner y en el diálogo.
- En mobile las tablas de la política se muestran como tarjetas, sin desplazamiento lateral.
