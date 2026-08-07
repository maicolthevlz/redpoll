# REDPOLL — Problemas y deuda conocidos

## Deuda del renderer semántico

- ~~La integración del canvas sigue bloqueada.~~ **Resuelto:** v3 es la fuente de verdad y el canvas edita por bindings. El identificador de un bloque proyectado **es** el del nodo que lo ancla, así que `b3--title` y `b2--primary` ya tienen destino escribible: editar el título de una tarjeta escribe su nodo `heading` hijo.
- 54 reglas de composición siguen atadas a `.rendered-block` y `.section-blocks`; portarlas obliga a reverificar las doce variantes en tres anchos.

- El canvas del editor conserva su propio `@switch` sobre el vocabulario anterior y lo consume a través de `projectLegacyCanvas()`. Sustituirlo por el renderer de nodos exige rehacer el drag and drop, excluido de este bloque y del que lo introdujo.
- `SiteRenderer` y `SiteBlock` siguen dibujando la proyección; se retiran cuando el editor hable en nodos.
- La capa de composición por variante espera el DOM del modelo anterior, así que las variantes no se aplican al renderer nuevo.
- La barra inferior del studio se solapa con el contenido en `/renderer-demo` en móvil.
- `editor-page.scss` conserva la capa de composición anterior a las variantes, por tipo de sección. Ya no pisa a las variantes —queda acotada con `:not([data-variant])`—, pero sigue existiendo hasta que ninguna plantilla dependa de ella.
- `hero-restaurant`, `hero-split-image` y `cta-split` siguen con `repeat(12,minmax(0,1fr))`, el patrón que dejaba cuatro pistas en 0 px en Beneficios. Se dejaron intactos por estar aprobados visualmente; conviene medirlos antes de tocarlos.

## Deuda del documento v3

- ~~El almacenamiento sigue siendo el modelo vigente.~~ **Resuelto:** se guarda `SiteDocumentV3` (`schemaVersion: 7`) en `redpoll.site-documents.v7`. El almacenamiento anterior se lee una vez, se respalda y no se vuelve a escribir.
- ~~El mapeo de estilos es con pérdida.~~ **Resuelto:** `DimensionValue` admite escalón o valor exacto, y la migración conserva `padding: 40`, `margin: 24` y `radius: 18` sin degradar. El cero y la píldora siguen siendo escalones porque significan lo mismo en cualquier plantilla.
- ~~Las mutaciones del workspace siguen operando sobre el modelo anterior.~~ **Resuelto:** todas pasan por `node-ops.ts`.
- ~~`RemoteSiteRecord.document` sigue tipado como el modelo vigente.~~ **Resuelto:** viaja en schema 7; un registro anterior se sigue leyendo y migrando al vuelo.
- **Campos del canvas sin destino en v3, hoy de sólo lectura:**
  - `content` de una imagen espeja su texto alternativo. La migración aprobada unificó ambos en `ImageNode.alt`, así que sólo uno de los dos puede ser la vía de escritura; se eligió `style.alt`, que es el campo que el editor expone.
  - Un `stat`, un `richText`, un `socialLinks`, un `video` o un `form` se proyectan como texto no editable. El editor no puede crearlos todavía, así que el caso sólo aparece en documentos escritos a mano.
- El enlace de la acción secundaria de un grupo de botones tiene binding (`secondaryLink`) y prueba, pero el canvas todavía no expone un segundo campo de enlace: hay un único `style.link`, que escribe la acción principal.
- Header y footer siguen siendo secciones de la página en vez de ocupar el `shell` del documento. Moverlos cambiaría lo que el editor muestra hoy.
- Los nodos interactivos (`carousel`, `gallery`, `tabs`, `accordion`, `modal`) y `form` están en el contrato **y los dibuja el renderer de nodos**; lo que falta es que el lienzo los conozca, porque habla el vocabulario anterior. Son justo las piezas que la visión del producto pide, y hoy el usuario no puede crearlas. La galería se proyecta y se edita, pero se dibuja con el bloque anterior.
- **Coexisten tres caminos de dibujo**: el `@switch` de 19 casos del lienzo, `SiteRenderer`/`SiteBlock` para el preview de plantilla, y `SiteDocumentRenderer` (33 casos) que sólo consume `/renderer-demo`. El renderer que habla el modelo verdadero es el único que no dibuja lo que el usuario edita. Ver [VERIFICACION-ESTADO-TECNICO](docs/progress/VERIFICACION-ESTADO-TECNICO.md).
- El modelo admite multipágina, pero el editor sólo expone la página `Inicio`.
- El README declara la API limitada a `GET /api/health`, cuando existe un `SitesController` completo con repositorio de ficheros. La documentación del repositorio está desactualizada respecto al backend.
- `scripts/browser-smoke.mjs`: ver la sección «Estado de `scripts/browser-smoke.mjs`» al final de este documento. `scripts/v3-bridge-browser.mjs` sí está verificado de extremo a extremo contra el DOM actual.
- ~~La suite del frontend se acerca al límite de 5 s por prueba.~~ **Resuelto:** las pruebas que montan el editor completo declaran un presupuesto de 20 s. Se amplió el reloj, no las aserciones, y el límite sigue acotado para que un cuelgue real falle.

