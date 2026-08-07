# REDPOLL — Alcance del MVP

## Propósito

El MVP valida una sola promesa: una persona sin conocimientos técnicos puede crear, organizar, revisar, guardar y exportar un sitio web sencillo mediante páginas, secciones y bloques.

Este documento fija el alcance funcional. Todo elemento no descrito aquí requiere aprobación y no debe inferirse como parte del MVP.

## Alcance funcional exacto

El MVP permitirá:

1. Crear un sitio vacío con una página de inicio.
2. Cambiar el nombre del sitio.
3. Crear, renombrar, ordenar y eliminar páginas, respetando las restricciones de integridad.
4. Elegir qué página es la inicial.
5. Navegar entre páginas dentro del editor y dentro de la vista previa/exportación.
6. Añadir secciones a una página.
7. Añadir bloques compatibles dentro de una sección o columna.
8. Editar el contenido y un conjunto limitado de propiedades de cada bloque.
9. Reordenar secciones y bloques dentro de ubicaciones válidas.
10. Revisar el mismo sitio en modos escritorio, tablet y móvil.
11. Abrir una vista previa sin controles de edición.
12. Guardar y recuperar el sitio.
13. Exportar una copia estática del sitio.

No incluye publicación, hosting ni conexión de dominios.

## Funcionalidades imprescindibles

### Gestión de sitios

- Crear un sitio con nombre obligatorio.
- Mostrar un estado vacío útil cuando no existen sitios.
- Abrir un sitio existente.
- Mostrar el estado de guardado: con cambios, guardando, guardado o error.

El MVP no requiere duplicar, importar, compartir, archivar ni eliminar sitios, salvo aprobación posterior.

### Gestión de páginas

- Crear una página con nombre obligatorio.
- Generar un identificador de navegación único dentro del sitio.
- Renombrar una página sin perder su contenido.
- Cambiar el orden de las páginas.
- Marcar una página como inicial.
- Eliminar una página que no sea la única del sitio.
- Cambiar la página activa del editor.
- Usar la estructura de páginas para una navegación mínima en preview y exportación.

### Edición estructurada

- Añadir y eliminar secciones.
- Añadir y eliminar bloques.
- Seleccionar un elemento para editar sus propiedades.
- Reordenar contenido únicamente dentro de posiciones válidas.
- Mostrar estados vacíos que indiquen cómo añadir el primer elemento.

### Revisión responsive

- Ofrecer tres anchos de revisión: escritorio, tablet y móvil.
- Mantener un único contenido y un único orden lógico entre los tres modos.
- Aplicar reglas responsive automáticas a secciones y columnas.
- No ofrecer estilos independientes por dispositivo en el MVP.

### Vista previa

- Ocultar controles y guías del editor.
- Permitir recorrer todas las páginas del sitio mediante navegación funcional.
- Representar el estado actualmente cargado del sitio de forma consistente con el editor.

### Guardado

- Guardar el sitio completo: metadatos, páginas, secciones, bloques, propiedades, referencias a imágenes y orden.
- Informar el resultado del guardado.
- Recuperar la última versión guardada al volver a abrir el sitio.
- Conservar los cambios no guardados en pantalla cuando falle una operación de guardado, para permitir reintento.

El mecanismo técnico de persistencia se decidirá en arquitectura; el comportamiento anterior es obligatorio con independencia de la implementación.

### Exportación inicial

Se propone como contrato del MVP descargar un archivo ZIP con:

- un documento HTML por página;
- estilos necesarios;
- imágenes y demás recursos locales usados por el sitio;
- navegación relativa entre páginas;
- una estructura que se pueda servir como sitio estático sin depender de REDPOLL.

La exportación no incluye despliegue, dominio, panel de administración, datos dinámicos ni código editable como función del producto. El formato ZIP está pendiente de aprobación antes de implementar.

## Biblioteca inicial de bloques

La biblioteca contiene únicamente estos elementos:

| Elemento | Función | Propiedades mínimas |
| --- | --- | --- |
| Encabezado | Presentar un título o subtítulo semántico | Texto, nivel visual/semántico entre opciones aprobadas, alineación. |
| Texto | Mostrar uno o más párrafos de texto plano | Contenido y alineación. No incluye editor de HTML. |
| Imagen | Mostrar una imagen proporcionada por el usuario | Archivo o recurso, texto alternativo, ajuste y alineación entre opciones. |
| Botón | Ejecutar navegación | Etiqueta y destino: página interna o URL válida. |
| Columnas | Distribuir bloques en una fila adaptable | Dos o tres columnas; en móvil se apilan en orden lógico. |

