# REDPOLL — BLOQUE 09-D: carruseles, slider y lightbox

> **Cerrado en falso el 2026-08-05 por decisión de producto**, con las
> limitaciones de abajo asumidas y documentadas. Lo entregado está terminado y
> probado; lo que falta está listado con nombre y sitio en
> [«Cierre temporal»](#cierre-temporal-2026-08-05), al final. El trabajo sigue
> en la rama sin nada a medio aplicar: no queda código muerto ni contrato sin
> uso salvo `SliderNode`, que es lo único que espera renderer.

Estado: **parcial**. Entregadas las secciones 1 y 2 del encargo —contratos
tipados y operaciones puras— con sus pruebas. Renderer, swipe por Pointer Events,
autoplay, lightbox, controles del editor y evidencia **no están**.

Fecha: 2026-08-05

## Consultas CodeGraph

`TabsNode` y `AccordionNode` en `nodes.ts:421` y `:429`; `TabsPatch` en
`node-ops.ts:620`; el estado de ejecución de tabs y acordeón vive en
`NodeRenderer`, no en el documento. El carrusel de tarjetas existente es
`CollectionNode` con reparto `carousel`, dibujado por `NodeCarousel` sobre
desplazamiento nativo.

## Contratos

Tres contratos nuevos, ninguno genérico:

- **`SlideBehaviour`**, compartido por todo lo que desliza: flechas,
  indicadores, loop, autoplay, intervalo, piezas a la vista por ancho, gap,
  transición y diapositiva inicial. Vive en un solo sitio porque las tres
  variantes comparten exactamente estas decisiones; por triplicado acabarían
  separándose. Lo que cambia entre ellas es **qué** desliza, no **cómo**.
- **`ImageCarouselNode`** con `images: CarouselImage[]`. Cada imagen tiene id
  estable, `assetId`, alt, pie, enlace, punto focal, `fit`, `ratio` y `hidden`.
  **No reutiliza `ImageNode`**: no es un nodo del árbol que se pueda arrastrar a
  otra parte, es una pieza de la serie.
- **`SliderNode`** con hijos `SlideNode`, y una diapositiva **acepta nodos hijos
  reales** —badge, heading, párrafo, imagen, botón, stack, card—. Un hero
  deslizante no es una imagen con texto encima; guardarlo como HTML lo haría no
  editable.

El **carrusel de tarjetas no estrena tipo**: es `CollectionNode` con reparto
`carousel`, que ya existe y ya desliza. Inventar un tipo paralelo habría
duplicado el concepto de serie.

**El estado de ejecución no tiene dónde guardarse.** No hay campo para la
diapositiva activa, el lightbox abierto ni la dirección del gesto, y una prueba
lo comprueba. Lo único que persiste es con qué diapositiva abre.

## Operaciones

`addCarouselImage`, `duplicateCarouselImage`, `removeCarouselImage`,
`moveCarouselImage`, `updateCarouselImage`, `addSlide`, `removeSlide` y
`updateSlideBehaviour`. Todas puras, con el error como valor.

Reglas:

- Ni el carrusel ni el slider **se quedan sin diapositivas**.
- Al quitar la diapositiva inicial se **reencaja a una válida** en vez de dejar
  una referencia a algo que ya no está.
- Identificadores únicos: duplicar estrena el suyo y rechaza repetidos.
- Índices imposibles se rechazan.
- El punto focal se acota a 0–100 igual que en cualquier otra imagen.
- El intervalo se acota entre 2 y 30 segundos: por debajo nadie llega a leer una
  diapositiva y por encima el carrusel parece roto.

## Verificación

- Modelo **125/125** (12 nuevas). Frontend 161/161 sin regresiones. Builds
  limpios. CodeGraph actualizado.
- Las pruebas cubren los once puntos del grupo «Modelo y operaciones» del
  encargo, más el acotado de la configuración y la ausencia de estado de
  ejecución en el documento.

## Lo que falta

Todo lo que va del renderer hacia arriba:

3. **Renderer** de carrusel de imágenes y de slider —el de tarjetas ya existe—.
4. **Swipe por Pointer Events** con umbral, cancelación y límites sin loop. El
   carrusel actual usa desplazamiento nativo, que ya da swipe pero no expone el
   gesto ni sus límites.
5. **Autoplay** con sus siete pausas y limpieza de temporizadores.
6. **Lightbox** completo, con foco, Escape y bloqueo de scroll.
7. **Controles del editor** y evidencia visual.

Los grupos de pruebas 12 a 39 dependen de esas piezas y tampoco están.

Nada de esto está bloqueado técnicamente: el contrato y las operaciones que
necesitan ya existen y están probados. Es trabajo pendiente por tamaño, no por
impedimento.

---

## Segunda entrega: comportamiento compartido

Estado: entregada la **base de comportamiento** que el encargo pide compartir
entre los tres carruseles. Renderer de imágenes, renderer de slider, lightbox,
controles del editor y evidencia siguen sin estar.

### `SlideBehaviourDirective`

Una directiva con el comportamiento que las tres variantes comparten —arrastre,
reproducción y sus pausas—, para que arreglar el gesto una vez valga para las
tres. Lo específico de cada variante queda fuera, como pedía el encargo.

Los listeners los declara la propia directiva sobre su elemento. Cablearlos en
cada carrusel era la alternativa, y garantizaba que uno de los tres acabara
olvidando alguno; de hecho el primer intento los cableó a mano y dos pruebas
fallaron porque no llegaban.

### Swipe con Pointer Events, y por qué el dedo no pasa por ahí

**La pista sigue siendo desplazamiento nativo con `scroll-snap`, y el arrastre
por puntero atiende sólo ratón y lápiz.** Con el dedo, el navegador ya da el
gesto, su inercia y el anclaje; interceptarlo pondría dos implementaciones del
mismo gesto compitiendo, y la escrita a mano pierde el momento del sistema.

Lo que Pointer Events aporta es lo que el navegador **no** da: arrastrar con
ratón o lápiz. Hay un solo juego de listeners de puntero y ninguno de `mouse*` ni
`touch*` por separado, como pedía el encargo.

El gesto exige 48 px y ser más horizontal que vertical —por un factor de 1.3—
antes de contar: un movimiento corto es un clic, y uno más vertical es alguien
desplazando la página. Un `pointercancel` no mueve nada.

### Autoplay

Un solo temporizador, rehecho entero cuando cambia cualquier condición: no hay
forma de acumular dos. Se pausa al pasar por encima, al recibir foco, al arrastrar
y **cuando la pestaña deja de estar visible**. No se reproduce mientras se edita
—perseguir una diapositiva que se mueve sola impide editarla— ni con
`prefers-reduced-motion`, porque quien pide menos movimiento no quiere que la
página se mueva sin que él la mueva. Al destruirse no queda temporizador ni
listener vivos, y hay una prueba que lo comprueba con `vi.getTimerCount()`.

### Verificación

- Modelo 125/125. Frontend **172/172** (11 nuevas). Builds limpios.
- Las pruebas cubren swipe a ambos lados, umbral insuficiente, gesto vertical,
  cancelación, que el dedo no pasa por el arrastre, intervalo, pausa por
  interacción, pausa por pestaña oculta, movimiento reducido, no reproducir en
  edición y limpieza de temporizadores.

### Lo que sigue faltando

Renderer de `ImageCarouselNode`, renderer de `SliderNode`, lightbox completo,
controles del editor y evidencia visual. Los grupos de pruebas de lightbox y
persistencia dependen de esas piezas.

El carrusel de `CollectionNode` ya usa la base nueva, así que las tres variantes
compartirán comportamiento en cuanto existan sus renderers.

---

## Tercera entrega: renderer de `ImageCarouselNode`

El contrato ya tenía dónde guardarse y nada que lo dibujara. Ahora se dibuja, y
reutiliza `SlideBehaviourDirective` sin tocarla: arrastre, reproducción y pausas
son los mismos que el carrusel de tarjetas.

Qué aporta lo suyo: fotografías reales desde el sistema de assets, con el
encuadre del documento —`fit`, `ratio` y punto focal—, pie de foto en
`figcaption` dentro de su `figure`, enlace opcional que envuelve la imagen y no
el pie, flechas e indicadores apagables, y anuncio de posición con `aria-live`.

Tres decisiones que conviene conocer:

- **Ocultar no es borrar.** Una imagen con `hidden` se conserva en el documento
  y no se dibuja.
- **En edición, un enlace no navega.** Un clic ahí es para seleccionar, no para
  irse del sitio; se cancela el evento en vez de quitar el `href`, que se sigue
  viendo y copiando.
- **Ampliar es un botón, no la imagen.** Abrir el lightbox al tocar la fotografía
  chocaría con seleccionarla en edición, así que hay un control propio, y en
  edición no se dibuja: no se abre por accidente. El componente **pide** ampliar
  una imagen concreta y quien resuelva el lightbox lo hará fuera.

### Verificación

- Modelo 125/125. Frontend **182/182** (10 nuevas). Builds limpios.
- Las pruebas cubren imágenes reales, pie, imagen oculta, controles apagables,
  límites sin loop, loop, anuncio de posición e indicadores como botones, enlace
  en preview y en edición, y que el botón de ampliar no aparezca editando.

### Lo que sigue faltando para cerrar 09-D

- **Renderer de `SliderNode`**.
- **Lightbox**: el carrusel ya pide ampliar; falta quien lo atienda, con foco,
  Escape, bloqueo de scroll y devolución del foco.
- **Controles no-code** del carrusel en el inspector.
- **Evidencia visual** y las pruebas de persistencia de estas piezas.

---

## Cierre temporal (2026-08-05)

El bloque se cierra sin completar. La decisión es de producto y la razón no es
técnica: nada de lo que falta está bloqueado —el contrato, las operaciones y el
comportamiento compartido que necesitan ya existen y están probados—. Se cierra
para no seguir troceándolo.

### Qué queda funcionando

- **Contratos y operaciones** de las tres variantes, con sus 12 pruebas de
  modelo. El estado de ejecución no se guarda en el documento, y hay prueba.
- **`SlideBehaviourDirective`**: arrastre con ratón y lápiz, swipe táctil nativo,
  autoplay con sus siete pausas y limpieza de temporizadores. 11 pruebas.
- **Carrusel de tarjetas** (`CollectionNode` con reparto `carousel`): completo y
  usado por el editor.
- **Carrusel de imágenes** (`ImageCarouselNode`): renderer completo con encuadre,
  pie, enlace, flechas, indicadores y anuncio de posición. 10 pruebas.

Total del bloque: 125/125 modelo, 182/182 frontend, 3/3 backend.

### Qué falta, y dónde iría

| Falta | Dónde | Estado del apoyo |
| --- | --- | --- |
| Renderer de `SliderNode` | `shared/document-renderer/node-slider.ts` (no existe) | Contrato, `SlideNode` y ops listos; `NodeRenderer` ya sabe dibujar hijos |
| Lightbox | componente nuevo + oyente del `expand` del carrusel | `NodeImageCarousel` ya **emite** qué imagen ampliar |
| Controles no-code del carrusel | inspector | Todas las ops que necesita existen |
| Pruebas de persistencia y evidencia visual | — | Dependen de las tres anteriores |

### Consecuencia para el usuario, sin adornos

Un `SliderNode` **puesto en una página no se dibuja**: cae al caso por defecto
del renderer, que en el editor avisa —«Elemento no reconocido: slider»— y en el
sitio publicado no pinta nada. Degrada bien, pero degrada. Como ninguna interfaz
lo crea (`grep` de `'slider'` en `apps/studio/src/app` no devuelve nada fuera de
pruebas), hoy no se puede llegar a ese estado desde el editor; pasa a ser un
problema el día que exista el control de insertar. Anotado en KNOWN-ISSUES.

El botón de ampliar del carrusel de imágenes **sólo aparece si el documento pide
`lightbox: true`**, y ninguna interfaz lo activa todavía. Con `lightbox` activo a
mano, el botón se dibuja y su petición no la atiende nadie: no pasa nada visible.
Es el único cabo suelto de cara al visitante, y es inalcanzable desde el editor.

### Al retomar

El orden barato es: renderer de `SliderNode` (reutiliza entero el patrón de
`NodeImageCarousel`), luego lightbox —que cierra el cabo suelto—, luego los
controles del inspector, que es lo que abre las dos piezas al usuario y lo que
convierte todo esto en función de producto en vez de motor.