## Limitaciones funcionales deliberadas

- Los sitios viven sólo en `localStorage`; no se sincronizan entre navegadores o dispositivos.
- ~~Sólo se edita la página `Inicio`.~~ **Resuelto:** el sitio es multipágina de extremo a extremo — crear por tipo, seleccionar, renombrar, cambiar dirección, duplicar, reordenar, hacer inicio, ocultar del menú y eliminar con guarda. Cabecera y pie viven en el shell y se dibujan en todas. Ver [BLOQUE-06](docs/progress/BLOQUE-06-MULTIPAGINA.md).
- El aviso de enlaces rotos cuenta 13 en un sitio recién creado: son anclajes de la plantilla (`#reservas` y similares) sin destino real. El aviso es correcto; lo que conviene es que las plantillas nazcan con anclajes que existan.
- El inspector todavía no deja elegir una página del sitio como destino de un botón: `NodeLink.kind = 'page'` existe en el contrato y `resolveLink` lo resuelve, pero el editor sigue escribiendo una cadena.
- El preview de plantilla no recibe el shell, así que se sigue viendo sin cabecera.
- Imagen y Galería son representaciones locales; no existe carga de archivos ni biblioteca de medios.
- El ContentPack de Fuego y Sal declara una sola fotografía (`hero-food`). Por eso el Menú es tipográfico, no hay sección de Galería y los testimonios no llevan avatar: son las tres piezas de V4 que esperan medios, no código. Con los masters en `apps/studio/content-packs/fuego-y-sal/`, `npm run build:content-packs` genera las derivadas y `packImage()` las coloca.
- Los botones conservan una cadena de enlace, pero no validan todavía destinos internos o URLs.
- ~~No hay deshacer/rehacer, duplicación, edición multiselección ni movimiento de bloques entre secciones.~~ **Desactualizado:** verificado contra el código, existen deshacer/rehacer (`undo`/`redo` con pilas `past`/`future` y límite de historia), duplicación de sección y de bloque, y movimiento entre padres distintos (`moveNode`). Lo que sigue sin existir es la **edición multiselección**: el editor sólo guarda `selectedBlockId`.
- Las secciones se insertan desde la biblioteca por drag y se reordenan con ↑/↓; los bloques sí se reordenan por drag dentro de su sección.
- El guardado local detecta una excepción de escritura, pero no ofrece aún un botón separado de reintento.
- En ventanas menores de 1120 px se oculta el panel derecho; falta un drawer móvil de propiedades.

## Limitaciones técnicas

- El build de producción pasa sin avisos: el presupuesto por componente está hoy en 38 kB de aviso y 44 kB de error, y `editor-page.scss` queda por debajo. Aun así conviene extraer componentes visuales antes de ampliar el editor.
- Angular consume `site-model` mediante alias a la fuente TypeScript. Un workspace npm formal queda pendiente.
- La URL de health está fijada a `http://localhost:5051/api/health`; falta configuración por environment.
- El smoke test usa Chrome DevTools Protocol en el puerto 9222 y requiere Chrome/Edge instalado.
- El arranque del watcher puede ser lento dentro de OneDrive; `serve:dist` permite validar la build sin watcher.
- En Windows, npm necesita el binario Rollup fijado explícitamente por una omisión previa de dependencia opcional.

## Integraciones ausentes por alcance

No están instalados ni configurados EF Core, Npgsql, PostgreSQL, Supabase, autenticación, almacenamiento de imágenes, exportación, publicación, usuarios, permisos, colaboración, IA o plugins.

