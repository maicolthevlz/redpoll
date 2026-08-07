# REDPOLL — Verificación del estado técnico real

Fecha: 2026-08-04
Método: CodeGraph (`graphify-out/GRAPH_REPORT.md`, `graph.json`, consultas
`query`/`explain`) para localizar símbolos y consumidores; lectura dirigida sólo
de los archivos que el grafo señaló.
Grafo: 1642 nodos · 3321 aristas · 109 comunidades · 156 archivos.

No se da por vigente ningún reporte anterior: cada fila de abajo se comprobó
contra el código de hoy.

## Resumen por área

| Área | Estado real | Evidencia |
|---|---|---|
| Modelo documental V3 / schema 7 | Vigente | `SITE_DOCUMENT_VERSION = 7`, guardado por `isSiteDocumentV3` — `site-document.ts:76,94` |
| Persistencia | Vigente, v7 | `redpoll.site-documents.v7`; el anterior se lee una vez, se respalda y se verifica releyendo — `site-document-store.ts:32-34,204-205` |
| Renderer V3 | **Existe pero no dibuja el producto** | `SiteDocumentRenderer` sólo lo consumen `renderer-demo` y sus pruebas |
| Motor de layouts | Vigente en el modelo, sin catálogo | `canContain` como lista blanca y `allowedChildTypes` — `node-ops.ts:147,155` |
| Workspace | Vigente | Estado `signal<SiteDocumentV3[]>`; mutaciones por `node-ops` — `site-workspace.service.ts:57` |
| Canvas | Sigue en el vocabulario anterior | 19 `@case` propios en `editor-page.html`; consume `projectLegacyCanvas()` |
| Plantillas | 8 plantillas · 23 variantes | `TEMPLATE_IDS` (`index.ts:111`); `SECTION_VARIANTS` (`visual.ts:39`) |
| Assets | 1 pack · 1 slot | `CONTENT_PACKS = [FUEGO_Y_SAL]`, slot `hero-food` — `content-pack-assets.ts:62,71` |
| Pruebas | 78 modelo · 105 frontend · 3 backend | Ejecutadas hoy; builds limpios |

## Hallazgo principal: hay tres caminos de dibujo, no uno

El principio 6 pide el mismo renderer para editor, preview y exportación, y las
restricciones prohíben duplicar renderers. Hoy coexisten tres:

| Camino | Quién lo usa | Vocabulario |
|---|---|---|
| `@switch` propio del lienzo (19 casos) | `editor-page.html` | modelo anterior, vía proyección |
| `SiteRenderer` + `SiteBlock` | `template-preview` | modelo anterior |
| `SiteDocumentRenderer` (33 casos en `node-renderer.html`) | `renderer-demo` y sus pruebas | nodos V3 |

El renderer que habla el modelo verdadero es el único que **no** dibuja lo que
el usuario edita ni lo que ve al elegir plantilla. Los otros dos se alimentan de
`projectLegacyCanvas()`, una proyección derivada de sólo lectura.

Esto no es una regresión de un bloque reciente: es la deuda que
`BLOQUE-02-RENDERER-COMPARTIDO.md` ya declaró y que sigue abierta. Pero conviene
nombrarla contra el principio: **mientras el lienzo no hable en nodos, «mismo
modelo y renderer» se cumple en el modelo y no en el renderer.**

Impacto concreto: los nodos interactivos del contrato —`carousel`, `gallery`,
`tabs`, `accordion`, `modal` (`nodes.ts:47`) y `form` (`nodes.ts:43`)— existen en
V3 y los dibuja el renderer de nodos, pero el usuario no puede crearlos porque el
lienzo no los conoce. Son justo las piezas que la visión del producto pide
(carruseles, tabs, accordions, formularios).

## Correcciones a la documentación

`KNOWN-ISSUES.md` afirmaba, bajo «Limitaciones funcionales deliberadas», que no
hay deshacer/rehacer, duplicación ni movimiento de bloques entre secciones. Las
tres cosas existen en el código:

- `undo()` / `redo()` con pilas `past`/`future` y `HISTORY_LIMIT` — `site-workspace.service.ts:372,380,499`.
- `duplicateSection()` y `duplicateBlock()` — líneas 219 y 319.
- `moveNode()` entre padres distintos — líneas 334, 348.

Lo que sí sigue sin existir es la **edición multiselección**: no hay ningún
`selectedBlockIds` en el editor, sólo `selectedBlockId`.

## Lo que sigue pendiente, sin adornos

1. El lienzo en nodos. Retirar el `@switch` y `SiteRenderer` obliga a rehacer el
   drag and drop, que quedó fuera de los dos bloques que lo introdujeron.
2. Layouts: el motor existe en el modelo y no tiene catálogo ni camino de
   inserción desde el editor.
3. Medios: un solo slot en el pack. Menú con fotografías, galería y avatares
   dependen de ello.
4. Multipágina: el modelo lo admite y el editor sólo expone la página `Inicio`.
5. Recorrido táctil: pasos 1 a 4 verdes; el 5 topa con que arrastrar una sección
   por su centro coge el bloque que hay debajo.

## Método, con una salvedad honesta

En el bloque anterior usé CodeGraph para arrancar pero después tiré de lectura
dirigida y búsquedas más de lo que la regla permite. Esta verificación sí siguió
el orden pedido: informe del grafo, consultas, localización de consumidores y
sólo entonces apertura de archivos. Las búsquedas que aparecen aquí son
comprobaciones puntuales de un símbolo que el grafo ya había señalado, no
exploración.
