# REDPOLL — BLOQUE 04 / V4A: secciones posteriores sin dependencia de medios

Estado: implementado y verificado
Fecha: 2026-08-04
Plantilla: Fuego y Sal (`maximal`)

## Alcance y por qué está partido

V4 pide la plantilla completa. Su lista incluye dos cosas que dependen de
fotografías que el ContentPack no tiene —el pack declara un único slot,
`hero-food`— y por el principio 3 de la ruta no se rellenan con marcadores
genéricos. Así que este bloque entrega todo lo que no depende de medios y deja
declarado lo que sí.

| De la lista de V4 | Estado |
|---|---|
| Beneficios con iconografía | hecho |
| Sección oscura contrastante | hecho (`story-dark`) |
| Footer completo | hecho |
| Responsive explícito en 390 / 768 / 1440 | hecho |
| Todas las secciones editables | hecho |
| Menú con imágenes | pendiente: fotografías de plato |
| Galería real | pendiente: fotografías |
| Testimonios con avatares fotográficos | pendiente: retratos |

## A — `story-dark`: la pausa oscura

`about` era la única sección de Fuego y Sal sin variante: se dibujaba con el
aspecto de reserva. Ahora es una variante tipada con contrato propio
(`required: title, body`; `optional: eyebrow, item, actions`), donde las piezas
repetidas son cifras y no tarjetas de contenido, por eso `item` es opcional.

La inversión de color se deriva de la paleta del sitio, no se fija: la sección
calcula el par oscuro leyendo el `--site-*` que hereda y son sus hijos quienes
reciben el par invertido. Sirve para cualquier plantilla que adopte la variante.

**Se derivó en dos niveles por obligación, no por gusto.** Declarar `--site-bg`
a partir de `--site-text` y `--site-text` a partir de `--site-bg` en el mismo
elemento es un ciclo de propiedades personalizadas: CSS anula las dos y la
sección se queda sin fondo ni color. Medido en navegador antes de corregirlo.

## B — Iconografía de beneficios

Papel nuevo `icon`, con bloque propio (`ROLE_BLOCK_TYPE.icon = 'icon'`) y
opcional en las dos variantes de beneficios. El icono precede a su pieza en el
orden de la sección y la composición los empareja por posición: cada uno va
anclado a su fila y el reparto automático de la rejilla los coloca de izquierda
a derecha. No hace falta numerar nada ni anidar el icono dentro de la tarjeta.

Verificado en navegador: los tres pares comparten borde izquierdo y el icono
queda 10 px por encima de su tarjeta.

## C — Footer completo

`footer-editorial` pasa de marca + nota + enlaces a tres columnas: identidad,
enlaces y datos prácticos (`detail`), más una acción de cierre. El horario y la
dirección viven aquí además de en Contacto porque es donde se buscan al final de
la página.

## D — Dos fallos previos que impedían ver bien lo anterior

Ninguno lo introdujo este bloque; los dos aparecieron al medir.

1. **La capa anterior a las variantes seguía ganando dentro del editor.**
   `editor-page.scss` conserva reglas de composición por tipo de sección
   (`[data-section=about] .section-blocks { grid-template-columns:1fr 1fr }`) y,
   con la encapsulación de Angular sumando especificidad, vencían a la
   composición compartida por variante. Se acotan con `:not([data-variant])`,
   la misma convención que ya usaba `_site-base.scss` —17 selectores—, de modo
   que sigan sirviendo a las secciones sin variante y no pisen a las que sí la
   tienen.

2. **`repeat(N,minmax(0,1fr))` repartía mal.** Medido en Chrome 150: las doce
   pistas se dimensionaban a ancho/12 sin descontar los huecos y las cuatro
   primeras acababan en 0 px. La primera tarjeta de Beneficios medía 58 px y las
   otras dos 276. Con `1fr` las doce miden lo mismo y las tres tarjetas 204 px.
   El mínimo automático que `minmax(0,…)` venía a neutralizar ya lo cubre el
   `min-width:0` declarado sobre `.rendered-block` en estas secciones.

## Verificación

- Modelo: 78/78 (4 nuevas). Frontend: 105/105 (4 nuevas). Backend: 3/3, build
  con 0 avisos. Build de producción del frontend limpio, sin avisos de
  presupuesto.
- Navegador (Chrome 150, build de producción, caché desactivada):

| Medida | Resultado |
|---|---|
| Secciones compuestas | 9 de 9; ninguna con aspecto de reserva |
| Beneficios: pares icono/pieza | 3, emparejados, 204 px cada uno, separación 10 px |
| Relato: contraste título sobre fondo | 6.21:1 |
| Relato: cifras | 3 en una fila, mismo ancho |
| Footer | 3 columnas (383 / 666 / 836 px) |
| Móvil 390 px | relato en una sola columna |
| Editabilidad | icono y cifra se seleccionan y abren su barra contextual |

- Capturas en `apps/studio/test-results/`: `v4-{mobile,tablet,desktop}-{relato,beneficios,footer}.png`.

## Diferencias pendientes

- **Menú con imágenes, galería y avatares fotográficos**: requieren fotografías
  en `apps/studio/content-packs/fuego-y-sal/`. Con los masters puestos, el
  camino ya existe: `npm run build:content-packs` genera las derivadas WebP y
  `packImage(pack, slot, role, style)` las coloca.
- Los heroes (`hero-restaurant`, `hero-split-image`) y `cta-split` conservan
  `repeat(12,minmax(0,1fr))`. Se dejaron intactos por estar aprobados
  visualmente; conviene medirlos con el mismo criterio antes de tocarlos.
- La capa acotada con `:not([data-variant])` sigue existiendo. Se retira cuando
  ninguna plantilla dependa de la composición por tipo de sección.
