# REDPOLL — BLOQUE 08 (cierre): filtros visuales y evidencia

Lo que quedaba del Prompt 04 —«Filtros visuales» y «Evidencia»—, que en su día
salió fuera: los filtros por instrucción expresa al pedir el 09, y los ejemplos
por tamaño.

Fecha: 2026-08-05

## Filtros

### Las categorías viven en la colección, no en la tarjeta

Una tarjeta referencia categorías **por identificador**; la lista la declara la
colección. La alternativa —que cada tarjeta escribiera su categoría como texto—
produce «Postres», «postres» y «Postre» en la misma carta sin que nada lo impida,
y renombrar obliga a repasar pieza por pieza. Con lista propia, **renombrar es un
sitio y borrar limpia detrás de sí**: al quitar un grupo se quita también de las
piezas que lo llevaban, así que no quedan referencias muertas.

Son varias por pieza y no una: un artículo puede ser «Guías» y «Novedades» a la
vez, y obligar a elegir obligaría a duplicarlo.

### Chips y pestañas son el mismo filtro con dos aspectos

Se distinguen porque en una carta las secciones piden pestañas y en un catálogo
las etiquetas piden chips. **La semántica no cambia**: son botones con
`aria-pressed`, no un `tablist`. Una pestaña promete cambiar de panel; aquí hay
una sola lista que se recorta, y prometer lo otro a un lector de pantalla es
mentirle.

### El filtrado es del modelo

`collection-filtering.ts` decide qué se ve. Vive ahí y no en el componente
porque lo que el visitante ve al pulsar «Postres» tiene que ser lo mismo en el
lienzo, en la vista previa y en el sitio publicado, y son tres sitios dibujando.
Ahí además se comprueba sin navegador.

La búsqueda **normaliza acentos y mayúsculas** —quien escribe en un buscador
recuerda, no transcribe— y casa palabra a palabra: «pizza trufa» encuentra «Pizza
de trufa negra». Mira el texto que la pieza enseña, no el nombre del nodo: buscar
«Plato» no devuelve la carta entera.

### Decisiones que se notan al usarlo

- **Los recuentos llevan la búsqueda aplicada.** Un chip que marca 0 avisa antes
  de pulsarlo; contando sin ella, el usuario pulsa y se encuentra el vacío.
- **Un grupo vacío se apaga, no desaparece.** Que el sitio pierda y recupere
  botones al escribir desorienta más de lo que ayuda.
- **El vacío se explica y ofrece salida.** Un hueco mudo parece la página rota.
- **Una barra declarada sin nada que ofrecer no se dibuja.**
- **Lo que se filtra no se guarda.** Es de quien mira, no del documento. Al
  recargar, la serie vuelve entera.

### Inspector

«Grupos para filtrar», y dentro: aspecto, buscador, nombre del grupo que lo
enseña todo, y la lista de grupos con renombrar, subir, bajar y borrar. En la
pieza, casillas para marcarla. **Ni una palabra de jerga**: el identificador lo
pone el editor y el usuario nunca lo ve.

## Evidencia: las siete composiciones

`collection-examples.ts` con servicios, carta, equipo, productos, artículos,
planes y testimonios. **Materializan los mismos nodos** que saldrían de insertar
el preset y escribir encima, así que se seleccionan, mueven, duplican y filtran
como cualquier otra serie.

El texto es de cada oficio a propósito: «Servicio 1 / Lorem ipsum» no enseña si
la tarjeta aguanta un nombre largo, un precio con decimales o una fecha, que es
justo lo que rompe una composición.

Cinco llevan grupos; **los planes no**, porque tres precios comparables no se
recortan: esconder uno rompe la comparación.

### Una pestaña «Series» en el panel

Es **la única vía que existe hoy para crear una colección desde el editor**: el
catálogo anterior sólo sabe de bloques sueltos y una serie es un árbol. Sin esto,
las composiciones habrían sido código inalcanzable, que es la crítica que hice
del `SliderNode` en el 09-D.

### Dónde se ven

`/series-demo`. El lienzo del editor dibuja por la proyección heredada, así que
la barra de filtros no sale ahí —la misma razón por la que una colección se ve
como un contenedor—. Se dibuja donde corre el renderer nuevo.

## Dos defectos que destapó la evidencia

- **Cuarenta y un `<h1>` en una página.** Las catorce anatomías de preset
  declaran nivel 1, así que cada tarjeta emitía un `<h1>` y el índice del
  documento dejaba de significar nada. Ahora una tarjeta abre en `h3`: es
  contenido autónomo dentro de la sección y su título va por debajo del de ella.
  Quedó en **1 `<h1>` y 44 `<h3>`**.
- **La fila de carta ponía el precio debajo del nombre.** Una carta se lee por la
  derecha; apilado obliga a bajar la vista una vez por plato para comparar, que
  es justo lo que uno hace en una carta.

## Un aviso que se añadió y se quitó

Se probó un aviso de edición —«el filtro esconde N piezas»— y se retiró: rompía
un invariante que este renderer sostiene a propósito y con prueba, **editor y
vista previa producen el mismo contenido**, y además era inalcanzable, porque el
lienzo no usa este renderer. Queda una prueba que comprueba que los dos modos
filtran igual.

## Verificación

- Modelo **145/145** (20 nuevas). Frontend **209/209** (27 nuevas). Builds
  limpios en el momento de medirlo.
- Recorrido de navegador `npm run test:collections`: **11 pasos, 24
  comprobaciones, 9 capturas** en móvil, tablet y escritorio. Cubre insertar las
  siete desde el panel, el inspector sin jerga, persistencia tras recargar,
  filtrar, buscar sin acentos, una pieza en dos grupos, el vacío con salida, que
  el filtro no se guarda, 44 px de zona táctil y ausencia de desbordamiento
  horizontal en los tres anchos.

## Estado del árbol al cerrar

Durante este bloque **otro proceso empezó a editar el repositorio en paralelo**,
en contra de las reglas permanentes: completó el lightbox de 09-D en
`node-image-carousel.ts`, añadió contratos de `timeline` y `form` al modelo y
empezó `theme-presets.ts`. Dejó dos ficheros sin compilar, uno de ellos corregido
aquí —`validate.ts` usaba `isInteractiveNode` sin importarlo— y otro no:
`index.ts` declara `containerWidth?: ContainerWidth` sin el tipo en ámbito, y es
trabajo suyo en curso.

Las cifras de verificación de arriba son de antes de eso. **No se han vuelto a
medir con el árbol en este estado porque no compila**, y no por lo entregado
aquí.
