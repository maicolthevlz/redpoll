# REDPOLL — Flujos de usuario del MVP

## Convenciones

- **Biblioteca:** panel desde el que se añaden secciones y bloques permitidos.
- **Lienzo:** representación editable de la página activa.
- **Panel de propiedades:** controles del elemento seleccionado.
- **Preview:** representación del sitio sin controles de edición.
- Los nombres exactos de botones pueden cambiar durante diseño, pero cada acción y resultado descrito es obligatorio.

## Flujo 1: crear un sitio

### Punto de entrada

Vista de sitios, ya sea con una lista existente o con el estado vacío “Aún no tienes sitios”.

### Pasos

1. El usuario selecciona “Crear sitio”.
2. Elige “Sitio en blanco”. Las plantillas adicionales no son obligatorias para el MVP.
3. Introduce un nombre no vacío.
4. Confirma la creación.
5. REDPOLL crea el sitio con una página inicial llamada “Inicio” y abre el editor.

### Resultado esperado

Existe un sitio identificable y editable, con una página inicial seleccionada y una indicación para añadir la primera sección.

### Errores y estados vacíos

- Si el nombre está vacío o solo contiene espacios, no se crea el sitio y se indica cómo corregirlo.
- Si la creación falla, se conserva el nombre escrito y se ofrece reintentar.
- Si no hay sitios, el estado vacío contiene una acción primaria para crear uno.

## Flujo 2: crear y administrar páginas

### Punto de entrada

Editor de un sitio, en el panel de páginas.

### Pasos para crear una página

1. El usuario selecciona “Añadir página”.
2. Introduce un nombre no vacío.
3. Confirma.
4. REDPOLL crea un identificador de navegación único y añade la página al final.
5. La nueva página pasa a ser la página activa y muestra un estado vacío para añadir una sección.

### Pasos para administrar páginas

1. El usuario abre las acciones de una página.
2. Puede renombrarla, marcarla como inicial, moverla dentro del orden o eliminarla.
3. REDPOLL actualiza el panel de páginas y la navegación mínima del sitio.

### Resultado esperado

El usuario puede mantener varias páginas, cambiar la activa y controlar su nombre, orden y condición de página inicial sin perder contenido.

### Errores y estados vacíos

- Un nombre vacío no se acepta.
- Si el identificador de navegación propuesto ya existe, REDPOLL genera o solicita uno único sin sobrescribir otra página.
- La única página del sitio no se puede eliminar.
- Al eliminar una página con contenido se solicita confirmación y se explica el efecto sobre botones que la tengan como destino.
- Si se elimina la página inicial, primero debe elegirse otra o REDPOLL debe pedir una selección explícita.
- Un fallo de guardado no revierte silenciosamente los cambios en pantalla.

## Flujo 3: añadir una sección

### Punto de entrada

Lienzo de una página activa, desde su estado vacío o desde un control de inserción entre secciones.

### Pasos

1. El usuario selecciona “Añadir sección”.
2. Elige una sección vacía de la biblioteca inicial.
3. REDPOLL inserta la sección en la posición elegida.
4. La sección queda seleccionada y el panel muestra sus propiedades permitidas.
5. El usuario puede elegir ancho, espaciado y fondo entre opciones curadas.

### Resultado esperado

La página contiene una nueva sección lista para recibir bloques y visible en el lienzo.

### Errores y estados vacíos

- Si no hay página activa, la acción no se ejecuta y REDPOLL indica que debe seleccionar o crear una página.
- Una página sin secciones muestra una llamada a la acción clara.
- Si la inserción falla, no debe aparecer una sección parcial o duplicada.

## Flujo 4: añadir y editar bloques

### Punto de entrada

Una sección o columna activa que admite contenido.

### Pasos

1. El usuario selecciona “Añadir bloque”.
2. Elige Encabezado, Texto, Imagen, Botón o Columnas.
3. REDPOLL inserta el bloque en la posición elegida y lo selecciona.
4. El usuario modifica el contenido y las propiedades disponibles.
5. El lienzo refleja el cambio.
6. Para un botón, el usuario elige página interna o URL válida.
7. Para una imagen informativa, proporciona el recurso y texto alternativo.

### Resultado esperado

El bloque aparece con el contenido actualizado y mantiene un tipo y propiedades válidos.

### Errores y estados vacíos

- Una sección vacía indica cómo añadir el primer bloque.
- Un archivo de imagen incompatible o que exceda el límite aprobado se rechaza con una explicación y no sustituye la imagen anterior.
- Una URL inválida impide confirmar el destino y muestra el formato esperado.
- Si una página interna de destino deja de existir, el botón se marca como pendiente de corrección antes de exportar.
- Columnas no puede insertarse en una posición que produzca anidación no soportada.

## Flujo 5: reorganizar contenido

### Punto de entrada

Página con dos o más secciones, o contenedor con dos o más bloques.

### Pasos

