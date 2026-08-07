# BLOQUE 02 — Superficie mobile-first del editor

Fecha: 2026-08-02

## 1. Consultas realizadas en CodeGraph

Antes de abrir código se consultaron `graphify-out/GRAPH_REPORT.md` y `graphify-out/graph.json`. La exploración se hizo con el vocabulario exacto del grafo `canvas, catalog, selection, properties, preview, drag, drop, workspace, block, section, device, sheet` y con estas consultas:

- `graphify query "canvas catalog selection properties preview drag drop workspace block section device sheet" --budget 12000`
- `graphify explain "EditorPage"`
- `graphify explain "SiteWorkspaceService"`
- `graphify path "EditorPage" "SiteWorkspaceService"`
- `graphify affected "BlockDropTarget" --depth 3`

El grafo ubicó `EditorPage` como coordinador del editor y `SiteWorkspaceService` como dependencia directa de persistencia, historial, páginas, secciones y bloques. También confirmó que `BlockDropTarget` afecta la resolución de destinos, la selección posterior al drop y las operaciones de mover/pegar.

## 2. Arquitectura encontrada

- Frontend Angular 21 standalone con Signals y formularios reactivos.
- `EditorPage` coordina sitio activo, página, selección, formularios, catálogo y operaciones CDK drag and drop.
- `editor-catalog.ts` aporta plantillas, secciones y bloques disponibles.
- `SiteWorkspaceService` mantiene el estado en Signals, historial undo/redo, migraciones y persistencia local. Su estado real de guardado es `saving | saved | error`.
- El modelo compartido `@redpoll/site-model` define `Site`, `SitePage`, `SiteSection`, `ContentBlock`, tema y dispositivos de preview.
- El backend ASP.NET Core 10 sigue desacoplado del guardado del editor; en este bloque solo se comprobó su compilación, pruebas y salud.

## 3. Componentes extraídos

- `EditorTopBar`: navegación, identidad, estado real de guardado, preview, guardar y overflow.
- `EditorCanvas`: superficie desplazable, selector responsive, historial y gesto de zoom existente.
- `EditorBottomSheet`: navegación principal y estados `peek`, `half` y `full`, incluidos gestos verticales.
- `EditorContextToolbar`: acciones reales para sección o bloque seleccionado.
- `EditorDeviceSwitcher`: selector compartido móvil/tablet/escritorio.
- `EditorPage` queda como coordinador del flujo y conserva el renderizador y el motor actual para no duplicar lógica ni adelantar el siguiente bloque.

## 4. Archivos creados y modificados

### Creados

- `apps/studio/src/app/features/editor/components/editor-ui.types.ts`
- `apps/studio/src/app/features/editor/components/editor-top-bar/editor-top-bar.ts`
- `apps/studio/src/app/features/editor/components/editor-top-bar/editor-top-bar.scss`
- `apps/studio/src/app/features/editor/components/editor-canvas/editor-canvas.ts`
- `apps/studio/src/app/features/editor/components/editor-canvas/editor-canvas.scss`
- `apps/studio/src/app/features/editor/components/editor-bottom-sheet/editor-bottom-sheet.ts`
- `apps/studio/src/app/features/editor/components/editor-bottom-sheet/editor-bottom-sheet.scss`
- `apps/studio/src/app/features/editor/components/editor-context-toolbar/editor-context-toolbar.ts`
- `apps/studio/src/app/features/editor/components/editor-context-toolbar/editor-context-toolbar.scss`
- `apps/studio/src/app/features/editor/components/editor-device-switcher/editor-device-switcher.ts`
- `apps/studio/src/app/features/editor/components/editor-device-switcher/editor-device-switcher.scss`
- `apps/studio/scripts/editor-surface-browser.mjs`
- `docs/progress/BLOQUE-02-EDITOR-MOBILE-FIRST.md`

### Modificados

- `apps/studio/src/app/features/editor/editor-page/editor-page.ts`
- `apps/studio/src/app/features/editor/editor-page/editor-page.html`
- `apps/studio/src/app/features/editor/editor-page/editor-page.scss`
- `apps/studio/src/app/features/editor/editor-page/editor-page.spec.ts`
- `apps/studio/package.json`

No se modificó el modelo del sitio, `SiteWorkspaceService`, el backend ni el núcleo de drag and drop.

## 5. Bottom sheet

- Estado inicial `peek`, con las cuatro categorías visibles y canvas dominante.
- `half` muestra el carrusel de opciones frecuentes manteniendo el sitio visible.
- `full` convierte los catálogos en grillas, habilita búsqueda y desplazamiento vertical.
- El tirador abre o cierra por toque y por gesto real de puntero hacia arriba/abajo.
- Las transiciones respetan `prefers-reduced-motion`.
- Categoría inicial: `Secciones`.

## 6. Comportamiento por dispositivo

- Móvil: top bar compacta, canvas vertical, bottom sheet superpuesto y barra contextual cercana a la selección.
- Tablet: misma lógica, bottom sheet adaptado y preview de 768 px seleccionable.
- Escritorio: catálogo izquierdo, canvas central y propiedades a la derecha; usa los mismos Signals, renderizador y acciones.
- No existe un editor alternativo ni estado duplicado por breakpoint.

## 7. Controles contextuales

