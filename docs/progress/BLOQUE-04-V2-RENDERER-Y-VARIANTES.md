# REDPOLL — BLOQUE 04 / V2: Renderer único, variantes desacopladas y contrato de composición

Estado: implementado y verificado
Fecha: 2026-08-03

## Diagnóstico de partida

El sistema de composición existía y funcionaba, pero estaba mal acoplado. Tres hallazgos concretos:

1. **La composición estaba clavada a la plantilla.** Las 58 líneas de `_site-compositions.scss` empezaban todas por `.preview-device[data-template='maximal']`. La unidad de composición no era la variante sino la plantilla: aplicar `hero-restaurant` a otro sitio devolvía bloques apilados, y dar a Luna Atelier su propio hero significaba reimplementar, no reutilizar.
2. **`HERO_VARIANTS` tenía grado 2 en el grafo** — sólo re-exportado y contenido. Nada lo consumía. De 12 variantes tipadas, 2 tenían composición.
3. **El preview de plantilla mentía.** `template-preview.html` no contenía ninguna ocurrencia de `site-section`, `data-variant` ni `data-role`: dibujaba su propio HTML (`hero-art`, `hero-content`, `gallery-art`). El usuario veía antes de crear algo que el editor no podía producir.

## Paso 1 — Composición desacoplada de la plantilla

`_site-compositions.scss` se reorganizó en dos capas explícitas:

- **Dirección de arte**, por plantilla: pareja tipográfica, peso y tracking de display, máscara orgánica, radio de los adornos e inclinaciones, expresados como tokens (`--site-font-display`, `--site-mask-organic`, `--site-blob-radius`, `--site-media-tilt`…). Una plantilla nueva declara tokens.
- **Composición**, por `[data-variant]`, sin saber a qué plantilla pertenece. Una variante nueva declara composición.

Los valores por defecto son neutros (máscara rectangular, sin inclinación, display heredado), de modo que una variante aplicada a una plantilla sin dirección de arte propia compone bien y se ve sobria en vez de romperse.

### Regresión encontrada y corregida

Quitar `[data-template='maximal']` bajó la especificidad de los selectores a (0,3,1), empatando con las reglas genéricas de `editor-page.scss`. Al ser estilos de componente, Angular los inyecta después y ganaban por orden: el título del hero pasó de 57.52 px a 86.4 px (`6vw` genérico) en escritorio. Se resolvió anclando la composición a `.site-page`, la raíz de render — que sube la especificidad sin reintroducir acoplamiento a la plantilla.

Tras el arreglo, Fuego y Sal reproduce el baseline de V1 exactamente en móvil (750 px / 46.75 px) y escritorio (561 px / 57.52 px). Tablet queda en 546 px / 55.52 px contra 554 px / 56.67 px: 15 px menos de contenedor, consistente con una barra de scroll presente en esta corrida y no en la de V1, no con un cambio de composición.

## Paso 2 — Renderer único del sitio

- Nuevo `apps/studio/src/app/shared/site-renderer/`: `SiteRenderer` (página) y `SiteBlock` (bloque, recursivo para contenedores y columnas).
- Nueva fábrica pura `core/site-factory.ts` con `createBlock`, `createSection` y `createStarterPage`. `SiteWorkspaceService` dejó de tener su copia privada y delega en ella, así que el sitio creado y el previsualizado nacen de la misma semilla.
- `template-preview` dejó de dibujar su maqueta: consume `app-site-renderer` con la página real de la plantilla. Se eliminaron 55 líneas de CSS muerto.
- La apariencia base del sitio salió de `editor-page.scss` a `styles/_site-base.scss`, global. Estaba atrapada en el componente del editor, que era la razón de fondo por la que el preview no podía reutilizarla. El chunk `editor-page` bajó de 231.32 kB a 218.63 kB y el presupuesto de SCSS dejó de excederse.

Las miradas de reserva por plantilla y por tipo de sección llevan ahora `:not([data-variant])`: son el aspecto de una sección sin composición declarada y no compiten con una variante que sí la declara.

