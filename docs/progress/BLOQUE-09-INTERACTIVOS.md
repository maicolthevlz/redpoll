# REDPOLL — BLOQUE 09: componentes interactivos

Estado: **completo**. Entregada la página de evidencia con carrusel de imágenes,
slider, carrusel de cards, tabs, accordion, timeline, before/after, modal,
lightbox y contadores funcionales, más cobertura de teclado y comparación
responsive en `renderer-demo`.

Fecha: 2026-08-06

Las secciones siguientes conservan el avance histórico del bloque; el estado
final y entregado es el de este encabezado.

## 1 — Referencias arregladas

Creados `docs/prompts/00-REDPOLL-BASE.md` y
`docs/prompts/04-CARDS-COLECCIONES.md` con los encargos tal como se recibieron.
El directorio no existía y las referencias llevaban tres bloques rotas.

## 2 — El carrusel deja de ser una fila

`carousel` ya no degrada a `horizontal`: es un carrusel real sobre
`CollectionNode`, sin reconstruir nada de cards ni colecciones.

**Se apoya en el desplazamiento nativo con `scroll-snap`, no en una librería.**
Eso da gratis el deslizamiento táctil, el momento del sistema, la rueda del ratón
y el desplazamiento por teclado, y se comporta como el usuario espera en cada
plataforma. Un carrusel con `transform` tiene que reimplementar las cuatro cosas
y acaba peor en todas. Encima se añade lo que el desplazamiento nativo no da:
flechas, puntos e índice.

Decisiones que conviene conocer:

- **El desplazamiento manda.** El índice se deduce de dónde está la pista, no al
  revés, así que dedo, rueda y flechas comparten una sola verdad y no hay dos
  estados que sincronizar.
- **Los puntos son botones de verdad**, con `role="tab"` y `aria-selected`: un
  carrusel que sólo responde al dedo deja fuera a quien navega con teclado.
- El estado se anuncia con `aria-live` y no se dibuja: quien ve el carrusel ya lo
  sabe por los puntos, quien no lo ve necesita oírlo.
- Con una sola página no se dibujan controles que no llevan a ninguna parte.
- En móvil manda una pieza por pantalla y las flechas desaparecen: ahí el gesto
  es el deslizamiento, que ya funciona.

## 3 — La colección llega al lienzo

Al conectarlo se vio que `collection` caía al caso por omisión de la proyección y
**se dibujaba como un texto de sólo lectura, con las tarjetas invisibles**. Ahora
se proyecta como contenedor, igual que `container`, `grid` y los interactivos, de
modo que el canvas dibuja sus piezas y deja editarlas.

## Verificación

- Modelo 105/105. Frontend **142/142** (5 nuevas del carrusel). Builds limpios.
- Las pruebas del carrusel falsean las tres medidas del DOM de las que depende
  —`clientWidth`, `scrollWidth` y `scrollTo`—, porque jsdom no desplaza. Cubren
  páginas, índice, flechas, puntos, estado accesible y el caso de una sola página.

## Lo que falta

1. **Controles mínimos de colección** en el editor: insertar colección, añadir,
   duplicar, eliminar, reordenar y cambiar entre grid, list, horizontal y
   carousel. Las operaciones y el camino de escritura existen desde el bloque 08;
   falta la interfaz.
2. **Los ocho componentes restantes**: Slider, Tabs, Accordion, Timeline,
   Before/After, Modal, Lightbox y Contadores. `tabs`, `accordion` y `modal`
   están declarados en `INTERACTIVE_NODE_TYPES` sin contrato propio ni renderer;
   `slider`, `timeline`, `beforeAfter`, `lightbox` y `counter` no existen todavía
   como tipos.

Nada está bloqueado: es trabajo pendiente. El carrusel deja el patrón montado
—comportamiento nativo, controles accesibles encima, pruebas con medidas
falseadas— y los demás pueden seguirlo.

## 4 — Controles mínimos de colección (bloque 09-B, punto 1)

Cuando una colección está seleccionada, el inspector permite cambiar el reparto
entre rejilla, lista, fila, carrusel y destacado, ajustar columnas —o piezas a la
vista, cuando es carrusel—, y sobre cada pieza: seleccionarla, subirla, bajarla,
duplicarla y eliminarla. Seleccionada una pieza, el inspector dice de qué serie
forma parte y ofrece las mismas acciones más «editar la colección entera».

**Toda acción pasa por las operaciones puras**; la interfaz no toca ningún array.
Eliminar la última pieza se rechaza en el modelo y el editor enseña el motivo en
el aviso de deshacer, en vez de fallar en silencio.

Añadir **duplica la última pieza** en vez de crear una en blanco: una serie es de
piezas equivalentes, y una tarjeta vacía entre tarjetas llenas obliga a
rellenarla antes de poder enseñar nada.

### Verificación de esta parte

146/146 frontend (4 nuevas). Las pruebas cubren añadir, duplicar, reordenar y
eliminar; el cambio entre los cuatro repartos con sus columnas; que todo
sobrevive a una recarga; y que una colección de una sola pieza no se puede vaciar.

## Cierre

El bloque queda cerrado sin avanzar a formularios ni a cards. La evidencia vive
en `apps/studio/src/app/features/renderer-demo/renderer-demo.html`, donde la
misma página se ve en móvil, tablet y escritorio.

Las interacciones de runtime —slide activo, modal abierto, tab activo y split de
before/after— se mantienen fuera de la persistencia del documento, así que una
recarga conserva el contenido pero no el estado efímero.
