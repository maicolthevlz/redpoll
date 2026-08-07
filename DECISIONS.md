# REDPOLL — Decisiones de Etapa 3

## D-001 — Un modelo declarativo compartido

**Decisión:** todas las familias visuales usan `Site → SitePage → SiteSection → ContentBlock`, `SiteTheme` y `BlockStyle` con schema v2.

**Razón:** ocho plantillas no justifican ocho motores. El contenido, el orden y las propiedades permanecen independientes del estilo elegido.

## D-002 — Catálogos explícitos, no plugins

**Decisión:** `editor-catalog.ts` declara ocho plantillas, diez secciones y quince componentes con identificadores tipados.

**Razón:** mantiene el alcance auditable, permite tarjetas visuales sin imágenes remotas y evita un sistema de plugins prematuro.

## D-003 — Migración local sin cambiar la clave

**Decisión:** conservar `redpoll.demo-sites.v1` y migrar al leer cualquier sitio schema v1 hacia schema v2.

**Razón:** cambiar la clave habría hecho desaparecer los proyectos locales de la Etapa 2. La migración añade tema, plantilla, tipo de sección y estilos de bloque con defaults seguros.

## D-004 — Angular CDK acotado a listas

**Decisión:** usar `@angular/cdk/drag-drop` para biblioteca → lienzo, biblioteca → sección y reordenamiento de bloques dentro de la misma sección.

**Razón:** CDK aporta feedback y semántica de listas sin convertir el producto en un lienzo absoluto tipo Figma. Las secciones existentes conservan controles ↑/↓ y los bloques ofrecen las mismas alternativas.

## D-005 — Formularios reactivos y selección única

**Decisión:** un bloque seleccionado alimenta un formulario tipado con pestañas Contenido, Estilo y Diseño; el tema global usa otro formulario tipado.

**Razón:** evita editores específicos por plantilla y actualiza una sola fuente de estado con propiedades comprensibles.

## D-006 — Un contenido, tres anchos

**Decisión:** escritorio, tableta y móvil cambian sólo el ancho y la distribución CSS del mismo árbol.

**Razón:** no se guardan variantes por dispositivo ni se exponen breakpoints o media queries al usuario.

## D-007 — Vista previa sobre el mismo lienzo

**Decisión:** el modo preview oculta controles y paneles alrededor del mismo render, en vez de duplicar un segundo renderizador.

**Razón:** garantiza fidelidad y elimina divergencias entre edición y vista previa.

## D-008 — Persistencia local observable

**Decisión:** cada cambio se escribe en `localStorage`, muestra `Guardando…` y pasa a `Guardado`; los fallos de escritura muestran `Error al guardar`.

**Razón:** satisface recuperación tras recarga sin anticipar CRUD, autenticación o sincronización remota.

## D-009 — API sin expansión funcional

**Decisión:** conservar ASP.NET Core 10 únicamente con `GET /api/health` y CORS para 4200/4310.

**Razón:** la Etapa 3 es de UX/editor; agregar persistencia backend sería una ampliación de alcance no autorizada.

## D-010 — CodeGraph como mapa de impacto

**Decisión:** consultar `graphify-out` antes de leer código y actualizarlo incrementalmente tras los cambios estructurales.

**Razón:** el servicio de workspace, el modelo compartido y el editor son nodos de alta conectividad; el grafo reduce lecturas y hace visibles sus dependencias.

## D-011 — El documento v3 se almacena como schema 7, no como schema 3

**Decisión:** el tercer modelo estructural se llama «documento v3», pero su `schemaVersion` es 7.

**Razón:** `schemaVersion` es un contador de formato de almacenamiento, no un nombre de generación, y la cadena real del repositorio ya iba por 6. Fijarlo en 3 haría que cada sitio guardado se leyera como más nuevo que el código, la migración no se dispararía y los sitios existentes quedarían inaccesibles.

## D-012 — Árbol anidado con uniones discriminadas, no grafo de referencias

**Decisión:** los nodos contienen a sus hijos directamente; no hay composición por identificadores.

**Razón:** un documento se recorre sin resolver punteros y se serializa a JSON sin preprocesado. Los ciclos dejan de ser representables, no sólo prohibidos.

## D-013 — Profundidad máxima de seis niveles

**Decisión:** la validación rechaza un anidamiento superior a seis.

**Razón:** `section → grid → column → card → row → button` es la composición más profunda que las plantillas necesitan. Más allá, un árbol deja de ser legible para el usuario y de ser renderizable sin recursión sin fondo.