- Sección: Editar, subir, bajar, duplicar y eliminar. Los movimientos respetan primera/última posición.
- Bloque: Editar contenido, Estilo, Duplicar y Eliminar.
- Solo existe una barra contextual visible para la selección actual.
- Los controles permanentes de inserción dentro del canvas se ocultan cuando no hay selección o arrastre.
- “Editar” en una sección abre el primer contenido editable; si está vacía, abre Componentes. No se simula un inspector de sección inexistente.

## 8. Accesibilidad

- Controles principales con mínimo táctil de 44 px; comprobados en navegador.
- Elementos nativos `button`, `input`, `nav` y `role="toolbar"` para navegación básica por teclado.
- Foco visible global mediante `--rp-focus-ring`.
- Labels y nombres accesibles en acciones de icono, movimiento, panel y dispositivos.
- No hay acciones que requieran hover.
- Tirador amplio con `touch-action: none` y contenido con desplazamiento natural.
- `prefers-reduced-motion` elimina animaciones y transiciones no esenciales.

## 9. Funciones conservadas

El recorrido real confirmó:

- crear un sitio desde una plantilla;
- abrirlo en el editor;
- añadir secciones y componentes;
- selección de sección y bloque;
- edición de texto con los controles existentes;
- cambio de color inmediato;
- preview móvil, tablet y escritorio;
- guardar y mostrar estado real;
- recargar conservando texto, color y estructura;
- historial y operaciones existentes;
- conexiones CDK y resolución actual de destinos DnD sin reescritura.

## 10. Fuera de alcance conservado

No se implementaron gestos avanzados de movimiento, mantener presionado para mover, zonas magnéticas nuevas, motor DnD nuevo, recorte o carga nueva de imágenes, contenedores/columnas nuevos, multipágina, backend CRUD, autenticación, publicación, exportación, hosting, colaboración, IA ni ecommerce.

La pestaña Páginas muestra únicamente Inicio y explica que las adicionales no están disponibles. No ofrece una acción falsa de creación.

## 11. Builds y pruebas

- Frontend: `npm.cmd run build` — correcto, sin errores ni advertencias de presupuesto.
- Frontend: `npm.cmd test -- --watch=false` — 7 archivos, 23 pruebas superadas.
- Modelo compartido: `npm.cmd test` — build TypeScript correcto, 2 pruebas superadas.
- Backend: `dotnet build Redpoll.Api.csproj -c Release` — correcto, 0 advertencias, 0 errores.
- Backend: `dotnet test tests/Redpoll.Api.Tests/Redpoll.Api.Tests.csproj -c Release --no-restore` — 1 prueba superada.
- Salud: `GET http://localhost:5051/api/health` — HTTP 200, `status: ok`.
- Navegador real: Chrome headless por CDP — recorrido completo correcto en 390×844, 768×1024 y 1440×1000.

## 12. Capturas y recorrido automatizado

Directorio: `test-results/bloque-02-editor/`

- `01-mobile-panel-minimizado.png`
- `02-mobile-panel-intermedio.png`
- `03-mobile-panel-expandido.png`
- `04-pestana-secciones.png`
- `05-pestana-componentes.png`
- `06-pestana-estilo.png`
- `06b-pestana-paginas.png`
- `07-seccion-seleccionada.png`
- `08-bloque-seleccionado.png`
- `09-editor-tablet.png`
- `10-editor-escritorio.png`
- `browser-evidence.json`
- `automated-walkthrough.json`

El recorrido reproducible vive en `apps/studio/scripts/editor-surface-browser.mjs` y se ejecuta con `npm run test:editor-surface`. Registra abrir editor, gestos del panel, cambio de categoría, selección, edición, color, inserción, guardado, recarga y tres dispositivos.

## 13. Comparación con las referencias

Coincidencias logradas:

- chrome oscuro y compacto con canvas visualmente prioritario;
- identificación de marca y sitio con guardado visible;
- controles mostrados por contexto en lugar de repetirlos por sección;
- bottom sheet redondeado con tirador, navegación simple y tres alturas;
- selector de dispositivo discreto;
- catálogo visual, búsqueda expandida, acciones táctiles y estilo premium sobrio;
- edición en una sola superficie compartida entre dispositivos.

Diferencias pendientes:

- las referencias emplean composiciones fotográficas terminadas; la plantilla usada en la evidencia es contenido real del catálogo actual y no se añadieron activos ficticios;
- los iconos siguen siendo símbolos ligeros del sistema actual, no una librería ilustrada nueva;
- no se añadieron plantillas dentro del editor porque el flujo real las elige antes de crearlo;
- no se reprodujeron zonas magnéticas ni gestos de arrastre avanzados, reservados al siguiente bloque.

## 14. Problemas conocidos

- El renderizador de bloques y los formularios de propiedades continúan en `EditorPage`; separarlos requiere una intervención posterior sobre el motor, fuera de este bloque.
- No hay propiedades propias de sección. La acción Editar delega al primer bloque o a la biblioteca de componentes.
- La persistencia continúa siendo local al navegador; el backend no guarda sitios todavía.
- Páginas adicionales y administración multipágina permanecen fuera de alcance.
- El DnD conserva sus límites y comportamiento actuales; no se declara como núcleo táctil avanzado.

## 15. CodeGraph

CodeGraph se actualiza al cierre de esta entrega por tratarse de una extracción estructural del editor. La consulta y el resultado se guardan también en la memoria de Graphify para futuras revisiones.
