# REDPOLL — BLOQUE 07-B: imagen avanzada

Estado: **parcial**. Entregadas las secciones 1 (MediaImage), 2 (inspector) y 3
(selector táctil de punto focal), más la conexión del renderer V3. Falta la
evidencia visual con capturas y parte de las 20 pruebas de interfaz.

Fecha: 2026-08-05

## Consultas CodeGraph

`ImageNode` en `nodes.ts:228`; consumidores `MediaImage`
(`shared/media-image`) y `NodeRenderer` (`shared/document-renderer`). El grafo
mostró que el renderer fijaba `fit="cover"` y `aspectRatio="free"` a mano, así
que ni el encuadre ni la proporción elegidos llegaban a dibujarse.

## Lo entregado

### MediaImage ya no reduce el contrato

Entradas nuevas: `fit` con `fill` real, `focalX`/`focalY` **continuos** de 0 a
100, `ratio` con las ocho proporciones más `custom`, `customRatio`, `maxWidth`,
`height`, `opacity`, `caption`, `decorative` y `editable`.

- El foco se aplica con `object-position` a partir de las coordenadas, sin pasar
  por las nueve posiciones. Un encuadre reducido a tercios pierde justo lo que el
  usuario ajustó con el dedo.
- `fill` se dibuja como `fill`.
- `original` y `free` no fijan proporción: manda la de la imagen.
- Con `caption` emite `figure` y `figcaption`.
- `decorative` emite `alt=""` y `role="presentation"`.
- Con `editable` en falso —vista previa— el hueco no enseña mensajes ni botón de
  reemplazo: un aviso técnico no le dice nada al visitante.

La entrada `aspectRatio` del vocabulario anterior se conserva porque el lienzo
del editor todavía la usa; `ratio` gana cuando viene. Se retira el día que el
lienzo hable en nodos.

### Renderer V3

Pasa el contrato entero a `MediaImage` y envuelve la imagen en un ancla cuando
el nodo tiene enlace, con `rel` y `target` seguros.

## Verificación

94/94 modelo, 126/126 frontend, builds limpios, CodeGraph actualizado.

## Lo que falta

1. **Inspector**: no expone todavía pie de foto, decorativa, `fill`, las
   proporciones nuevas, ancho máximo, alto, opacidad ni enlace.
2. **Selector táctil de punto focal**: no existe. El contrato y el dibujado ya lo
   admiten; falta la miniatura con arrastre.
3. **Pruebas de interfaz** (las 20 del encargo) y **evidencia visual** con
   assets locales y capturas en tres anchos.

Nada de esto está bloqueado: es trabajo pendiente, no un impedimento.

## Segunda entrega (misma fecha)

### Camino de escritura propio

`updateImageNode()` en `node-ops` escribe las propiedades nuevas directamente
sobre el nodo, con `ImageNodePatch` tipado. **No pasa por el puente del canvas
anterior**: pie de foto, decorativa, opacidad, alto controlado y foco continuo no
existen en su vocabulario, y ampliarlo para acomodarlas alargaría la vida de un
puente que está para retirarse.

Los números se acotan en la operación, no en la interfaz: un documento escrito a
mano o llegado de otra versión queda igual de acotado que uno editado. Marcar
decorativa vacía la descripción, para que un `alt` que nadie lee no reaparezca
al desmarcarla diciendo algo que quizá ya no es cierto.

### Inspector

Ajuste con los tres modos y **aviso visible cuando se elige Rellenar**;
proporción con las ocho del catálogo nombradas en lenguaje llano —«Panorámica
16:9», «Cine 21:9»—; pie de foto; interruptor de imagen decorativa. Ningún
control enseña un nombre de propiedad CSS.

### Punto focal continuo

Selector sobre una miniatura de la propia imagen: se toca o se arrastra y el
punto va donde el dedo. Se escucha `pointerdown/move/up` —el mismo gesto con
dedo, ratón o lápiz, en vez de dos implementaciones que divergen— con captura de
puntero para que el arrastre siga aunque el dedo salga de la miniatura, y
`touch-action:none`, sin el cual el navegador se queda el gesto como
desplazamiento. Con teclado, las flechas mueven de cinco en cinco. El valor se
lee en texto bajo el selector, que es también lo que anuncia el lector de
pantalla.

### Verificación de esta entrega

98/98 modelo (4 nuevas), 130/130 frontend (4 nuevas), builds limpios.

Las pruebas nuevas cubren el camino completo —inspector → nodo → guardado →
recarga—, el acotado de valores imposibles, que decorativa deja `alt=""` y que
deshacer devuelve la imagen a su estado anterior.

### Lo que sigue faltando

- Evidencia visual: la página de prueba con varios assets locales y las capturas
  a 390, 768 y 1440, más inspector y selector focal abiertos.
- Controles de ancho, ancho máximo, alto, opacidad y enlace: el camino de
  escritura ya los admite y están probados en el modelo; falta exponerlos.