## D-014 — Estilos por escalones cerrados, sin CSS libre

**Decisión:** spacing, radio, sombra, borde y tipografía se expresan en uniones cerradas; el color se expresa preferentemente como papel del tema.

**Razón:** es lo que hace validable un documento y lo que impide que el usuario produzca un sitio que no se sostiene. Al cambiar la paleta, los nodos que usan papeles siguen la identidad del sitio.

## D-015 — El shell vive una vez en el documento

**Decisión:** banner, header y footer son del sitio; una página puede apagarlos, no redefinirlos.

**Razón:** duplicarlos por página obligaría a repetir cada cambio y permitiría que dos páginas divergieran sin querer.

## D-016 — El almacenamiento no cambia todavía

**Decisión:** el documento v3 se expone como proyección derivada de sólo lectura; se sigue guardando el modelo vigente.

**Razón:** el mapeo de estilos es con pérdida — `padding: 40` se traduce al escalón `lg`. Persistir v3 antes de resolverlo degradaría los estilos del usuario en el primer guardado.

## D-017 — V3 es la fuente de verdad; el canvas anterior se alimenta de una proyección

**Decisión:** `SiteWorkspaceService` guarda `SiteDocumentV3[]` y nada más. El canvas recibe `projectLegacyCanvas()`, una vista de sólo lectura que se rehace después de cada mutación y que no se persiste.

**Razón:** deroga D-016, cuyo motivo desapareció al llegar `DimensionValue`. Mantener dos estados editables obliga a sincronizarlos, y toda sincronización acaba divergiendo; una proyección derivada no puede divergir porque no tiene estado propio. El canvas sobrevive intacto sin volverse una segunda verdad.

## D-018 — Cada campo del canvas apunta a un nodo concreto, o es de sólo lectura

**Decisión:** la proyección emite, junto a cada bloque, un binding que nombra el nodo y la propiedad v3 donde vive cada campo editable. Un campo sin binding no se escribe.

**Razón:** es lo que cierra el problema de `b3--title`: el identificador del bloque proyectado **es** el del nodo que lo ancla, así que editar el título de una tarjeta escribe su nodo `heading` hijo. La alternativa —convertir a modelo anterior, editar y volver a migrar— degradaría los estilos en cada guardado y reintroduciría la doble verdad.

## D-019 — Clave nueva para schema 7, con respaldo y sin reescribir la anterior

**Decisión:** `redpoll.site-documents.v7` es la clave de escritura. `redpoll.demo-sites.v1` se lee una sola vez, se respalda en `redpoll.demo-sites.v1.backup` y no se vuelve a escribir nunca. Una marca impide repetir la migración.

**Razón:** compartir clave habría hecho que una versión anterior del editor leyera un documento que no entiende. Dejar el original intacto convierte la migración en reversible: si algo sale mal, el trabajo del usuario sigue donde estaba.

## D-020 — Lo que el modelo anterior guardaba en `style` y v3 no tenía, gana campo propio

**Decisión:** `size` pasa a `typography.size`, `imageShadow` a `style.shadow`, y `fit`, `ratio` y las nueve posiciones —como punto de interés `focalX`/`focalY`— pasan a `ImageNode`. Los adornos de sección pasan a `SectionNode.decor`.

**Razón:** sin estos campos, hacer de v3 la fuente de verdad habría borrado en el primer guardado ajustes que el usuario ya tenía. Un campo sin destino no es «de sólo lectura», es una pérdida silenciosa; sólo se acepta lo primero cuando el destino no existe y no puede existir sin inventar semántica.

## D-021 — La inversión de color de una sección se deriva de la paleta, y en dos niveles

**Decisión:** `story-dark` calcula su par oscuro leyendo el `--site-*` que hereda y lo entrega ya invertido a sus hijos, en vez de fijar colores propios.

**Razón:** una variante que fija su negro sólo sirve a la plantilla para la que se pintó. Derivarla la hace adoptable por Luna Atelier, Nimbo o RUIDO sin retocar nada. Va en dos niveles por obligación, no por gusto: declarar `--site-bg` a partir de `--site-text` y `--site-text` a partir de `--site-bg` en el mismo elemento es un ciclo de propiedades personalizadas, y CSS anula las dos. Medido en navegador antes de corregirlo.

## D-022 — El icono es un bloque hermano, emparejado por orden

**Decisión:** la iconografía de una pieza repetida es un bloque `icon` con papel propio que precede a su pieza; la composición los coloca juntos anclando cada uno a su fila y dejando que el reparto de la rejilla los alinee por columna.

