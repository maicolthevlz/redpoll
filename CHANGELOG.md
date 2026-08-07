# Changelog

## 2026-08-06 — Biblioteca de 36 plantillas premium

### Añadido

- **36 plantillas** en 9 categorías × 4, cada una un `SiteDocumentV3` real con shell, de 3 a 5 páginas, enlaces internos resueltos, tema propio y contenido escrito: 137 páginas y unas 500 secciones sin una línea de relleno.
- `core/templates/`: constructores tipados sobre el modelo canónico (`builders.ts`), `defineTemplate()` e `instantiateTemplate()`, y nueve archivos de categoría. **No hay segundo modelo documental ni renderer propio**: cada constructor devuelve un nodo del modelo de siempre.
- Galería en `/templates` sobre manifiestos perezosos: búsqueda sin acentos, filtros por categoría, estilo e interacción, cinco ordenaciones y fichas con páginas, nivel y etiquetas.
- Vista previa que **dibuja el documento real** con el renderer compartido, con selector de página y de dispositivo.
- `SiteWorkspaceService.createFromTemplate()`: el sitio nace del manifiesto elegido conservando los identificadores de página, que es lo que mantiene vivos los enlaces internos.
- `npm run test:templates`: 14 comprobaciones en Chrome real, de la galería al editor.
- Pruebas de biblioteca: validez, profundidad, enlaces, medios declarados, contenido escrito y **unicidad estructural** de las 36.

### Corregido

- **El shell del renderer no tenía estilo.** `.site-header`, `.site-nav`, `.site-main` y `.site-footer` se declaraban en `site-document-renderer.scss`, pero ese marcado lo emite `page-renderer`: la encapsulación emulada sella cada selector con el atributo del componente que declara la hoja, así que ninguna regla se aplicaba. Cabecera sin disposición, `main` sin ancho máximo y navegación con viñetas y enlaces en azul de navegador.
- **La tipografía del contenido tampoco.** Por lo mismo, `.site-root h1`, `p`, `blockquote` e `img` no llegaban a los nodos. Un `h1` de plantilla salía a 32 px con la fuente por omisión. El nodo `link`, además, no tenía clase ni estilo.
- **Las variables de caja se heredaban.** `--node-pad-block` declarado en una sección llegaba intacto a su contenedor y a cada tarjeta, y cada nivel volvía a aplicar el relleno del ancestro: una cabecera con `padY: lg` medía 509 px en vez de 200. Las nueve variables de caja se registran con `@property … inherits: false`.
- La navegación derivada se dibujaba encima de la del shell: dos menús con los mismos destinos.
- La huella estructural comparaba sólo dos niveles, así que cuatro cabeceras distintas de una categoría salían idénticas.

### Verificado

- 145/145 modelo, 281/281 frontend, 3/3 backend. Build limpio. 14/14 en navegador con capturas en `apps/studio/test-results/plantillas/`.

### Pendiente

- El repositorio sigue teniendo **una sola fotografía** integrada: las 36 plantillas se sostienen sobre tipografía, color y estructura.
- El lienzo del editor sigue dibujando por proyección al modelo anterior, así que `stat`, `quote`, `form`, `timeline` e `imageCarousel` se ven ahí como texto de sólo lectura.

## 2026-08-06 — Motor de personalización visual

### Añadido

- `SiteTheme` gana tipografía de títulos y de cuerpo, escala, ancho de contenido, superficies y bordes. **Todo opcional**: un documento de schema 7 anterior abre sin migración.
- Diez presets como datos tipados —minimal, editorial, elegant, bold, glass, bento, spatial, brutalist, clay y dark—, no hojas de estilo sueltas.
- `normalizeTheme()`: rellena lo que el documento no trae y hereda las tipografías por papel de la única fuente que hubiera.
- Inspector con presets, colores, tipografías, escala, ancho, superficies y bordes, en modo simple y avanzado.
- `npm run test:theme`: 7 pasos y 18 comprobaciones sobre aplicar tres presets, guardar y recargar.

### Cambiado