## Próxima revisión recomendada

Antes de sumar más funciones: dividir el editor en componentes presentacionales para reducir su SCSS, diseñar propiedades en móvil, validar enlaces y decidir una estrategia de assets locales. La siguiente etapa no debe asumir backend o exportación sin autorización explícita.

## Estado de `scripts/browser-smoke.mjs`

El recorrido táctil de 13 pasos se escribió para el editor anterior a los bloques
02 y 03. La deuda registrada —«un selector obsoleto»— era en realidad siete
familias de selectores más una diferencia de comportamiento:

| Antes | Ahora | Estado |
|---|---|---|
| `.template-actions button` | `footer .secondary` / `footer .primary` | corregido |
| `.library-panel` | `.editor-bottom-sheet` | corregido |
| `.library-tabs` | `.sheet-tabs` (Secciones, Componentes, Estilo, Páginas) | corregido |
| `.library-content` | `.sheet-content` | corregido |
| `.canvas-meta` | `.canvas-area` | corregido |
| `.image-actions` | barra contextual + pestaña Imagen del inspector | corregido |
| `.add-kind-switch` | pestaña Componentes | corregido |
| `.section-move` | la sección entera es el asa | corregido |
| `.preview-section`, 8 secciones | `.site-section`, 9 secciones | corregido |
| doble toque sobre el bloque | **bloqueado** | ver abajo |

También se endureció el arnés: toda llamada al navegador tiene plazo, el cierre
del socket rechaza lo que esté en vuelo, y el punto de toque se elige
comprobando que el objetivo responde ahí en vez de recortarlo a ciegas.

**Resuelto lo que bloqueaba el paso 3.** La barra contextual de un bloque ya no
se ancla dentro de él: flota sobre su borde superior y se voltea hacia abajo
cuando un ancestro con `overflow:hidden` —el hero, sin ir más lejos— la
recortaría. El centro del bloque vuelve a ser del bloque y el doble toque
aterriza donde el usuario toca. Una sección sigue alojando su barra dentro: su
relleno de 3.2 rem deja sitio y ahí no compite con contenido.

Pasos 1 a 4 pasan en Chrome 150. Por el camino se corrigieron cuatro derivas más
del guion: el arrastre táctil no acercaba su destino —lo hacía sólo el de ratón—
y soltaba contra el borde superior; las tres clases magnéticas que vigilaba
(`.magnetic-insert-zone`, `.magnetic-section-zones`, `.magnetic-new-section`) ya
no existen en la plantilla, sustituidas por
`.magnetic-drop-marker[data-rp-magnetic-active]`; el selector local de imagen se
pedía antes de que la pestaña lo dibujara; y el conmutador de dispositivo ordena
móvil, tablet y escritorio, así que `tactile-alpha-desktop.png` venía capturando
la vista de 390 px.

### Repaso del 2026-08-06

Dos derivas nuevas, ambas por cambios legítimos del producto:

- **La pestaña se elige por nombre, no por posición.** «Series» entró tercera en
  el bloque 08 y tumbó el paso 2 sin tener nada que ver con lo que se probaba.
  `tapSheetTab('Estilo')` sustituye a `nth-child(3)`.
- **El paso 4 apuntaba a la imagen de «Sobre nosotros»**, que ya no existe: esa
  sección de Fuego y Sal pasó de `seed('about', …)` a `storySeed(…)`, cuya
  anatomía es antetítulo, título, cuerpo, tarjetas y acciones —sin imagen—. Los
  seis usos pasan a la imagen del hero, que sí es un medio editable de la
  plantilla de hoy.

Con eso **los pasos 1 a 4 vuelven a pasar**. El 5 se detiene al reordenar
secciones con un dedo: «Contacto no quedó encima de Testimonios». El arrastre
táctil es lo que más depende del DOM de las zonas magnéticas, que cambió en el
bloque 09.

Los pasos 5 a 10 siguen sin rederivar. La lección que deja este repaso es que el
recorrido se rompe una vez por bloque mientras siga escrito contra selectores de
composición: conviene anclarlo a papeles (`[data-role]`) y nombres visibles en
vez de a secciones y posiciones concretas de una plantilla.