**Razón:** la alternativa era anidar el icono dentro de `CardNode`, lo que obliga a tocar schema, migración, bindings y `node-ops` para un adorno. Como bloque hermano el icono es editable, movible y borrable con las herramientas que ya existen, y una sección sin iconos sigue cumpliendo su contrato porque el papel es opcional.

## D-023 — `1fr` en vez de `minmax(0,1fr)` cuando los bloques ya declaran `min-width:0`

**Decisión:** las rejillas de varias pistas de las secciones posteriores usan `repeat(N,1fr)`.

**Razón:** medido en Chrome 150, `minmax(0,1fr)` dimensionaba las doce pistas a ancho/12 sin descontar los huecos y dejaba las cuatro primeras en 0 px: la primera tarjeta de Beneficios medía 58 px frente a 276 de las otras dos. Con `1fr` las tres miden 204. El mínimo automático que `minmax(0,…)` venía a neutralizar ya lo cubre el `min-width:0` que estas secciones declaran sobre `.rendered-block`.

## D-024 — La capa por tipo de sección cede ante la variante, no se borra

**Decisión:** las reglas de composición por `[data-section]` de `editor-page.scss` quedan acotadas con `:not([data-variant])`.

**Razón:** con la encapsulación de Angular sumando especificidad, esa capa vencía a la composición compartida dentro del editor, de modo que una sección con variante se veía distinta en el lienzo y en el preview. Borrarlas habría dejado sin composición a las secciones que aún no tienen variante; acotarlas respeta a ambas y marca el camino de retirada.

## D-025 — La barra contextual de un bloque vive fuera del bloque

**Decisión:** la barra de acciones se ancla sobre el borde superior del bloque y se voltea hacia abajo si un ancestro que recorta la dejaría invisible. La de una sección sigue dentro.

**Razón:** anclada dentro, sobre un bloque tan alto como su texto ocupaba el centro geométrico: el doble toque para editar aterrizaba en «Editar contenido» en vez de en el título. Una sección no tiene ese problema porque su relleno de 3.2 rem deja sitio de sobra.

## D-026 — El shell se proyecta al lado de la página, no dentro de ella

**Decisión:** cabecera y pie viven en `document.shell` y la proyección los entrega en `projection.shell`, no dentro de `page.sections`.

**Razón:** el primer intento los metía en la lista de secciones para que el canvas los dibujara sin tocar la plantilla, y cuatro pruebas fallaron con razón: el índice de una sección en la proyección dejaba de coincidir con el del documento, así que insertar o mover una sección habría acabado una posición desplazada. Sus bloques sí entran en el mapa de bindings, de modo que se siguen editando por id: lo que cambia es dónde se dibujan, no si se pueden tocar.

## D-027 — Un tipo de página materializa secciones reales

**Decisión:** cada preset emite las mismas semillas que una plantilla y la página nace compuesta; ningún preset trae cabecera ni pie.

**Razón:** una miniatura o una página con sólo un título obliga al usuario a construir antes de poder enseñar nada, y el principio 3 pide estados iniciales terminados. Excluir el shell del preset es la otra mitad: si cada página trajera su cabecera, cambiar la navbar obligaría a repetir el cambio tantas veces como páginas tenga el sitio.

## D-028 — Ocultar una página del menú no la despublica

**Decisión:** `navigation.visible` sólo decide si la página aparece en el menú; la página sigue existiendo y siendo alcanzable por su dirección.

**Razón:** son dos intenciones distintas y mezclarlas quita control. Un aviso legal, una landing de campaña o una 404 tienen que existir y ser enlazables sin ocupar sitio en la navegación.

## D-029 — Un enlace roto se avisa; uno sin configurar, no

**Decisión:** `brokenLinks` juzga páginas y anclajes internos. Un enlace externo no se valida y un `kind: 'none'` no cuenta como error.

**Razón:** salir a la red para comprobar un enlace externo no es cosa del documento, y un botón que el usuario todavía no ha terminado no es un fallo. Avisar de ambos convertiría el aviso en ruido y dejaría de mirarse.

## D-030 — El reparto es de la colección; la pieza sólo se ocupa de sí misma

**Decisión:** `CollectionNode` declara layout, columnas y destacados; `CardNode` declara orientación, realce y su preset, y puede sobrescribir lo suyo.

**Razón:** es lo que hace posibles a la vez el estilo de conjunto y el override individual que pedía el encargo. La alternativa —que cada tarjeta llevara su reparto— obligaría a repetir el mismo cambio en cada pieza y dejaría que dos tarjetas de la misma serie discreparan sin que nada lo impidiera. Además es coherente con cómo ya funcionan la variante y el contrato de sección.