- **El lienzo del editor usa la misma función de tokens que el renderer.** Escribía a mano cinco variables, así que el ancho, la tipografía de títulos, las superficies y la escala no se veían al editar aunque sí en la vista previa.
- `CONTAINER_WIDTHS` pasa a `narrow | contained | wide | full`, ordenado de menos a más. `wide` es un escalón real; «standard» era otro nombre para `contained`.
- Las etiquetas del inspector dejan la jerga inglesa: «Estrecho, para leer», «De borde a borde», «De cristal», «Finísimo».

### Corregido

- `ContainerWidth` había desaparecido de la re-exportación del modelo y el estudio entero dejaba de compilar.
- Diez presets guardaban un ancho que el contrato no admite, y el desplegable ofrecía uno más.
- Ningún preset se marcaba como activo: se comparaba el JSON entero contra un preset sin normalizar, y el orden de las claves decidía.
- Tres pruebas de componentes interactivos comprobaban el DOM anterior al clic; el renderer es zoneless.

### Verificado

- 145/145 modelo, 220/220 frontend (6 nuevas), 3/3 backend. Los tres builds limpios. CodeGraph actualizado.

### Pendiente

- Se comprueban tres identidades de punta a punta; las diez sólo en pruebas unitarias. Estados y overrides responsive no están; ver [BLOQUE-10](docs/progress/BLOQUE-10-MOTOR-VISUAL.md).


## 2026-08-05 — Filtros visuales y las siete composiciones (cierre del bloque 08)

### Añadido

- **Grupos para filtrar** una colección: viven en la serie y las piezas los referencian por identificador, así que renombrar es un sitio y borrar limpia detrás de sí. Una pieza puede estar en varios.
- Barra de filtros en etiquetas o pestañas, con recuentos que ya llevan la búsqueda aplicada y buscador local sin acentos ni mayúsculas.
- `collection-filtering.ts`: qué se ve al filtrar lo decide el modelo, no el componente.
- Seis operaciones puras de categorías y una de configuración, con el error como valor.
- Controles no-code en el inspector, sin jerga técnica.
- **Siete composiciones de ejemplo** —servicios, carta, equipo, productos, artículos, planes y testimonios— con contenido de oficio, y una pestaña «Series» en el panel que es hoy la única vía para crear una colección desde el editor.
- Ruta `/series-demo` y recorrido de navegador `npm run test:collections`.

### Cambiado

- **Una tarjeta abre en `h3`.** Las catorce anatomías de preset declaran nivel 1 y una página con siete series emitía cuarenta y un `<h1>`; el índice del documento no significaba nada. Quedó en uno.
- La fila de carta pone el precio en su columna, no debajo del nombre.

### Verificado

- 145/145 modelo (20 nuevas), 209/209 frontend (27 nuevas). 11 pasos y 24 comprobaciones en navegador, con capturas en los tres anchos.

### Pendiente

- El lienzo del editor sigue dibujando por la proyección heredada, así que la barra de filtros se ve en el renderer y no en el lienzo; ver [BLOQUE-08-FILTROS-Y-EVIDENCIA](docs/progress/BLOQUE-08-FILTROS-Y-EVIDENCIA.md).


## 2026-08-05 — Componentes interactivos (bloque 09, cerrado en falso)

### Añadido

- **Tabs y Accordion completos**: `tab` y `accordionItem` son nodos estructurales cuyo contenido son nodos hijos, no texto. Teclado, ARIA y táctil según patrón WAI-ARIA. Lo que el visitante abre no se guarda: del documento sale sólo la configuración inicial.
- **Carrusel real** para `CollectionNode` con reparto `carousel`: deja de degradar a fila horizontal.
- **`SlideBehaviourDirective`**: el comportamiento que las tres variantes comparten —arrastre con ratón y lápiz por Pointer Events, swipe táctil nativo, autoplay con sus siete pausas—. Arreglar el gesto una vez vale para las tres.
- **Carrusel de imágenes** (`ImageCarouselNode`): renderer con encuadre del documento, pie en `figcaption`, enlace, flechas e indicadores apagables y anuncio de posición.
- Contratos y operaciones puras de las tres variantes deslizantes, con `SlideBehaviour` compartido.
- Controles mínimos de colección en el editor.