Una **sección** es un contenedor de composición y no un bloque de contenido. Sus propiedades mínimas son ancho de contenido, espaciado mediante presets y fondo básico. No se incluyen gradientes, video, efectos ni CSS personalizado.

“Encabezado” se interpreta en este MVP como bloque de título. Un encabezado global del sitio con navegación se resuelve mediante la navegación mínima generada y no mediante un constructor separado. Esta interpretación requiere confirmación de producto.

## Modelo básico del producto

### Sitio

Es la unidad editable y exportable. Contiene:

- identificador estable;
- nombre;
- versión del modelo;
- colección ordenada de páginas;
- referencia a la página inicial;
- estado temporal de creación y última modificación.

### Página

Representa una ruta o documento del sitio. Contiene:

- identificador estable;
- nombre visible;
- identificador de navegación único dentro del sitio;
- indicador de página inicial;
- posición en la navegación;
- colección ordenada de secciones.

### Sección

Es una franja estructural de una página. Contiene:

- identificador estable;
- posición en la página;
- propiedades de presentación limitadas;
- colección ordenada de bloques de contenido o un bloque de columnas.

### Bloque

Es una unidad de contenido tipada. Contiene:

- identificador estable;
- tipo;
- posición dentro de su contenedor;
- contenido propio del tipo;
- propiedades permitidas por ese tipo.

### Reglas de integridad

- Un sitio contiene al menos una página.
- Solo una página del sitio es inicial.
- Una página pertenece a un solo sitio.
- Una sección pertenece a una sola página.
- Un bloque tiene un solo contenedor padre.
- Los identificadores y destinos internos deben seguir siendo válidos después de renombrar o reordenar.
- El orden visual deriva del orden almacenado; no hay coordenadas absolutas.
- Los elementos desconocidos o inválidos no se deben descartar silenciosamente al cargar.

## Flujo vertical mínimo a desarrollar primero

El primer incremento funcional debe completar este recorrido de extremo a extremo:

1. Crear un sitio en blanco con una página “Inicio”.
2. Añadir una sección.
3. Añadir un encabezado y un bloque de texto.
4. Editar ambos contenidos.
5. Reordenar los bloques.
6. Cambiar entre escritorio, tablet y móvil.
7. Guardar el sitio.
8. Cerrar y volver a abrir el sitio comprobando que el contenido y el orden persisten.
9. Abrir la vista previa.
10. Exportar el sitio y abrir el resultado fuera del editor.

El segundo incremento añade páginas, navegación, imagen, botón y columnas. No se debe desarrollar amplitud adicional antes de que el primer recorrido sea estable.

## Condiciones para considerar el MVP funcional

El MVP se considera funcional solo si se cumplen simultáneamente estas condiciones:

- Una persona puede completar todos los flujos de `USER-FLOWS.md` desde la interfaz, sin editar archivos ni código.
- Todos los criterios obligatorios de `ACCEPTANCE-CRITERIA.md` están aprobados.
- El sitio conserva estructura, contenido, propiedades y orden después de guardar y volver a abrir.
- Las páginas son navegables en editor, vista previa y exportación.
- Los cinco tipos iniciales y las secciones se pueden añadir, editar, ordenar y eliminar según sus reglas.
- Las vistas escritorio, tablet y móvil no pierden contenido ni producen desplazamiento horizontal por la composición generada en los casos de aceptación.
- La vista previa no muestra controles de edición.
- La exportación abre todas las páginas y recursos compatibles sin depender de una sesión o servicio de REDPOLL.
- Los errores de validación, carga, guardado y exportación son visibles, comprensibles y recuperables cuando corresponda.
- No se ha incorporado ninguna función registrada como fuera de alcance.

## Decisiones pendientes de aprobación

Antes de implementar deben aprobarse:

1. El ZIP estático autocontenido como contrato de exportación inicial.
2. La navegación mínima generada automáticamente a partir del orden de páginas.
3. La interpretación de “encabezado” como bloque de título, no como constructor independiente de header.
4. Los presets exactos de sección, columnas, alineación y espaciado.
5. El método de proporcionar imágenes y los formatos/tamaños admitidos.
6. Si el guardado del MVP requiere identidad de usuario o funciona en un único espacio de trabajo sin autenticación; autenticación no está aprobada en el alcance actual.
7. El destino de la base existente del repositorio, que ya incluye Angular y código de producto previo a esta documentación.