## D-031 — Una colección sólo contiene tarjetas, y nunca se queda vacía

**Decisión:** la lista blanca de `collection` admite `card` y nada más, y quitar la última pieza se rechaza con su motivo.

**Razón:** una serie deja de serlo en cuanto se mezcla un párrafo suelto entre las piezas, y una colección vacía es un hueco que el usuario no sabe interpretar. Las dos reglas viven en el modelo y no en la interfaz para que un documento escrito a mano quede igual de protegido que uno editado.

## D-032 — `carousel` se declara y no se finge

**Decisión:** el reparto existe en el contrato y el renderer lo dibuja como `horizontal` hasta que haya implementación real.

**Razón:** el encargo lo pedía «cuando exista». Guardarlo ya evita una migración el día que se implemente, y enseñar la fila que de verdad hay es más honesto que un carrusel que no desliza.

## D-033 — El gesto táctil lo pone el navegador; Pointer Events cubre lo que falta

**Decisión:** la pista de los tres carruseles es desplazamiento nativo con `scroll-snap`, y el arrastre por Pointer Events atiende sólo ratón y lápiz.

**Razón:** con el dedo, el navegador ya da el gesto, su inercia y el anclaje. Interceptarlo pone dos implementaciones del mismo gesto compitiendo, y la escrita a mano pierde el momento del sistema. Pointer Events aporta exactamente lo que el navegador no da —arrastrar con ratón o lápiz—, con un solo juego de listeners y ninguno de `mouse*` ni `touch*` por separado.

## D-034 — Ampliar es un botón, no la imagen

**Decisión:** el carrusel de imágenes abre el lightbox desde un control propio, que no se dibuja en edición, y **emite** qué imagen ampliar en vez de resolverlo él.

**Razón:** abrir a pantalla completa al tocar la fotografía choca con lo que un clic significa en edición, que es seleccionarla. Con botón propio las dos acciones conviven, y en edición no se abre por accidente. Emitir la petición en vez de montar el visor dentro deja el lightbox como pieza única para todo el que amplíe, en lugar de una copia por componente.

## D-035 — El bloque 09-D se cierra sin completar, y se documenta como tal

**Decisión:** 09-D queda cerrado con el renderer de `SliderNode`, el lightbox, los controles no-code y la evidencia visual **sin hacer**, listados con nombre y sitio, en vez de seguir troceándolo en entregas cada vez menores.