**El paso 5 sigue sin pasar, y por un hallazgo de producto.** El paso arrastraba
Testimonios sobre Contacto, pero la composición del restaurante ya coloca
Testimonios antes, así que el gesto no movía nada; invertido a Contacto sobre
Testimonios, el arrastre **empieza a mover el bloque que hay bajo el dedo, no la
sección**. La sección entera es el asa, pero sus bloques también arrastran y
están encima: agarrar por el centro coge el bloque. El guion ya busca el margen
de la sección para el agarre, y aun así queda por decidir si el producto debe
ofrecer un asa explícita de sección en táctil. Los pasos 6 a 13 no se han vuelto
a verificar.

El arnés necesita Chrome con `--disable-backgrounding-occluded-windows` y
`--disable-renderer-backgrounding`: con la ventana en segundo plano,
`Input.dispatchTouchEvent` no recibe respuesta y el recorrido se cuelga en su
primer toque.

## `SliderNode` es un contrato sin renderer

El bloque 09-D se cerró sin completar y `SliderNode` quedó como el único tipo de
nodo que el renderer no sabe dibujar. Cae al caso por defecto: en el editor
avisa —«Elemento no reconocido: slider»— y en el sitio publicado no pinta nada.

**No es alcanzable desde el editor**: ninguna interfaz crea nodos `slider`, así
que hoy nadie puede llegar a ese estado. Se convierte en problema real el día que
exista el control de insertar, y ese día el renderer tiene que existir antes.

Lo mismo vale para `ImageCarouselNode`, con una diferencia: su renderer sí está
completo, pero tampoco hay interfaz que lo cree ni que active su `lightbox`. Con
`lightbox: true` puesto a mano, el botón de ampliar se dibuja y su petición no la
atiende nadie —no ocurre nada visible—, porque el lightbox es una de las piezas
que quedaron fuera.

Ninguna de las dos cosas afecta a un sitio construido con el editor tal como
está. Ver [BLOQUE-09-D](docs/progress/BLOQUE-09-D-CARRUSELES.md#cierre-temporal-2026-08-05).

## La barra de filtros no se ve en el lienzo del editor

El lienzo dibuja por la proyección heredada, no por el renderer de v3 —es la
misma razón por la que una colección se ve ahí como un contenedor cualquiera—.
La barra de filtros, las pestañas, el acordeón y el carrusel de imágenes se
dibujan donde corre el renderer nuevo: la vista previa del documento y las rutas
`/renderer-demo` y `/series-demo`.

Filtrar funciona igual en los dos modos del renderer, y hay prueba. Lo que falta
es que el lienzo pase a usarlo, que es trabajo de otro bloque.


## Biblioteca de plantillas (bloque 11)

- **Una sola fotografía en todo el repositorio.** `apps/studio/public/assets/content-packs/` contiene un único ContentPack (`fuego-y-sal/hero-food`, cuatro anchos). Las 36 plantillas se sostienen sobre tipografía, color, composición y espacio, y sólo la de asador usa esa imagen. Es una limitación real de la biblioteca, no una decisión estética: hasta que haya un banco de medios propio, ninguna plantilla puede prometer «encuadres editoriales» con fotografía. Las pruebas obligan a que todo medio referenciado esté declarado en el catálogo del documento, así que añadir imágenes es incremental y seguro.
- **El lienzo del editor no dibuja el documento v3.** Sigue proyectando al modelo anterior (`projectLegacyCanvas`), de modo que `stat`, `quote`, `form`, `timeline`, `imageCarousel`, `beforeAfter` y `socialLinks` aparecen ahí como texto de sólo lectura, y un contenedor se ve como una caja rotulada («CONTENIDO», «PILA») en vez de como la composición final. En la vista previa y en el sitio se dibujan bien. Por eso el esqueleto de toda plantilla usa el vocabulario que la proyección sí traduce, y esas piezas nunca son el único contenido de una sección.
- Las plantillas no traen `previewAsset`: la galería dibuja el documento real. Si algún día se quieren carteles ilustrados de portada, el campo sigue en el manifiesto.
- La suite del frontend **agota tiempos de forma intermitente** cuando la máquina está cargada: las pruebas de componente con jsdom pasan de los 5 s por omisión y fallan sin que haya ninguna aserción rota (se ven como `Timeout` en `media-video`, `document-renderer` o `collection-filters`). Con la máquina en reposo pasan las 281. Conviene subir `testTimeout` en la configuración de pruebas antes de que la suite siga creciendo.
