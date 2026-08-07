# REDPOLL — Bloque 1: experiencia inicial y sistema visual

## Resultado

Se construyó la experiencia completa anterior al editor: Inicio, navegación, galería filtrable, preview responsive, lista de sitios y creación en un paso. El editor existente y su drag and drop no fueron rediseñados.

## Consultas en CodeGraph

- Consulta BFS con `project`, `projects`, `list`, `create`, `site`, `template`, `templates`, `theme`, `router`, `preview`, `device`, `workspace` y `catalog`.
- Explicación de `ProjectList`, `TemplatePreview`, `TEMPLATES` y `SiteWorkspaceService`.
- Ruta `ProjectList → project-list.ts → editor-catalog.ts → editor-page.ts → EditorPage`.
- Fuentes preferidas obtenidas de la memoria del grafo: `ProjectList`, `TemplatePreview`, `TEMPLATES`, `SiteWorkspaceService` y `EditorPage`.

## Módulos modificados

- `apps/studio/src/app/app.*` y `app.routes.ts`: shell, marca, navegación y rutas.
- `apps/studio/src/styles/_tokens-app.scss` y `styles.scss`: tokens y estados globales.
- `apps/studio/src/app/features/projects/project-list/*`: las tres pantallas y creación.
- `apps/studio/src/app/shared/template-card/*`: tarjetas con contenido real de cada plantilla.
- `apps/studio/src/app/shared/template-preview/*`: preview completo en móvil, tablet y escritorio.
- `apps/studio/src/app/core/editor-catalog.ts`: taxonomía de seis tipos de proyecto.

## Sistema visual

REDPOLL utiliza rojo como firma de marca y azul/violeta para selección e interacción. El resto del chrome se apoya en superficies neutras, tipografía de alto contraste, radios suaves, sombras discretas, foco visible y objetivos táctiles de 48 px. Los tokens están documentados en `docs/design/REDPOLL_APP_TOKENS.md`.

## Pantallas y comportamiento

- **Inicio:** propuesta de valor, acción primaria, sitios recientes, estado guardado, última modificación, vacío y plantillas destacadas.
- **Plantillas:** filtros por Restaurante, Boutique, Estudio creativo, SaaS, Portafolio y Agencia; las categorías aún no disponibles se identifican con un estado honesto.
- **Preview:** recorre las ocho secciones reales, muestra estilo, fuente y paleta, y alterna 390, 768 y 1180 px.
- **Sitios:** listado visual ordenado por modificación y acceso directo al editor.
- **Crear sitio:** solicita un único campo de texto —nombre— y una plantilla; no pide dominio ni presenta publicación como disponible.
- **Responsive:** navegación inferior fija, tarjetas a una columna, filtros horizontales y formulario tipo sheet en móvil.

## Verificación de navegador

El recorrido automatizado comprobó Inicio → Plantillas → filtro SaaS → Preview tablet → Usar plantilla → nombre → crear → Editor. Resultado:

- 2 sitios persistidos y visibles como recientes.
- filtro SaaS: 1 resultado, `Nimbo`.
- preview: 8 secciones, 3 muestras de color y fuente Inter.
- crear: 1 campo de texto, 0 campos de dominio y ninguna promesa de publicación.
- navegación final: ruta `/editor/:projectId` con `EditorPage` cargado.

Las capturas y `browser-evidence.json` están en `test-results/bloque-01-experiencia/`.

## Diferencias pendientes

- El adjunto recibido contenía únicamente el texto del encargo; no incluía archivos de imagen para una comparación visual lado a lado.
- Este bloque entrega cuatro plantillas prioritarias. Portafolio y Agencia muestran un estado de preparación, sin simular disponibilidad.
- Los previews no incorporan fotografía de stock porque las imágenes reales se declararon fuera de alcance para este bloque.
- El estado guardado es local y no representa sincronización con backend.

## Pruebas

- Studio: build de producción correcto; 7 archivos de prueba y 22 pruebas verdes.
- Modelo compartido: build y pruebas verdes.
- API: build y pruebas en Release verdes; `/api/health` responde HTTP 200.
