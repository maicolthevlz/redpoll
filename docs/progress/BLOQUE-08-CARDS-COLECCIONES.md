# REDPOLL — BLOQUE 08: cards y colecciones repetibles

Estado: **parcial**. Entregados el contrato, las operaciones, los catorce tipos
de tarjeta, el renderer y la composición de los cinco repartos. Falta la interfaz
del editor y los ejemplos de evidencia.

Fecha: 2026-08-05

## Nota sobre el encargo

`docs/prompts/00-REDPOLL-BASE.md` y `docs/prompts/04-CARDS-COLECCIONES.md` **no
existen en el repositorio**; el directorio `docs/prompts/` no está. Se ha
trabajado con el encargo de cards que el Product Owner pegó en la conversación y
con las reglas permanentes. Si el archivo del repo dice otra cosa, esto habrá que
revisarlo.

## Verificación previa (CodeGraph)

Recogida en [BLOQUE-08-CARDS-ESTADO-PREVIO](BLOQUE-08-CARDS-ESTADO-PREVIO.md).
En resumen: `CardNode` ya existía y ya aceptaba hijos, el motor de layouts ya
tenía rejilla y columnas, y **no existía ningún nodo de colección**: la
repetición era literal —tres tarjetas eran tres nodos sin relación entre sí—.

## A — La decisión de fondo

`CollectionNode` declara **el reparto y el estilo del conjunto**; `CardNode`
declara lo suyo —orientación, realce al pasar por encima, preset del que nació— y
puede sobrescribir. Es lo coherente con cómo ya funcionan variante y contrato de
sección, y es lo que hace posible a la vez el estilo global y el override
individual que pide el encargo.

Los cinco repartos son cerrados: `list`, `grid`, `horizontal`, `featured` y
`carousel`. El usuario elige entre disposiciones que sabemos dibujar en los tres
anchos; no escribe una rejilla a mano.

**`carousel` está declarado y no se dibuja.** Cae a `horizontal`, que es lo más
parecido que sí existe. Fingir un carrusel que no desliza sería peor que enseñar
la fila que de verdad hay, y el encargo lo pedía «cuando exista».

## B — Reglas de anidamiento

- Una **colección sólo contiene tarjetas**. Mezclar un párrafo suelto entre las
  piezas rompe la serie, y el modelo lo rechaza.
- Una **tarjeta anida**: admite contenido, pilas, otra tarjeta y una colección
  corta. Es lo que pedía «cards anidables».
- Una colección cabe en sección, contenedor, columna y dentro de una tarjeta.

## C — Operaciones

`insertCollectionItem`, `removeCollectionItem`, `duplicateCollectionItem`,
`moveCollectionItem` y `updateCollection`, todas puras y con el error como valor.

Dos reglas que las distinguen de las genéricas del árbol:

1. **Una colección no se queda vacía por accidente.** Quitar la última pieza deja
   un hueco que el usuario no sabe interpretar: se rechaza y se dice por qué.
2. **Destacar más piezas de las que hay** dejaría el resto vacío: `featuredCount`
   se acota a la serie.

Duplicar coloca la copia detrás con identificadores nuevos; el original conserva
el suyo, que es lo que pide «ítems con IDs estables».

## D — Catorce tipos de tarjeta

Servicio, producto, plato de carta, miembro del equipo, testimonio, artículo,
proyecto, plan de precios, estadística, evento, propiedad, curso, integración y
característica. Cada uno **materializa nodos reales** con su anatomía —qué piezas
lleva y en qué orden— y su copy propio; ningún texto largo se repite entre tipos,
y hay una prueba que lo vigila.

Dos son horizontales por naturaleza —plato de carta y evento—, porque ahí el
precio o la fecha piden ir al lado y no debajo.

## E — Renderer y composición

`collection` con reparto `list` emite una **lista real** (`ul`/`li`): es una
serie, y marcarla como tal es lo que la hace navegable para quien no la ve. Los
demás repartos emiten un contenedor con `data-layout`.

En los tres anchos: en móvil toda colección cae a una columna **salvo la
horizontal**, que sigue siendo una fila porque para eso se eligió; en tablet la
rejilla va a dos. El realce al pasar por encima se desactiva con
`prefers-reduced-motion`.

## Verificación

- Modelo **105/105** (7 nuevas). Frontend **137/137** (7 nuevas). Backend 3/3.
  Builds limpios. CodeGraph actualizado.
- Las pruebas cubren las reglas de anidamiento, que duplicar estrena
  identificadores, que la colección no se vacía, que el reparto se acota, y que
  una colección insertada en un sitio real deja el documento válido y **sobrevive
  a una recarga**.

## Lo que falta

1. **Interfaz del editor**: insertar una colección desde la biblioteca, elegir
   tipo de tarjeta, cambiar el reparto, y añadir, duplicar, reordenar o eliminar
   piezas desde el lienzo. Las operaciones y el camino de escritura ya están;
   falta exponerlos.
2. **Filtros visuales** —categorías, tabs, chips, búsqueda local—: no empezados.
   El encargo los pedía «cuando sea útil», y sin interfaz de colección todavía no
   lo es.
3. **Ejemplos de evidencia** —servicios, menú, equipo, productos, artículos,
   pricing, testimonios— con capturas en los tres anchos.

Nada está bloqueado: es trabajo pendiente. Los ejemplos que llevan fotografía
—producto, equipo, artículo, proyecto, inmueble, curso— seguirán enseñando el
hueco de imagen mientras el ContentPack tenga una sola foto.