1. El usuario inicia el movimiento desde el control visible del elemento.
2. REDPOLL muestra las posiciones válidas.
3. El usuario coloca el elemento en una posición permitida.
4. El lienzo actualiza el orden y mantiene el elemento seleccionado.
5. El sitio queda marcado como “con cambios”.

### Resultado esperado

El nuevo orden se refleja en editor, preview, guardado y exportación sin alterar el contenido ni las propiedades del elemento.

### Errores y estados vacíos

- Los destinos no válidos no aceptan el elemento.
- Cancelar el movimiento conserva el orden original.
- Si el movimiento no puede persistirse, se mantiene visible el estado no guardado y se ofrece reintentar.
- Mover una sección vacía sigue siendo válido; eliminarla es una acción distinta.

## Flujo 6: cambiar entre escritorio, tablet y móvil

### Punto de entrada

Barra de revisión del editor o del preview.

### Pasos

1. El usuario elige Escritorio, Tablet o Móvil.
2. REDPOLL ajusta el ancho de revisión al preset correspondiente.
3. El mismo contenido se redistribuye mediante las reglas responsive.
4. El usuario repite la acción para revisar los tres modos.

### Resultado esperado

El modo activo es evidente; no cambia el contenido almacenado ni crea una variante independiente. Las columnas se adaptan y se apilan en móvil en el orden lógico definido.

### Errores y estados vacíos

- Si un recurso no puede mostrarse, aparece un estado de error dentro del bloque sin romper el resto del lienzo.
- Cambiar de modo con ediciones pendientes no descarta cambios.
- El producto no muestra controles de breakpoints o CSS al usuario.

## Flujo 7: previsualizar el sitio

### Punto de entrada

Editor de un sitio mediante la acción “Vista previa”.

### Pasos

1. El usuario abre el preview.
2. REDPOLL muestra la página activa o inicial sin paneles, guías ni controles de edición.
3. El usuario recorre páginas mediante la navegación del sitio y prueba botones.
4. Puede alternar el ancho de dispositivo.
5. Cierra el preview y vuelve al mismo contexto del editor.

### Resultado esperado

El usuario ve una representación fiel del sitio y puede comprobar navegación, contenido, orden y comportamiento responsive.

### Errores y estados vacíos

- Si existen destinos internos rotos, se informa antes o dentro del preview sin bloquear la revisión del resto del sitio.
- Una página vacía se muestra como página vacía, no como un error técnico.
- Si el preview no puede generarse, REDPOLL conserva la edición y ofrece reintentar.

## Flujo 8: guardar cambios

### Punto de entrada

Editor con estado “con cambios”, mediante la acción “Guardar” y, si se aprueba, mediante guardado automático complementario.

### Pasos

1. El usuario selecciona “Guardar”.
2. REDPOLL valida la integridad del sitio.
3. Muestra el estado “Guardando”.
4. Persiste el sitio completo.
5. Muestra “Guardado” y la hora de la operación exitosa.

### Resultado esperado

Al cerrar y volver a abrir el sitio se recuperan la estructura, contenido, propiedades y orden de la última operación exitosa.

### Errores y estados vacíos

- Si hay datos inválidos reparables, se identifica el elemento y la corrección necesaria.
- Si falla la persistencia, se muestra “No se pudo guardar”, se conservan los cambios en pantalla y se ofrece reintentar.
- La interfaz no muestra “Guardado” antes de recibir confirmación de éxito.
- Intentar salir con cambios no guardados muestra una advertencia, salvo que exista un mecanismo aprobado que garantice su conservación.

## Flujo 9: exportar el sitio

### Punto de entrada

Editor o preview mediante la acción “Exportar”.

### Pasos

1. El usuario selecciona “Exportar”.
2. REDPOLL valida páginas, destinos internos, bloques e imágenes.
3. Si hay errores bloqueantes, presenta una lista accionable y no genera un paquete incompleto.
4. Si el sitio es válido, genera el paquete estático.
5. El navegador descarga el archivo ZIP.
6. El usuario puede descomprimirlo y abrir o servir el sitio fuera de REDPOLL.

### Resultado esperado

El paquete contiene todas las páginas, estilos y recursos locales necesarios; la navegación interna funciona y no requiere una sesión ni un servicio de REDPOLL.

### Errores y estados vacíos

- Un sitio con página vacía puede exportarse si su estructura es válida; REDPOLL puede advertirlo sin bloquear.
- Destinos internos inexistentes, recursos obligatorios ausentes o datos corruptos bloquean la exportación e identifican el elemento afectado.
- Un fallo durante la generación no descarga un archivo parcial y permite reintentar.
- REDPOLL explica que descargar no equivale a publicar o alojar el sitio.

## Flujo principal consolidado

Crear sitio → crear o elegir página → añadir sección → añadir y editar bloques → reorganizar → revisar escritorio/tablet/móvil → previsualizar → guardar → exportar.