### Dos defectos reales encontrados por el camino

- `*ngTemplateOutlet` con referencia adelantada al `ng-template` renderizaba correctamente en el entorno de pruebas pero **nada** en el build de producción: ocho anclas `<!--container-->` y ningún bloque. Se sustituyó por un componente recursivo, que además elimina la cuestión de alcance. La prueba de equivalencia no lo detectó porque comparaba dos estructuras que en test sí renderizaban; se endureció para exigir los ocho papeles del hero por nombre y la misma cuenta de bloques.
- El CTA secundario quedaba con el color de texto del tema sobre fondo oscuro, ilegible en `hero-dark-glow`. Corregido también para `hero-fashion` y `hero-full-bleed`.

## Paso 3 — Contrato tipado de variantes

Nuevo `packages/site-model/src/variant-contract.ts`: cada variante declara `required`, `optional` e `ignored` en términos de papeles, más `missingRoles()` para saber qué le falta a una sección antes de dibujarla con huecos, y `ROLE_BLOCK_TYPE` para completarla.

Tres pruebas lo sostienen: toda variante tipada declara contrato; cada plantilla cumple el contrato de las variantes que usa; y ninguna plantilla usa una variante que exige medio sin aportarlo.

## Paso 4 — Variantes implementadas

Las ocho variantes de hero y las cuatro de navbar tienen composición propia, con intención responsive explícita. Cuatro están en uso con contenido real:

| Plantilla | Navbar | Hero |
|---|---|---|
| Fuego y Sal | `navbar-restaurant` | `hero-restaurant` |
| Luna Atelier | `navbar-editorial` | `hero-editorial` |
| RUIDO® | `navbar-dark` | `hero-dark-glow` |
| Nimbo | `navbar-simple` | `hero-centered` |

Las cuatro restantes (`hero-split-image`, `hero-product-dashboard`, `hero-fashion`, `hero-full-bleed`) exigen fotografía y ninguna plantilla salvo Fuego y Sal tiene ContentPack. Su composición está escrita y probada por contrato, pero no se asignó a ninguna plantilla para no dejar un hueco de medio visible.

## Evidencia

`test-results/bloque-04-v2/final/` — cuatro plantillas × 390, 768 y 1440 px, más `preview/ver-ejemplo-maximal.png`.

| Plantilla | Variante | Hero móvil | Hero tablet | Hero escritorio |
|---|---|---:|---:|---:|
| maximal | `hero-restaurant` | 750 px | 546 px | 561 px |
| clay | `hero-editorial` | 485 px | 473 px | 485 px |
| brutal | `hero-dark-glow` | 442 px | 480 px | 480 px |
| glass | `hero-centered` | 442 px | 408 px | 418 px |

El preview reporta `usaRenderer: true`, `maquetaVieja: false` y la imagen real cargada.

## Verificación

- Build y tests `packages/site-model`: correctos, 2/2.
- Tests `apps/studio`: 38/38 en 9 archivos (antes 33; se añadieron 5).
- Build de producción: correcto, sin advertencias ni presupuesto excedido.
- Grafo actualizado: 1129 nodos, 1938 aristas.

## Diferencias pendientes

- **Las tipografías de tema no se cargan.** `theme.font` se aplica con `font-family` sin `@font-face` ni webfont, así que Manrope, Inter y Space Grotesk caen a la serif del sistema. Es previo a este bloque y afecta a toda plantilla que no use Georgia.
- Sólo hay 4 plantillas en el catálogo; el README declara 8.
- Las secciones posteriores al primer viewport (Beneficios, Productos, Galería, Testimonios, CTA) siguen sin variantes: la composición existe para navbar y hero.
- El lienzo del editor mantiene su propio árbol de render con los adornos de edición; comparte con `SiteRenderer` el contrato de DOM, la capa de estilo y la fábrica, y una prueba verifica que producen la misma estructura, pero no es todavía el mismo componente.
- `scripts/browser-smoke.mjs` sigue roto por el selector `.template-actions`, reportado en el bloque anterior y no corregido aquí.
