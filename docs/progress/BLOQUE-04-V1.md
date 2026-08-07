# REDPOLL — BLOQUE 04 / V1: Navbar + Hero de Fuego y Sal

Estado: implementación y validación completadas; actualización de Graphify pendiente de autorización explícita  
Fecha: 2026-08-02  
Plantilla: Fuego y Sal (`maximal`)

## Resultado

Fuego y Sal ya no construye su primer viewport como una pila genérica. La plantilla crea una Navbar y un Hero compuestos mediante variantes tipadas, roles visuales y contenido real:

- `navbar-restaurant`: marca, navegación integrada y CTA.
- `hero-restaurant`: eyebrow, título editorial en dos tonos, cuerpo, dos CTA, fotografía protagonista, prueba social y sello.
- Fotografía gastronómica original con máscara orgánica, capas decorativas y punto focal estable.
- Reordenamiento responsive explícito en móvil, tablet y escritorio.
- Selección, edición directa, guardado y migración conservados por bloque.

Las demás variantes solicitadas quedaron tipadas, pero no se muestran como funcionales todavía: `hero-split-image`, `hero-editorial`, `hero-dark-glow`, `hero-product-dashboard`, `hero-fashion`, `hero-centered` y `hero-full-bleed`. Cada una se implementará como una composición real, no como una recolorización.

## Contratos introducidos

- `SiteSection.variant` identifica la composición de la sección.
- `ContentBlock.role` identifica la función visual de cada bloque dentro de la composición.
- Schema de sitio 6, con migración compatible desde los schemas anteriores.
- Seeds de plantilla capaces de declarar bloques, roles, estilo y medios.
- Medio integrado de ContentPack con `source: builtin` y resolución estable desde `MediaStoreService`.

El renderer conserva el mismo árbol de bloques del editor. Los atributos `data-variant` y `data-role` dirigen la composición sin convertir el Hero en una imagen plana ni sacrificar su editabilidad.

## Recurso visual generado

- Archivo servido: `apps/studio/public/assets/content-packs/fuego-y-sal/hero-fire-grilled-steak.png`.
- Modo: generación nueva con la herramienta integrada de imágenes.
- Prompt resumido: fotografía gastronómica natural y premium de un corte de res a la parrilla, tomates y vegetales asados, romero, mesa oscura, iluminación cálida de fuego, encuadre horizontal 3:2 con el sujeto hacia el centro-derecha, sin texto, logos ni interfaz.

## Evidencia real

- `test-results/bloque-04-visual/v1-composition/01-fuego-y-sal-mobile-after.png`
- `test-results/bloque-04-visual/v1-composition/02-fuego-y-sal-tablet-after.png`
- `test-results/bloque-04-visual/v1-composition/03-fuego-y-sal-desktop-after.png`
- `test-results/bloque-04-visual/v1-composition/after-metrics.json`

| Vista | Hero antes | Hero después | Título antes | Título después | Imágenes |
|---|---:|---:|---:|---:|---:|
| 390 × 844 | 557 px | 750 px | 36 px | 46.75 px | 0 → 1 |
| 768 × 1024 | 517 px | 554 px | 46.08 px | 56.67 px | 0 → 1 |
| 1440 × 1000 | 765 px | 561 px | 86.4 px | 57.52 px | 0 → 1 |

En escritorio el Hero perdió altura vacía y ganó una relación texto/imagen dirigida. En móvil aumenta de altura porque la fotografía se integra bajo el contenido en vez de desaparecer; el desplazamiento sigue siendo natural y el bottom sheet permanece minimizado. Las guías magnéticas visibles en reposo permanecen en cero.

## Comparación con la referencia

Mejoras alcanzadas:

- Jerarquía editorial y contraste tipográfico reconocibles.
- Fotografía protagonista y no decorativa.
- Forma orgánica, fondo en capas, sello y prueba social.
- CTA primario y secundario diferenciados.
- Navegación incluida en la identidad visual de la plantilla.
- Primer viewport con dirección artística propia en los tres anchos.

Diferencias pendientes:

- Las secciones posteriores de Fuego y Sal todavía usan las composiciones genéricas.
- El chrome del editor aún contiene iconografía provisional y no tiene la misma riqueza visual del sitio.
- Falta extraer el renderer compartido para que editor, preview y futura publicación consuman exactamente la misma composición.
- Las variantes restantes de Hero y las variantes de Galería, Productos, Beneficios, Testimonios y CTA aún no están implementadas.
- ~~El ContentPack usa un único original responsive; las derivadas raster físicas se abordarán con la canalización completa de medios.~~ Resuelto: ver [BLOQUE-04-V1B](BLOQUE-04-V1B-CONTENTPACK.md).

## Verificación

- Build `packages/site-model`: correcto.
- Tests `packages/site-model`: 2/2 correctos.
- Build `apps/studio`: correcto.
- Tests `apps/studio`: 30/30 correctos en 8 archivos.
- Test nuevo: composición restaurant renderizada con 8 roles, medio real y edición directa del título.
- Build `apps/api`: correcto, 0 advertencias y 0 errores.
- Tests `apps/api/tests/Redpoll.Api.Tests`: 2/2 correctos.
- Salud API: `GET http://localhost:5051/api/health` → `status: ok`.
- Recorrido de navegador: correcto en 390, 768 y 1440 px; el sitio temporal se limpia al finalizar.

## CodeGraph

Antes de modificar se consultaron `TEMPLATES`, `createSection`, `BlockImage`, `MediaStoreService`, `migrateSection` y `SiteSection`, incluyendo sus rutas de dependencia y efectos colaterales.

La actualización incremental posterior detectó 49 archivos de código y 44 recursos semánticos cambiados, pero no pudo completarse porque Graphify requiere enviar documentación e imágenes al backend externo Gemini. El entorno rechazó esa divulgación sin autorización explícita del usuario. `graph.json` y `GRAPH_REPORT.md` permanecen en la versión anterior; no fueron reemplazados ni quedaron corruptos.

## Siguiente paso recomendado

V2: extraer un `SiteRenderer` compartido y convertir el patrón de variantes/roles en una API reusable. Después, aplicar el mismo nivel de dirección artística a Beneficios y Menú/Productos de Fuego y Sal antes de ampliar otras plantillas.
