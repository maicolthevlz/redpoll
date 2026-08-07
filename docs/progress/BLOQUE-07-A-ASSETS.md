# REDPOLL — BLOQUE 07 / A: assets seguros y reutilizables

Estado: implementado y verificado
Fecha: 2026-08-05
Alcance: la sección **Assets** del encargo de medios. Las otras cuatro
—propiedades de imagen, doce composiciones, fondos y galería con lightbox— no
se abordan aquí. El motivo está al final, sin adornos.

## Punto de partida, verificado con CodeGraph

El grafo mostró que el almacén ya existía y era mejor de lo que la documentación
sugería: `MediaStoreService` guarda en **IndexedDB** —fuera de `localStorage`,
como pide el encargo—, con derivadas responsive, límite de 5 MB, `add`,
`addFromUrl`, `list`, `get`, `remove` y liberación de object URLs. La biblioteca
ya subía, importaba por URL, seleccionaba y eliminaba.

Faltaba exactamente lo que este bloque entrega: **saneado de SVG, búsqueda,
comprobación de usos y eliminación que avisa**.

## A — SVG sanitizado

`svg-sanitizer.ts`, con lista blanca corta y explícita en vez de una librería:
el subconjunto que aceptamos es pequeño y así se audita de un vistazo.

- Se conservan los elementos que dibujan (`path`, `rect`, gradientes, filtros…).
- Se descartan `script`, `foreignObject` y cualquier elemento fuera de la lista.
- Se descartan los manejadores de evento (`onload`, `onclick`, …) en cualquier
  elemento, incluido el `<svg>` raíz.
- `href`/`xlink:href` sólo sobreviven si apuntan dentro del propio archivo
  (`#icono`); una referencia externa carga un documento ajeno y se corta.
- Se descarta cualquier valor con `javascript:` o `data:text/html`.

**Se sanea al entrar, una vez, no al dibujar.** Hoy el estudio pinta los SVG
dentro de `<img src="blob:">`, donde el navegador ya bloquea el guion; basta con
que mañana alguien lo incruste en línea —para colorearlo con la paleta, que es
la razón de usar SVG— para que eso deje de ser cierto. Lo guardado ya está
limpio, y `MediaStoreService.addBlob` rechaza un SVG que no se pueda leer.

## B — Usos de un medio

`SiteWorkspaceService.usesOfAsset(assetId)` recorre todos los documentos del
navegador —páginas y shell— y devuelve dónde está puesto cada medio: sitio,
página y nodo.

Se recorre el árbol en vez de mantener un contador porque un contador se
desincroniza en cuanto una operación falla a medias. Con la lista, eliminar deja
de ser a ciegas: la biblioteca dice **cuántas veces y en qué páginas** está
puesta una imagen antes de borrarla, y lo dice antes, no después.

## C — Búsqueda y metadata

La biblioteca filtra por el texto alternativo, que es lo único que describe a un
medio, y cada tarjeta muestra sus dimensiones y si está en uso. La metadata
—alt, dimensiones, origen, fecha, derivadas— ya se persistía en IndexedDB y se
conserva intacta.

## Verificación

- Modelo 87/87. Frontend **126/126** (11 nuevas: 7 del saneador, 4 de usos).
  Backend 3/3. Builds limpios.
- Las pruebas del saneador fijan qué entra y qué no: si mañana se amplía la lista
  blanca, ahí se ve lo que se está abriendo.

## Lo que este bloque NO entrega, y por qué

El encargo son cinco subsistemas: assets, propiedades de imagen (alt, caption,
cover/contain/fill, focal, ratio, alto y ancho, radius, sombra, borde, overlay,
enlace), doce composiciones, fondos con parallax y galería con lightbox y swipe.

Sólo está el primero. No es un bloqueo técnico: es tamaño. Entregar los cinco en
una pasada significaba entregar cinco mitades, y la puerta de aprobación pide
build, pruebas, navegador, capturas en tres anchos y comparación con la
referencia para cada uno.

**No hay página de evidencia con seis composiciones**, porque las composiciones
no están hechas. Decir lo contrario sería presentar como terminado algo que no
lo está.

### Orden recomendado para lo que falta

1. **Propiedades de imagen.** `ImageNode` ya tiene `fit`, `ratio`, `focalX/Y` y
   `alt`; faltan caption, overlay, borde y alto controlado, y exponerlas en el
   inspector. Es la base de las composiciones.
2. **Composiciones.** Doce presets sobre el motor de layouts que ya existe
   (`grid`, `columns`, proporciones cerradas). Aquí entra la página de evidencia.
3. **Fondos.** `NodeBackground` ya está en el contrato; falta la interfaz y el
   parallax.
4. **Galería.** Captions, gaps, ratio, lightbox y swipe, sobre el nodo `gallery`
   que ya se proyecta.

Todo esto depende además de que haya fotografías reales en el ContentPack: el
pack sigue teniendo una sola (`hero-food`), y una composición de seis imágenes
con una sola fotografía no demuestra nada.