### Verificado

- 125/125 modelo, 182/182 frontend, 3/3 backend. Builds limpios. CodeGraph actualizado.

### Pendiente

- **El bloque 09-D se cierra sin completar, por decisión de producto y no por impedimento técnico.** Faltan el renderer de `SliderNode`, el lightbox, los controles no-code del carrusel y la evidencia visual; ver [BLOQUE-09-D](docs/progress/BLOQUE-09-D-CARRUSELES.md#cierre-temporal-2026-08-05).
- `SliderNode` es hoy el único contrato sin renderer: en el editor avisa, en el sitio publicado no pinta. Ninguna interfaz lo crea todavía.
- Timeline, Before/After, Modal y Contadores no se empezaron.

## 2026-08-05 — Cards y colecciones repetibles

### Añadido

- Nodo `collection`: declara el reparto y el estilo del conjunto —lista, rejilla, fila, destacado y carrusel—. Tres tarjetas sueltas eran tres nodos sin relación; ahora son una serie.
- `CardNode` gana orientación, realce al pasar por encima y el preset del que nació.
- Operaciones puras: añadir, quitar, duplicar, reordenar piezas y cambiar el reparto. Una colección no se queda vacía y `featuredCount` se acota a la serie.
- Catorce tipos de tarjeta que materializan nodos reales, con anatomía y copy propios.
- Renderer: `list` emite una lista real; los cinco repartos se componen en los tres anchos.

### Verificado

- 105/105 modelo (7 nuevas), 137/137 frontend (7 nuevas), 3/3 backend. Builds limpios.

### Pendiente

- Interfaz del editor, filtros visuales y ejemplos de evidencia; ver [BLOQUE-08](docs/progress/BLOQUE-08-CARDS-COLECCIONES.md).
- `carousel` está declarado y todavía no se dibuja: cae a `horizontal`.

## 2026-08-05 — Assets seguros y reutilizables

### Añadido

- `svg-sanitizer.ts`: lista blanca de elementos y atributos. Descarta guion, `foreignObject`, manejadores de evento, referencias externas y valores `javascript:`. Se sanea al entrar, no al dibujar.
- `usesOfAsset()`: dónde está puesto un medio en todos los sitios del navegador —sitio, página y nodo—.
- Búsqueda en la biblioteca por descripción, y contador de usos en cada tarjeta.

### Cambiado

- Eliminar un medio dice antes cuántas veces y en qué páginas está puesto; antes avisaba en genérico.

### Verificado

- 87/87 modelo, 126/126 frontend (11 nuevas), 3/3 backend. Builds limpios.

### Pendiente

- Del encargo de medios sólo se entrega la sección Assets. Propiedades de imagen, doce composiciones, fondos y galería quedan sin hacer; ver [BLOQUE-07-A](docs/progress/BLOQUE-07-A-ASSETS.md).

## 2026-08-05 — Sistema multipágina y tipos de página

### Añadido

- `page-routing.ts`: slugs validados, navegación derivada de las páginas, resolución de enlaces y detección de enlaces internos rotos.
- `setPageSlug` y `setPageNavigation` en `node-ops`, con el motivo del rechazo como valor.
- Diecisiete tipos de página que materializan secciones reales, no miniaturas.
- Selector de tipo en la pestaña Páginas, editor de dirección con su error explicado, interruptor «En el menú / Oculta» y aviso de enlaces rotos.
- Menú del sitio dibujado desde las páginas, con página actual subrayada y `aria-current`.
- `scripts/multipage-browser.mjs` (`npm run test:multipage`): 23 comprobaciones y grabación del recorrido.

### Cambiado

- **Cabecera y pie viven en `document.shell` y se dibujan en todas las páginas.** `liftShellFromHome` sube el shell de los sitios ya guardados.
- El shell se proyecta aparte de `page.sections`: meterlo dentro desplazaba los índices de sección y habría descolocado insertar y mover.
- `SiteRenderer` acepta el shell por entrada.
- Las pruebas del workspace buscan secciones por tipo en vez de por posición.

### Corregido

- El pie tenía un bloque con papel `navigation` y se dibujaba como un segundo menú del sitio.
- Tres presets usaban un hero que exige fotografía, que el ContentPack no tiene.

### Verificado

- 87/87 modelo (9 nuevas), 115/115 frontend (10 nuevas), 3/3 backend. Builds limpios.
- Navegador: 23/23 comprobaciones sobre un sitio de cinco páginas construido desde la interfaz. Evidencia en `test-results/multipagina/`.

### Pendiente

- No se entrega archivo de vídeo: no hay ffmpeg en la máquina. Se entregan los cuadros reales y un reproductor autocontenido.
- El inspector todavía no deja elegir una página del sitio como destino de un botón.

## 2026-08-04 — Fuego y Sal: secciones posteriores al primer viewport

### Añadido

- Variante `story-dark` para `about`: la pausa oscura del recorrido, con contrato tipado, cifras opcionales y acción. Invierte la paleta derivándola de la del sitio, así que sirve a cualquier plantilla.
- Papel `icon` con bloque propio, opcional en las dos variantes de beneficios. El icono precede a su pieza y la composición los empareja por orden.
- Footer editorial completo: columna de datos prácticos (`detail`) y acción de cierre, en tres columnas.
- Barra contextual de bloque anclada fuera del bloque, con volteo a abajo cuando un ancestro con `overflow:hidden` la recortaría.

### Cambiado

- Las rejillas de Beneficios, Relato, Testimonios, Contacto y Footer usan `1fr` en vez de `minmax(0,1fr)`.
- Las reglas de composición por tipo de sección de `editor-page.scss` quedan acotadas con `:not([data-variant])`.

### Corregido

- **La primera tarjeta de Beneficios medía 58 px y las otras dos 276.** Con `minmax(0,1fr)` las cuatro primeras pistas de la rejilla de doce acababan en 0 px; ahora las tres miden 204.
- La composición por variante no se aplicaba dentro del editor donde la capa anterior por tipo de sección declaraba lo contrario: con la encapsulación de Angular, esa capa ganaba en especificidad.
- El centro de un bloque seleccionado devolvía «Editar contenido» en vez del bloque, así que el doble toque para editar no tenía dónde aterrizar.
- `scripts/browser-smoke.mjs`: el conmutador ordena móvil, tablet y escritorio, de modo que la captura «desktop» venía saliendo en 390 px; el paso 5 arrastraba en una dirección que la plantilla ya no tiene; las clases magnéticas que vigilaba habían desaparecido de la plantilla; el arrastre táctil no acercaba su destino y el selector local de imagen se pedía antes de existir.

### Verificado

- 78/78 modelo (4 nuevas), 105/105 frontend (4 nuevas), 3/3 backend. Builds limpios.
- Navegador (Chrome 150, caché desactivada): nueve de nueve secciones compuestas, tres pares icono/pieza de 204 px con 10 px de separación, contraste 6.21:1 en la sección oscura, cifras en una fila, footer en tres columnas, móvil en una sola columna, icono y cifra editables. Capturas en `test-results/v4-*`.

### Pendiente

- Menú con imágenes, galería y avatares fotográficos: dependen de fotografías que el ContentPack todavía no tiene.
- El recorrido táctil de 13 pasos llega al 5; ver KNOWN-ISSUES.

## 2026-08-04 — V3 como fuente de verdad (puente con el canvas anterior)

### Añadido

- `projectLegacyCanvas()`: proyección de sólo lectura del documento v3 a la vista que el canvas actual sabe dibujar. Se deriva, no se guarda, y se rehace tras cada mutación.
- Mapa de bindings: cada bloque proyectado declara en qué nodo y en qué propiedad v3 vive cada campo editable —heading/texto, colores, tarjeta (antetítulo, título, cuerpo, imagen, CTA), grupo de botones (acción principal y secundaria, textos y enlaces), lista, icono, etiqueta, galería y contenedores—. Lo que no tiene destino seguro se declara de sólo lectura.
- `applyLegacyBlockPatch()`: único camino de escritura del canvas. Acción → binding → operación de `node-ops` → documento nuevo.
- Operaciones de raíz de página en `node-ops.ts`: `insertSection`, `moveSection`, `moveSectionToPage`, `insertPage`, `deletePage`, `reorderPages`, `setHomePage`, `updateDocument` y `cloneWithNewIds`.
- `createNode()` y `createSectionNode()`: fábrica de nodos desde el vocabulario del catálogo, para crear sitios sin pasar por el modelo anterior.
- `site-document-store.ts`: almacenamiento v7, respaldo, verificación de relectura, marca antimigración repetida y aislamiento de sitios corruptos.
- `scripts/v3-bridge-browser.mjs`: recorrido real de catorce pasos en navegador (`npm run test:v3-bridge`).

### Cambiado

- **`SiteWorkspaceService` guarda `SiteDocumentV3[]` y nada más.** Crear, editar contenido, editar estilos, insertar, eliminar, duplicar, reordenar, mover, cambiar tema, guardar y restaurar pasan por `node-ops.ts`. No quedan dos estados editables.
- La persistencia usa `redpoll.site-documents.v7`. Los sitios nuevos nacen como v3 sin construir antes un sitio del modelo anterior.
- `RemoteSiteRecord.document` y `SiteRemoteStore.upsert` viajan en schema 7; un registro remoto anterior se sigue leyendo y migrando al vuelo.
- `SiteDocumentService` deja de migrar en cada consulta: lee y valida lo que ya está guardado.
- `DEFAULT_BLOCK_STYLE` pasa al modelo compartido; el catálogo lo reexporta para que la traducción de ida y vuelta tenga un único valor por omisión.

### Corregido

- Los adornos de sección, el tamaño de bloque, la sombra, el ajuste, la relación de aspecto y las nueve posiciones de imagen ya no se pierden al migrar: cada uno gana un destino concreto en v3 (`SectionNode.decor`, `typography.size`, `style.shadow`, `ImageNode.fit`/`ratio`/`focalX`/`focalY`).
- El enlace de un grupo de botones llega a la acción principal en vez de descartarse.
- El número de columnas de una galería sobrevive en `style.layout.columns`.
- Separador y espaciador dejan de confundirse al volver del documento.

### Verificado

- 74/74 modelo (20 nuevas), 97/97 frontend (14 nuevas), 3/3 backend (1 nueva). Build de producción limpio.
- Recorrido real en Chrome 150: sitio anterior cargado, migrado con respaldo idéntico, heading/tarjeta/grupo de botones/color editados y comprobados nodo a nodo, sección añadida, bloque reordenado, sección eliminada, guardado, recarga, schema 7 confirmado, `padding: 40` intacto, almacenamiento anterior sin reescribir y sitio nuevo nacido en v3.

### Pendiente

- El canvas sigue hablando en el vocabulario anterior a través de la proyección; se retira cuando el editor opere sobre nodos.

## 2026-08-04 — Motor de layouts V3

### Añadido

- Contratos tipados de `section` (con `anchor`), `container` (full/contained/narrow), `stack`, `row`, `grid` (columnas por ancho) y `columns`/`column` (nueve proporciones cerradas).
- `canContain` pasa de regla por omisión a lista blanca por contenedor, más `allowedChildTypes()`.
- Página demostrativa con hero de dos columnas, rejilla de tres tarjetas, sección estrecha, sección a ancho completo y CTA horizontal.

### Cambiado

- El responsive se resuelve con `@container` en vez de selectores con ancestro: la encapsulación de Angular impedía que `.site-root.mobile` alcanzara el DOM del renderer de nodos, así que las reglas no aplicaban nunca.

### Decisión

- `row` es un preset de `stack` en horizontal, no un nodo con implementación propia.

### Verificado

- 54/54 modelo, 83/83 frontend, 2/2 backend. Composición medida en navegador: rejilla 3→2→1 columnas y `columns`/`row` apilando en móvil.

### Pendiente

- Catálogo y persistencia de layouts: dependen de que V3 sea la fuente de verdad.

## 2026-08-04 — API pura del árbol V3 (base de la fuente de verdad)

### Añadido

- `node-ops.ts`: operaciones puras sobre el documento V3, sin Angular, DOM ni CDK. Consulta (`findNodeById`, `findParent`, `findPageContainingNode`, `getNodePath`, `getNodeDepth`, `canContain`, `canMove`) y mutación (contenido, estilo, insertar hijo/antes/después, mover dentro y entre padres, eliminar subárbol, duplicar con ids nuevos, reemplazar, página, shell y tema).
- Errores tipados con `NodeOpResult`: el fallo es un valor, no una excepción.
- Reglas aplicadas: sin ciclos, sin ids duplicados, sin profundidad excesiva, sin hijos incompatibles y sin mutar el documento original.

### Verificado

- 47/47 pruebas del modelo (22 nuevas), 76/76 del frontend, builds limpios.

### Pendiente

- La fuente de verdad sigue siendo el modelo anterior. §1–§4, §6 y §7 del encargo no se realizaron.

## 2026-08-04 — Preservación exacta de estilos (prerrequisito de la fuente de verdad v3)

### Añadido

- `DimensionValue`: una dimensión es un escalón del sistema (`token`) o un valor exacto (`custom` con valor y unidad px/rem/%).
- `dimensionToCss()`, `spacingToken()`, `radiusToken()`, `customDimension()` e `isDimensionValue()`.

### Corregido

- **La migración degradaba los estilos.** `padding: 40` volvía como el escalón `lg` (~49 px con densidad amplia); ahora se conserva exacto. Igual para `margin` y `radius`. El cero y la píldora siguen siendo escalones porque significan lo mismo en cualquier plantilla.

### Verificado

- 25/25 pruebas del modelo (6 nuevas sobre exactitud, resolución a CSS, rechazo de dimensiones inválidas y supervivencia al guardar/reabrir), 76/76 del frontend.

### Pendiente

- La fuente de verdad sigue siendo el modelo anterior. §1–§3 del encargo son un cambio atómico que no se realizó.

## 2026-08-04 — Video resuelto desde el sistema de assets

### Añadido

- `MediaVideo`: el nodo de video resuelve su fuente con `MediaStoreService`, el mismo mecanismo que las imágenes, con poster opcional y devolución de URL.
- Aviso comprensible de archivo ausente o roto, visible sólo en editor.

### Corregido

- El renderer emitía `<video controls>` sin `src`, produciendo un reproductor roto en cuanto el nodo declaraba un asset.

### Bloqueado

- La integración del renderer v3 en el canvas del editor. Evidencia y camino recomendado en `docs/progress/BLOQUE-02-RENDERER-COMPARTIDO.md`.

## 2026-08-04 — Renderer semántico único sobre schema 3

### Añadido

- `SiteDocumentRenderer`, `PageRenderer` y `NodeRenderer`: el único camino de documento v3 a DOM, con `NodeRenderer` recursivo sobre la unión discriminada.
- Modos `editor` y `preview`: la diferencia son atributos, nunca estructura. En preview no se emite ningún identificador ni control.
- HTML semántico real: `<aside>`, `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, encabezados jerárquicos, `<ul>`/`<ol>`, `<blockquote>`.
- `safeHref`: rechaza `javascript:`, `data:`, `vbscript:` y `file:`; `newTab` fuerza `rel="noopener noreferrer"`.
- Tokens del tema por variables CSS, sin una hoja por plantilla.
- Ruta `/renderer-demo` como prueba observable en cuatro vistas.

### Verificado

- 71/71 pruebas del frontend, 20/20 del modelo, 2/2 del backend.
- Las cuatro vistas dan los mismos conteos de etiquetas y el mismo texto; 0 identificadores en preview, 24 en editor, 0 enlaces sin `href`.

## 2026-08-04 — Modelo estructural v3

### Añadido

- Documento v3 en `packages/site-model/src/document/`: `SiteDocumentV3`, `SiteShell`, `PageDocument`, `NodeBase` y el árbol de nodos por unión discriminada.
- Nodos estructurales (`section`, `container`, `stack`, `row`, `grid`, `columns`, `column`, `card`, `group`), de contenido (14 tipos) e interactivos reservados (`carousel`, `gallery`, `tabs`, `accordion`, `modal`).
- Estilo tipado por escalones cerrados, con color por papel del tema y anulaciones responsive limitadas a móvil y tablet.
- Validación del documento con 13 códigos de hallazgo, que distingue error de aviso recuperable.
- Migración determinista e idempotente al documento v3, con advertencias en vez de descartes silenciosos.
- `SiteDocumentService`: proyección validada del documento, como capa de compatibilidad temporal.
- Ejemplos JSON de entrada y salida en `docs/progress/examples/`.

### Cambiado

- El documento v3 se almacena como `schemaVersion: 7`, no como 3: el repositorio ya iba por 6 y bajar el contador dejaría inaccesibles los sitios guardados.

### Verificado

- 20/20 pruebas del modelo, 55/55 del frontend, 2/2 del backend.
- Builds correctos de modelo, frontend y backend, este último sin una sola modificación: guarda el documento como JSON opaco.
- Las cuatro plantillas migran con cero advertencias.

## 2026-08-03 — Renderer único, variantes alcanzables y decoraciones controladas

### Añadido

- `SiteRenderer` y `SiteBlock`: renderer del sitio sin herramientas de edición, compartido por el preview de plantilla.
- Fábrica pura `core/site-factory.ts`; el sitio creado y el previsualizado nacen de la misma semilla.
- Contrato tipado de variantes en `packages/site-model`: papeles requeridos, opcionales e ignorados por composición, con `missingRoles()`.
- Composición propia para las ocho variantes de hero y las cuatro de navbar, con intención responsive explícita.
- Decoraciones controladas: seis tipos y tres intensidades sobre ranuras que declara la variante. La variante decide dónde y con qué forma; el usuario, de qué tipo y cuánto.
- Modo **Sección** en el panel de propiedades, con selector de diseño y control de profundidad por ranura.
- `FONT_STACKS`: pila tipográfica completa por cada fuente del tema.

### Cambiado

- La composición se escopa por `[data-variant]` en vez de por plantilla; la dirección de arte pasa a tokens por plantilla.
- Luna Atelier, RUIDO® y Nimbo abren con navbar y hero compuestos propios en vez de bloques apilados.
- El preview de plantilla dejó de dibujar su propia maqueta: muestra el sitio real.
- La apariencia base del sitio salió de `editor-page.scss` a `styles/_site-base.scss`; el chunk del editor bajó de 231.32 kB a 223.06 kB pese a sumar el panel de sección.
- Los adornos pasaron de pseudo-elementos a una capa `.site-decor` explícita, que separa adorno de contenido.

### Corregido

- El CTA secundario era ilegible sobre los heroes de fondo oscuro.
- `*ngTemplateOutlet` con referencia adelantada no renderizaba ningún bloque en el build de producción.
- Tres de cada cuatro plantillas mostraban una serif del navegador en vez de su tipografía: no existía ninguna webfont ni cadena de respaldo.

### Verificado

- 44/44 tests de studio, 2/2 del modelo, build sin advertencias y capturas de 4 plantillas en 390, 768 y 1440 px.
- Fuego y Sal reproduce el baseline de V1 al decimal en móvil y escritorio.
- Recorrido de navegador del panel: cambiar variante y adorno, con persistencia tras recargar.

## 2026-08-02 — ContentPack tipado y derivadas de imagen reales

### Añadido

- Contrato `ContentPack` en `packages/site-model`: packs por plantilla, assets por slot y `contentPackAssetId()` como identidad estable de los medios integrados.
- `packImage()` en el catálogo: las plantillas toman su medio de un slot y heredan texto alternativo y dimensiones del asset.
- `npm run build:content-packs`: genera derivadas WebP en 320/640/1024/1536 px con el mismo encoder del navegador que usa la subida de imágenes.

### Cambiado

- El `srcSet` de los medios integrados publica un archivo distinto por ancho; antes los tres anchos apuntaban al mismo original.
- Los masters de los ContentPack viven en `apps/studio/content-packs/`, fuera de `public/`, y ya no entran al bundle.
- El primer viewport de Fuego y Sal descarga 136.7 kB en móvil en vez de un PNG de 2 508 kB.

### Verificado

- 33/33 tests de studio, 2/2 del modelo, build de producción correcto y medición real de bytes en 390, 768 y 1440 px.
- Los sitios guardados con el id anterior al esquema de slots siguen resolviendo su imagen.

## 2026-08-01 — Etapa 3: rediseño UX, plantillas y drag and drop

### Añadido

- Galería con ocho familias visuales y creación por nombre + plantilla.
- Catálogo único de diez secciones y quince componentes.
- Modelo schema v2 con `SiteTheme`, `BlockStyle`, tipos de sección y migración desde schema v1.
- Angular CDK Drag & Drop para insertar secciones/componentes y reordenar bloques dentro de una sección.
- Panel de propiedades con Contenido, Estilo y Diseño, más controles globales de tema.
- Vista previa sin interfaz de edición y selectores 1440/768/390 sobre el mismo contenido.
- Estados observables de guardado local y persistencia completa de tema, contenido, propiedades y orden.
- Smoke test de navegador de 13 pasos con gestos CDK reales y evidencia en JSON/PNG.

### Cambiado

- La pantalla inicial y el editor se rediseñaron con una interfaz neutral, moderna y más guiada.
- El servicio de workspace pasó de operar la primera sección a gestionar múltiples secciones y bloques por identificador.
- Los cinco bloques iniciales se ampliaron a quince componentes reutilizables.
- El reordenamiento por botones se conserva como alternativa accesible al drag and drop.
- Studio se documenta y valida en el puerto 4310, no en 4200.

### Verificado

- Modelo: build correcto y 2/2 pruebas.
- Frontend: build de producción correcto y 9/9 pruebas.
- Backend: restore/build Release correctos, 0 advertencias y 1/1 prueba.
- Integración: Studio HTTP 200, health `ok` y flujo visual 13/13 con persistencia tras recarga.

### No incluido

- Sin publicación, hosting, dominios, exportación, autenticación, persistencia backend, subida de imágenes, colaboración, IA, plugins, CMS o ecommerce.

## 2026-08-01 — Etapa 2: primera versión observable

### Añadido

- Bienvenida REDPOLL con mensaje de producto, estado vacío y formulario de creación.
- Persistencia local provisional y navegación al editor.
- Editor de tres paneles con página Inicio, cinco bloques y preview 1440/768/390.
- Operaciones de añadir, seleccionar, editar, eliminar y reordenar bloques.
- Indicador de disponibilidad de API en la cabecera.
- API ASP.NET Core 10 con `GET /api/health`, CORS local y DI.
- Contratos compartidos de sitio, página, sección, bloque y dispositivo.
- Pruebas Vitest, Node test, xUnit y smoke test de navegador en Edge.
- Documentación de instalación, ejecución, versiones, decisiones y deuda conocida.

### Cambiado

- Angular quedó fijado en 21.2.x y TypeScript en 5.9.3.
- `site-model` migró de TypeScript 7/CommonJS a TypeScript 5.9/ES modules.
- Las rutas y carpetas duplicadas `features/features` se normalizaron a `features/projects` y `features/editor`.
- Los rangos de dependencias frontend se fijaron a versiones verificadas.

### Eliminado

- Contratos iniciales duplicados y autorreferentes de `site-model`.
- Componentes placeholder generados en la ruta incorrecta.

### Verificado

- Modelo: 1/1 prueba.
- Frontend: build de producción correcto y 4/4 pruebas.
- Backend: build sin advertencias y 1/1 prueba.
- Integración: health `ok`, Studio HTTP 200 y flujo completo en Edge.

### No incluido

- No se añadieron persistencia real, autenticación, Supabase, PostgreSQL, EF Core, Npgsql, CDK, archivos, exportación, usuarios o colaboración.
- No se generó Graphify/CodeGraph.
