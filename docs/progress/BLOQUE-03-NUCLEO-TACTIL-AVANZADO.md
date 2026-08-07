# REDPOLL — Bloque 03: núcleo táctil avanzado, multipágina y CRUD

Fecha: 2026-08-02

## Resultado

REDPOLL ya dispone de un núcleo de movimiento centralizado, zonas magnéticas explícitas, reordenamiento táctil persistente, multipágina real y sincronización offline-first con un CRUD ASP.NET Core versionado.

La reconstrucción conserva Angular CDK como transporte de eventos de puntero, pero la decisión de destino ya vive en `EditorDragEngineService`. El motor calcula proximidad y velocidad, amplía el radio magnético cuando el gesto es preciso, activa la zona compatible más cercana, desplaza automáticamente el canvas en los bordes, anuncia el destino y emite vibración corta cuando el navegador lo permite.

## Arquitectura implementada

### Modelo compartido

- `Site` usa `schemaVersion: 5`.
- `homePageId` separa la página inicial del orden visual.
- Las migraciones 1, 2, 3 y 4 producen documentos v5 sin perder secciones, bloques, imágenes ni galerías.
- Las páginas mantienen `id`, nombre, slug único y secciones independientes.

### Multipágina

Operaciones funcionales en `SiteWorkspaceService` y en la pestaña Páginas:

- crear una página;
- seleccionar y editar su canvas;
- renombrar y regenerar slug;
- duplicar profundamente con ids nuevos;
- reordenar con botones o drag and drop;
- marcar cualquier página como Inicio;
- eliminar, protegiendo la última página;
- mover la sección seleccionada a otra página;
- persistir y restaurar todas las páginas.

### Núcleo táctil y DnD

- Zonas de inserción antes y después de secciones y bloques.
- Zonas internas para contenedores y cada columna.
- Radio magnético dinámico de 32 a 88 px según velocidad.
- Auto-scroll progresivo del canvas cerca del borde superior o inferior.
- Long press táctil de 280 ms para evitar movimientos accidentales.
- Cambio de destino con feedback visual, anuncio accesible y vibración opcional.
- Escape cancela el gesto.
- `Alt` + flecha arriba/abajo reordena la selección por teclado.
- Los destinos anidados inválidos siguen bloqueados para impedir ciclos o contenedores dentro de contenedores.
- La operación persistente final reutiliza `relocateBlock`, por lo que touch, mouse y teclado comparten el mismo modelo e historial.

### Backend CRUD y sincronización

Rutas disponibles:

| Método | Ruta | Función |
| --- | --- | --- |
| `GET` | `/api/sites` | listar documentos |
| `GET` | `/api/sites/{id}` | leer y devolver `ETag` |
| `POST` | `/api/sites` | crear con versión inicial |
| `PUT` | `/api/sites/{id}` | crear o actualizar |
| `DELETE` | `/api/sites/{id}` | eliminar |

El repositorio guarda JSON en `apps/api/App_Data/sites.json`, serializa accesos con `SemaphoreSlim`, escribe primero un archivo temporal y reemplaza el documento persistente. Cada guardado incrementa `version`; una versión esperada obsoleta devuelve `409 Conflict` con el documento vigente.

Studio conserva localStorage como caché inmediata y sincroniza en segundo plano mediante `SiteApiService`. El estado visible distingue guardado local, sincronizando, nube, offline y conflicto. Ante conflicto se conserva el documento con `updatedAt` más reciente y nunca se descarta silenciosamente una versión remota más nueva.

## Archivos principales

Nuevos:

- `apps/studio/src/app/core/site-remote-store.ts`
- `apps/studio/src/app/core/site-api.service.ts`
- `apps/studio/src/app/features/editor/editor-drag-engine.service.ts`
- `apps/studio/src/app/features/editor/editor-drag-engine.service.spec.ts`
- `apps/studio/scripts/advanced-editor-browser.mjs`
- `apps/api/Sites/SiteDocument.cs`
- `apps/api/Sites/ISiteRepository.cs`
- `apps/api/Sites/FileSiteRepository.cs`
- `apps/api/Controllers/SitesController.cs`
- `apps/api/tests/Redpoll.Api.Tests/SitesControllerTests.cs`

Modificados:

- `packages/site-model/src/index.ts`
- `apps/studio/src/app/app.config.ts`
- `apps/studio/src/app/core/site-workspace.service.ts`
- `apps/studio/src/app/core/site-workspace.service.spec.ts`
- `apps/studio/src/app/features/editor/editor-page/*`
- `apps/studio/src/app/features/editor/components/editor-top-bar/*`
- `apps/studio/src/app/features/projects/project-list/project-list.spec.ts`
- `apps/studio/package.json`
- `apps/api/Program.cs`

## Verificación real

- Modelo compartido: 2/2 pruebas.
- Studio: 27/27 pruebas en 8 archivos.
- API: 2/2 pruebas.
- Build de modelo, frontend y backend: correcto, sin errores.
- Salud: `GET http://localhost:5051/api/health` → `200`, `status: ok`.
- CRUD HTTP: crear v1 → leer → actualizar v2 → conflicto obsoleto `409` → listar → eliminar → lectura `404`.
- Navegador móvil: segunda página `/pagina-2`, gesto táctil con zona magnética activa, cambio real de orden, documento remoto schema 5 y dos páginas, recarga persistente.
- Studio continúa disponible en `http://localhost:4310` y la API en `http://localhost:5051`.

## Evidencia

- `test-results/bloque-03-advanced/01-multipagina-real.png`
- `test-results/bloque-03-advanced/02-zona-magnetica-activa.png`
- `test-results/bloque-03-advanced/03-despues-del-gesto.png`
- `test-results/bloque-03-advanced/04-persistencia-recargada.png`
- `test-results/bloque-03-advanced/browser-evidence.json`
- `test-results/bloque-03-advanced/automated-walkthrough.json`
- `test-results/api-5051-advanced-v2.out.log`

## Límites conocidos

- El backend persiste documentos de sitio, no los blobs de IndexedDB; sincronizar imágenes entre dispositivos requiere un almacén de objetos y queda como siguiente bloque.
- El control de concurrencia es optimista por versión, no colaboración CRDT en tiempo real.
- La ruta pública de páginas y la publicación siguen fuera de este editor; las páginas son editables y persistentes, pero aún no existe un runtime publicado.
- El repositorio por archivo está preparado para una instancia local. Producción multi-instancia debe sustituir `ISiteRepository` por PostgreSQL u otro almacén transaccional.
- No se añadieron autenticación, permisos ni límites por usuario.

## CodeGraph

CodeGraph se consultó antes de abrir código para localizar `EditorPage`, `BlockDropTarget`, `SiteWorkspaceService`, catálogo, persistencia y el único controlador backend previo. Se actualizó al cierre por los nuevos servicios, controlador, contratos y rutas estructurales.
