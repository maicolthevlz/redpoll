# REDPOLL — BLOQUE 02: RENDERER SEMÁNTICO ÚNICO

Estado: implementado y verificado
Fecha: 2026-08-04

Puerta de entrada comprobada antes de empezar: schema 3 disponible, compila y **20/20** pruebas del modelo.

## Consultas de CodeGraph

| Consulta | Hallazgo |
|---|---|
| `GRAPH_REPORT.md` | 1334 nodos, 2389 aristas antes del bloque |
| `explain "SiteRenderer"` | Grado 6. Consumido sólo por `template-preview.ts` |
| `explain "SiteBlock"` | Grado 3. Sólo lo usa `site-renderer.ts` |
| Búsqueda de superficies de render | **Tres**: `editor-page.html`, `site-renderer.*`, `template-preview.html` |

**Renderers duplicados detectados:** dos. El `@switch` embebido en `editor-page.html` —exactamente el «switch gigante dentro de EditorPage» que el bloque prohíbe— y `SiteRenderer`. Ambos leían el modelo anterior; **ninguno leía schema 3**.

## Arquitectura final

```text
SiteDocumentRenderer      ← único punto documento v3 → DOM
├─ tokens del tema por variables CSS
└─ PageRenderer           ← shell habilitado + <main>
   ├─ <aside> banner
   ├─ <header> + <nav>
   ├─ <main>
   │  └─ NodeRenderer     ← recursivo, resuelve la unión discriminada
   └─ <footer>
```

Tres responsabilidades separadas, ningún `switch` en `EditorPage`. `NodeRenderer` se invoca a sí mismo para los hijos, así que anidar no requiere plantilla aparte.

## Componentes creados

- `shared/document-renderer/site-document-renderer.ts|.html|.scss` — sitio y tema.
- `shared/document-renderer/page-renderer.ts|.html` — shell y página.
- `shared/document-renderer/node-renderer.ts|.html|.scss` — nodos, recursivo.
- `shared/document-renderer/render-mode.ts` — modos y saneado de enlaces.
- `shared/document-renderer/demo-document.ts` — documento demostrativo.
- `shared/document-renderer/document-renderer.spec.ts` — 16 pruebas DOM.
- `features/renderer-demo/*` — prueba observable.

## Archivos modificados

- `app.routes.ts` — ruta `/renderer-demo`.

Ningún archivo del editor, del modelo ni del backend fue modificado.

## Árbol DOM de ejemplo

Volcado real de `preview-desktop` (`test-results/bloque-02-renderer/dom-preview-desktop.txt`):

```text
div.site-root
  aside.site-banner
    div → p
  header.site-header
    div → h2 [brand], a
  main.site-main
    section [hero]
      div
        span [eyebrow]
        h1 [title]
        p [body]
        a [actions]
        app-media-image [media] → div → img
    section [products]
      div
        h2 [title]
        p [body]
        ul → li, li, li
  footer.site-footer
    div → h2, p, ul → li → a
```

Un solo `<h1>` en la página; la marca del header es `<h2>` porque el renderer eleva el suelo de jerarquía a 2 dentro del shell.

## Editor vs preview

La diferencia es **atributos, nunca estructura**. Medido en las cuatro vistas:

| | preview | editor |
|---|---:|---:|
| `[data-node-id]` | **0** | **24** |
| Etiquetas y conteos | idénticos | idénticos |
| Título de la página | «Sabor que se siente» | «Sabor que se siente» |

En preview no se emite ni un identificador, ni contorno, ni toolbar, ni drop zone. La decoración del editor es **externa**: un selector CSS del contenedor (`[data-demo-mode='editor'] [data-node-id]`) dibuja el contorno, sin tocar el HTML del sitio. Por eso la selección no altera el layout: la prueba compara la lista de etiquetas de ambos modos y exige igualdad.

## Evidencia de reutilización

Un solo componente, dos modos. La prueba 14 compara la forma del `<main>` en ambos modos y exige que coincidan. Las cuatro vistas capturadas dan los mismos conteos de etiquetas y el mismo texto.

## HTML semántico y seguridad

- `<aside>`, `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<h1>`–`<h6>`, `<p>`, `<ul>`/`<ol>`/`<li>`, `<blockquote>`/`<cite>`, `<img>`, `<a>`, `<button>`.
- **`<a>` cuando hay destino, `<button>` cuando no.** Enlaces sin `href`: **0** en las cuatro vistas.
- Sin `innerHTML` en ningún punto. El rich text se emite fragmento a fragmento por interpolación, que escapa por construcción.
- `safeHref` rechaza `javascript:`, `data:`, `vbscript:` y `file:`. `newTab` fuerza `rel="noopener noreferrer"`.
- Nodo desconocido: aviso discreto en editor, nada en preview. La página no se rompe en ninguno de los dos.

## Tema

Un único juego de variables CSS emitido por `themeToVars`: colores, dos familias tipográficas, escalones de radio, sombra, borde, spacing —sensible a la densidad del tema— y pesos. **No hay una hoja por plantilla**: una plantilla aporta valores.

## Capturas

`test-results/bloque-02-renderer/`: `preview-desktop.png`, `preview-mobile.png`, `editor-desktop.png`, `editor-mobile.png`.

## Pruebas

16 pruebas DOM, incluidas las 14 obligatorias: sitio con shell; página y apagado de shell; sección con papel y variante; jerarquía de encabezados; párrafo; botón como `<a>` y como `<button>`; imagen; ausencia de controles en preview; identificadores en editor; nodo desconocido; tokens del tema; saneado de contenido; identificadores conservados; mismo renderer en ambos modos. Más listas y estabilidad de layout.

## Builds y suites

| Comando | Resultado |
|---|---|
| `npm --prefix packages/site-model test` | **20/20** |
| `npm --prefix apps/studio run build` | correcto, sin advertencias |
| `npm --prefix apps/studio test -- --watch=false` | **71/71** en 11 archivos |
| `dotnet build -c Release` | correcto, 0 advertencias |
| `dotnet test -c Release` | **2/2** |
| `graphify update .` | 1362 nodos, 2470 aristas |

## Problemas conocidos

- **El canvas del editor sigue con su propio `@switch`.** El renderer nuevo lee schema 3, y el editor opera sobre el modelo anterior con CDK Drag & Drop atado a `.rendered-block`. Sustituirlo exige rehacer el drag and drop, que este bloque excluye explícitamente. Los criterios 2 y 3 quedan cumplidos para el renderer de documento y la prueba observable, **no para el canvas**.
- `SiteRenderer` y `SiteBlock` siguen existiendo para el modelo anterior; se retiran cuando el editor pase a schema 3.
- La capa de composición por variante (`_site-compositions.scss`) espera el DOM del modelo anterior; las variantes no se aplican todavía al renderer nuevo.
- El nodo `video` no recibe aún la fuente del asset; sólo emite `<video controls>`.
- La barra inferior del studio se solapa con el contenido en la ruta de demostración en móvil; es del armazón de la app, no del renderer.
- Entre `<main>` y `<section>` queda el host `app-node-renderer` con `display:contents`, transparente para el layout.