**Razón:** la decisión es de producto y no técnica: contratos, operaciones y comportamiento compartido están hechos y probados, así que lo que falta no está bloqueado, sólo pendiente. Cerrar con la deuda escrita y comprobada —qué falta, dónde iría y qué le pasa hoy al usuario— vale más que tres entregas parciales más. Lo que no se hace es dar el bloque por terminado: [BLOQUE-09-D](docs/progress/BLOQUE-09-D-CARRUSELES.md#cierre-temporal-2026-08-05) y KNOWN-ISSUES dicen exactamente qué no está.

## D-036 — Las categorías viven en la colección y se referencian por identificador

**Decisión:** la serie declara la lista de grupos; cada tarjeta guarda identificadores, no etiquetas. Borrar un grupo lo quita también de las piezas.

**Razón:** con la categoría escrita como texto en cada tarjeta aparecen «Postres», «postres» y «Postre» en la misma carta sin que nada lo impida, y renombrar obliga a repasar pieza por pieza. Con lista propia, renombrar es un sitio y no deja nada huérfano, y borrar no puede dejar referencias muertas.

## D-037 — Un filtro no es una pestaña, aunque se pinte como tal

**Decisión:** los dos modos —etiquetas y pestañas— emiten botones con `aria-pressed`, nunca un `tablist`.

**Razón:** una pestaña promete cambiar de panel, y aquí hay una sola lista que se recorta. El modo es una decisión de aspecto —una carta pide pestañas, un catálogo pide etiquetas— y el aspecto no debe cambiar lo que se le promete a quien navega a ciegas.

## D-038 — Una tarjeta abre en `h3`

**Decisión:** el renderer sube el suelo de encabezado a 3 para los hijos de una tarjeta.

**Razón:** las catorce anatomías de preset declaran nivel 1, así que una página con siete series emitía cuarenta y un `<h1>`. Una tarjeta es contenido autónomo dentro de su sección y su título va por debajo del de ella. Arreglarlo en el renderer vale para los catorce presets a la vez y para cualquier tarjeta que el usuario arme después.

## D-039 — `wide` entra en el vocabulario canónico; «standard» no

**Decisión:** `CONTAINER_WIDTHS` pasa a `narrow | contained | wide | full` en `nodes.ts`, y los presets que decían «standard» pasan a `contained`.

**Razón:** los presets llegaron con dos valores que el contrato no admitía. «standard» es otro nombre para `contained`, y dos nombres para lo mismo es la clase de duplicación que obliga a mirar en dos sitios para saber qué hace un documento. `wide` sí nombra algo que no existía: un ancho mayor que lo contenido pero todavía con margen. Se añade una vez, donde vive el tipo, y lo ganan a la vez el tema y `ContainerNode`.

## D-040 — El lienzo y el renderer calculan los tokens con la misma función

**Decisión:** el lienzo del editor pinta `themeToVars(theme)` en vez de escribir a mano un puñado de variables.

**Razón:** con dos listas, la del lienzo se quedó corta y el ancho de contenido, la tipografía de títulos, las superficies y la escala no se veían mientras se editaba, aunque sí en la vista previa. Un motor visual que no se ve al usarlo no sirve, y «editor y preview iguales» no puede depender de que alguien recuerde añadir la variable en los dos sitios.


## D-041 — La plantilla materializa el modelo canónico, no un formato propio

**Decisión:** `core/templates/builders.ts` son constructores tipados que devuelven nodos de `SiteDocumentV3`; no hay estructura intermedia ni serialización propia.

**Razón:** una plantilla que estrena formato necesita su propio renderer, su propia migración y su propia validación, y acaba divergiendo del editor. Escribir treinta y seis sitios a mano habría enterrado la anatomía —que es lo que distingue una plantilla— bajo la fontanería de identificadores y estilos. El azúcar sintáctico resuelve lo segundo sin caer en lo primero.

## D-042 — El manifiesto no lleva el documento dentro

**Decisión:** `TemplateManifest` expone `factory(): SiteDocumentV3`, y el árbol se construye al abrir la vista previa o al crear el sitio.

**Razón:** la galería enseña 36 fichas y ninguna necesita el árbol entero para dibujarse. Cargarlos todos para pintar una rejilla es trabajo tirado y obligaría a mantener el documento y su resumen sincronizados a mano.

## D-043 — La vista previa dibuja el documento, no una captura

**Decisión:** la galería usa `app-site-document-renderer` sobre el documento real; `previewAsset` pasa a opcional.

**Razón:** una imagen guardada envejece en cuanto se toca la plantilla y enseñaría algo que ya no es lo que el usuario va a recibir, justo lo contrario del principio de preview fiel. Una maqueta propia sería un segundo renderer que mantener.

## D-044 — Los identificadores de plantilla son deterministas

**Decisión:** los nodos y las páginas de una plantilla llevan identificadores derivados de su id (`brasa-y-sal-page-carta`), y al crear un sitio **no se regeneran**.

**Razón:** son únicos dentro del documento, que es lo que exige el modelo; dos sitios creados de la misma plantilla son documentos distintos y no colisionan. Regenerarlos obligaría a reescribir todos los enlaces internos que la plantilla ya trae resueltos, y ahí es donde se rompería la navegación. Además, una huella estructural calculada sobre identificadores aleatorios cambiaría en cada llamada y las pruebas de duplicados no podrían comparar nada.

## D-045 — Los estilos viven en el componente que emite el marcado

**Decisión:** el shell se viste en `page-renderer.scss` y la tipografía del contenido en `node-renderer.scss`, no en `site-document-renderer.scss`.

**Razón:** la encapsulación emulada de Angular sella cada selector con el atributo del componente que declara la hoja, así que un ancestro nunca casa con el marcado de otro componente. Declararlo en el sitio equivocado no da error: simplemente no se aplica, y el sitio sale con los valores del navegador aparentando estar vestido.

## D-046 — Las variables de caja no se heredan

**Decisión:** `--node-pad-block`, `--node-gap`, `--node-bg` y las demás variables de caja se registran con `@property … inherits: false`. Color, tamaño y peso siguen heredando.

**Razón:** una propiedad personalizada hereda por omisión, así que `var(--node-pad-block, 0)` nunca veía su reserva en un descendiente y cada nivel volvía a aplicar el relleno de su ancestro. En tipografía, en cambio, la cascada es la que espera cualquiera que escriba CSS y es lo que permite que una sección fije el tono de todo su texto.
