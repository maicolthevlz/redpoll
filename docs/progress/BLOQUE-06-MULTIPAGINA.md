# REDPOLL — BLOQUE 06: sistema multipágina y tipos de página

Estado: implementado y verificado
Fecha: 2026-08-05

## Punto de partida, verificado con CodeGraph

El grafo mostró que buena parte de la administración ya existía y que la
documentación no estaba al día: `insertPage`, `deletePage`, `reorderPages`,
`setHomePage` y `moveSectionToPage` estaban en `node-ops`, y la pestaña Páginas
ya hacía seleccionar, renombrar, duplicar, reordenar, hacer inicio y eliminar con
guarda. `KNOWN-ISSUES` afirmaba lo contrario.

Lo que **no** existía: cambiar la dirección, ocultar de navegación, avisar de
enlaces rotos, tipos de página, navegación real y shell compartido.

## A — Rutas, navegación e integridad (`page-routing.ts`)

Módulo nuevo en el modelo, sin mutación: responde preguntas que el editor y el
renderer necesitaban por igual y que si no se acaban duplicando.

- `slugify`, `normalizeSlug`, `isValidSlug`, `uniquePageSlug` y `RESERVED_SLUGS`.
- `siteNavigation(document)`: menú derivado de las páginas visibles y su orden.
- `siteLinks` y `brokenLinks`: enlaces internos que no llevan a ninguna parte,
  distinguiendo página inexistente de anclaje inexistente.
- `resolveLink`: destino ya resuelto, para que preview y renderer no repitan la
  resolución cada uno a su manera.

En `node-ops`: `setPageSlug` (valida forma, unicidad, reservados y respeta que la
home vive en `/`) y `setPageNavigation`. El fallo es un valor con motivo, no una
excepción, para que el editor pueda decir *por qué* no vale.

Un detalle heredado: `nodeLinkFromLegacy` sólo sabía distinguir ancla de externo,
así que un `/servicios` escrito a mano llegaba marcado como externo.
`brokenLinks` y `resolveLink` lo reconocen como interno.

## B — Diecisiete tipos de página (`page-presets.ts`)

Cada preset materializa secciones reales con las mismas semillas que las
plantillas: nada de miniaturas. Inicio, Nosotros, Servicios, Contacto,
Portafolio, Precios, FAQ, Menú, Reservas, Colección, Producto, Blog, Artículo,
Landing, Legal, 404 y Próximamente.

Tres reglas que las pruebas vigilan:

1. Ningún texto largo se repite entre tipos. Un relleno compartido delata la
   plantilla en la primera tarjeta.
2. Cada sección cumple el contrato de su variante y la variante pertenece a la
   familia de sección que declara.
3. Sólo entran al menú los tipos que un visitante navega: artículo, landing,
   producto, legal y 404 nacen fuera.

Los tres presets que usaban un hero con `media` obligatorio se cambiaron a
variantes que no la exigen: el ContentPack sigue teniendo una sola fotografía y
un hueco de imagen esperando es justo lo que el principio 3 prohíbe.

## C — Shell compartido

Cabecera y pie salen de la portada y entran a `document.shell`. Es lo que
convierte el sitio en multipágina de verdad: una página creada después nace con
navegación y cierre sin copiarlos, y editar la navbar una vez la cambia en todas.
`liftShellFromHome` sube el shell de los documentos ya guardados, y es idempotente.

**Se proyecta aparte de las secciones de la página, y esto importa.** El primer
intento las metía dentro de `page.sections`; cuatro pruebas fallaron y tenían
razón: el índice de una sección en la proyección dejaba de ser el mismo que en el
documento, así que insertar o mover una sección habría acabado una posición
desplazada. Sus bloques sí entran en el mismo mapa de bindings, de modo que se
editan como cualquier otro.

## D — Navegación

El bloque con papel `navigation` de la cabecera deja de ser texto y se dibuja
como menú derivado de las páginas: enlaces con `href` real, página actual
subrayada y anunciada con `aria-current`, y clic que abre la página. El pie
conserva su propia lista de enlaces —no es el menú del sitio—, cosa que costó un
menú duplicado antes de acotarlo a la cabecera.

## E — Interfaz no-code

Sin routing técnico a la vista: «Nueva página» abre un selector con los diecisiete
tipos y su número de secciones; cada tarjeta de página trae renombrar, dirección
—con su error explicado—, un interruptor «En el menú / Oculta», duplicar, hacer
inicio, reordenar y eliminar. El aviso de enlaces rotos vive en la misma pestaña.

## Verificación

- Modelo 87/87 (9 nuevas). Frontend 115/115 (10 nuevas). Backend 3/3. Builds limpios.
- Navegador (Chrome 150, build de producción, caché desactivada): **23/23
  comprobaciones**, con el sitio construido desde la interfaz real.

| Comprobado | Resultado |
|---|---|
| Sitio de cinco páginas creado desde el selector | Inicio, Servicios, Nosotros, Contacto, 404 |
| Direcciones únicas y home en `/` | sí |
| Todas nacen con secciones reales | sí |
| La 404 nace fuera del menú | sí |
| El menú lista sólo las cuatro visibles | sí |
| Navegar marca la página actual y la anuncia | 4 de 4 |
| Las páginas son distintas entre sí | número de secciones distinto |
| Dirección ocupada rechazada con motivo | sí |
| Persistencia tras recargar | 5 páginas, una home, schema 7 |
| Tres anchos | 390 / 768 / 1440 |

Evidencia en `apps/studio/test-results/multipagina/`: capturas numeradas y
`recorrido.html`, un reproductor autocontenido con los 16 cuadros que Chrome
emitió durante la navegación.

**No hay archivo de vídeo.** En esta máquina no hay ffmpeg, así que no se puede
codificar uno; se entregan los cuadros reales del navegador y un reproductor que
no depende de nada. Si quieres un `.mp4`, basta con instalar ffmpeg y unir los
cuadros.

## Diferencias pendientes

- El aviso cuenta 13 enlaces rotos en un sitio recién creado: son los anclajes de
  la plantilla (`#reservas` y similares) que no existen como destino en ninguna
  página. El aviso dice la verdad, pero conviene que las plantillas nazcan con
  anclajes reales o sin anclaje.
- El editor todavía no ofrece elegir el destino de un botón entre las páginas del
  sitio; el contrato `NodeLink.kind = 'page'` existe y `resolveLink` lo resuelve,
  pero el inspector sigue escribiendo una cadena.
- El shell se dibuja en el lienzo pero no se puede reordenar ni eliminar desde
  ahí, que es lo correcto; lo que falta es poder apagarlo por página
  (`PageShellConfig` ya está en el contrato).
- `SiteRenderer` recibe el shell por entrada; el preview de plantilla todavía no
  se lo pasa, así que ahí se sigue viendo sin cabecera.
