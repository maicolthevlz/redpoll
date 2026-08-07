# REDPOLL — BLOQUE 05 / V2–V3: renderer único, variantes alcanzables y decoraciones controladas

Estado: implementado y verificado
Fecha: 2026-08-03

## Por qué

Tres hallazgos abrieron este bloque, y ninguno era de composición sino de acoplamiento:

1. **La composición estaba fusionada con la plantilla.** Las 58 líneas de `_site-compositions.scss` empezaban todas por `.preview-device[data-template='maximal']`. La variante no era la unidad de composición: la plantilla lo era. Aplicar `hero-restaurant` a otra plantilla daba bloques apilados, y dar a Luna Atelier su propio hero significaba reimplementar, no reutilizar.
2. **`HERO_VARIANTS` tenía grado 2 en el grafo:** sólo se re-exportaba. Nada lo consumía. De 12 variantes tipadas, 2 tenían composición.
3. **El "Ver ejemplo" mentía.** `template-preview.html` no contenía ni una ocurrencia de `site-section`, `data-variant` o `data-role`: renderizaba HTML propio (`hero-art`, `gallery-art`) que el editor no podía reproducir.

## 1 — Composición desacoplada de la plantilla

`_site-compositions.scss` se parte en dos capas con responsabilidades distintas:

- **Dirección de arte**: tokens por plantilla — pareja tipográfica, escala de títulos, máscaras orgánicas, inclinaciones. Añadir una plantilla es declarar tokens.
- **Composición**: reglas por `[data-variant]`, sin saber a qué plantilla pertenecen. Añadir una variante es declarar composición.

Fuego y Sal conserva su identidad porque sus formas orgánicas viajaron a tokens (`--site-mask-organic`, `--site-blob-radius`, `--site-media-tilt`), no porque su CSS siga clavado a `maximal`.

### El ancla de scope

Quitar `[data-template]` bajó la especificidad de las reglas a (0,3,1), empatando con las genéricas de `editor-page.scss` que, al ser estilos de componente, se inyectan después y ganaban por orden. El título de escritorio pasó de 57.52 px a 86.4 px —el `6vw` genérico— sin que nada fallara en compilación.

La corrección es anclar en `.site-page`, la raíz de render, que sube la especificidad sin reintroducir acoplamiento a la plantilla. Es la razón de que cada regla de composición empiece por ahí.

## 2 — Renderer único y muerte del preview paralelo

- `site-factory.ts` extrae la fábrica de secciones que vivía privada en `SiteWorkspaceService`. El sitio creado y el previsualizado nacen de la misma semilla.
- `app-site-renderer` renderiza un sitio sin herramientas de edición, emitiendo el mismo contrato de DOM que el lienzo: `.site-page`, `.site-section[data-variant]`, `.section-blocks`, `.rendered-block[data-role]`.
- `_site-base.scss` saca la apariencia base del sitio de `editor-page.scss`. Estaba atrapada en el componente del editor, que es exactamente por qué el preview no podía reutilizarla.
- Las miradas de reserva por plantilla llevan `:not([data-variant])`: son el aspecto de una sección sin composición declarada y no deben competir con una variante que sí la declara.

`template-preview` pasó de 85 líneas de HTML inventado a una etiqueta `<app-site-renderer>`.

## 3 — Contrato tipado de variantes

`variant-contract.ts` declara, por variante, qué papeles necesita (`required`), cuáles enriquecen (`optional`), cuáles ignora por diseño (`ignored`) y qué ranuras de adorno reserva (`decorSlots`). `missingRoles()` permite al editor saber qué le falta a una sección antes de dibujarla con huecos.

## 4 — Doce variantes implementadas

Ocho de hero —`hero-restaurant`, `hero-split-image`, `hero-editorial`, `hero-dark-glow`, `hero-product-dashboard`, `hero-fashion`, `hero-centered`, `hero-full-bleed`— y cuatro de navbar. Cada una con intención responsive explícita en 390, 768 y 1440 px.

## 5 — Tipografía

No había ni un `@font-face`, ni un archivo de fuente, ni un link. `font-family: Manrope` a secas cae al valor inicial del navegador —una serif— cuando la fuente falta. Tres de cada cuatro plantillas mostraban una tipografía que no era la suya, y la "pareja tipográfica propia" que la ruta lista como entregable de V1 era ficticia.

`FONT_STACKS` publica una pila completa por fuente. Cuando se incorporen los woff2, el primer nombre de cada pila los tomará sin más cambios.

## 6 — Decoraciones controladas

El principio que las hace posibles sin convertir el editor en Photoshop:

> **La variante decide dónde y con qué forma. El usuario decide de qué tipo y cuánto.**

- La **variante** aporta la ranura: posición, tamaño y giro.
- El **tipo** aporta la pintura: `glow`, `blob`, `texture`, `grain`, `beam`, `ring`.
- La **intensidad** aporta la fuerza: sutil, media, marcada.

No se expone ninguna coordenada, desenfoque ni opacidad. Los adornos salieron de los pseudo-elementos a divs `.site-decor` explícitos, lo que además separa la capa de adorno de la de contenido y prepara el desborde real de la cuadrícula.

Cambiar de variante descarta los adornos elegidos: sus ranuras pertenecían a la composición anterior. Es deliberado y está cubierto por prueba.

## 7 — Panel de sección

Un tercer modo, **Sección**, junto a Sitio y Elemento. Seleccionar una sección lo abre, porque es lo que el usuario acaba de señalar. Ofrece el diseño de la sección y la profundidad de cada ranura, con el texto que explica el reparto de decisiones.

## Evidencia de navegador

Fuego y Sal, comparada contra el baseline de V1:

| Vista | Hero V1 | Hero ahora | Título V1 | Título ahora |
|---|---:|---:|---:|---:|
| 390 × 844 | 750 px | 750 px | 46.75 px | 46.75 px |
| 768 × 1024 | 554 px | 546 px | 56.67 px | 55.52 px |
| 1440 × 1000 | 561 px | 561 px | 57.52 px | 57.52 px |

Móvil y escritorio coinciden al decimal. La diferencia de tablet son 15 px de contenedor, consistente con una barra de scroll presente en esta corrida y ausente en la anterior, no con un cambio de composición.

Tipografía efectiva por plantilla, medida en el navegador:

| Plantilla | Variante | Fuente resuelta |
|---|---|---|
| Fuego y Sal | `hero-restaurant` | Georgia |
| Luna Atelier | `hero-editorial` | Manrope |
| RUIDO® | `hero-dark-glow` | Space Grotesk |
| Nimbo | `hero-centered` | Inter |

Recorrido funcional del panel, sobre la build de producción:

- Los adornos de fábrica se dibujan: `behind-media:blob:bold`, `edge:texture:medium`.
- Seleccionar el hero abre el modo Sección, habilitado y activo.
- Se ofrecen las ocho variantes de hero.
- Cambiar a `hero-centered` recompone y sustituye las ranuras: el blob y la textura desaparecen, aparece `behind-content:ring`.
- Cambiar el adorno a `glow` funciona.
- Todo sobrevive a la recarga.

## Verificación

- Build y tests `packages/site-model`: correctos, 2/2.
- Tests `apps/studio`: 44/44 en 9 archivos (antes 33).
- Build de producción: correcto.
- El chunk del editor bajó de 231.32 kB a 223.06 kB pese a sumar el panel de sección, porque la capa base del sitio salió del componente.

## Diferencias pendientes

- Las secciones posteriores al primer viewport —Beneficios, Menú/Productos, Galería, Testimonios, CTA— siguen sin variantes. Es V4.
- No hay webfonts reales. Las pilas resuelven a fuentes del sistema; hacen falta los archivos woff2.
- El desborde real de la cuadrícula sigue sin ser posible: las secciones de hero llevan `overflow:hidden` para contener los adornos. Requiere recortes independientes por capa.
- El lienzo del editor todavía renderiza sus bloques con su propia plantilla interactiva; comparte la capa de estilo y el contrato de DOM con `app-site-renderer`, pero no el árbol de componentes.
- `scripts/browser-smoke.mjs` sigue roto: apunta a `.template-card .template-actions button:first-child`, contenedor que ya no existe. El recorrido de 13 pasos que el README declara aprobado fallaría en su primer paso.
