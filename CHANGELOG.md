# Cambios

## 0.2.0-qa · 2026-12-20

### Integración
- **Sincronización opcional con la API .NET** de REDPOLL Studio.
  - Sube con versión esperada.
  - Ante un conflicto conserva las dos versiones, sin perder ninguna.
  - Se configura en Ajustes.
- **Conversión de proyectos de la versión anterior (Angular)**, con tres vías:
  - importar un archivo;
  - convertir los proyectos del servidor;
  - traer automáticamente, una vez, los que quedaron en el dispositivo.
  - Probada con una copia real de 15 sitios: todos válidos y sin textos perdidos.
- **App de Android** (`android/`) que reemplaza la QA anterior conservando `applicationId` y el origen de almacenamiento. Incluye:
  - exportar a Descargas;
  - selector de archivos;
  - botón Atrás;
  - guardado al pasar a segundo plano.

### Experiencia
- **Inicio** con pestañas Inicio, Plantillas, Proyectos y Ajustes, y barra inferior en el teléfono.
- **Siete plantillas de negocio**: restaurante, boutique, agencia, portafolio, bienestar, evento y producto digital.
- **Catorce secciones web** en la biblioteca: anuncio, cabecera, portadas, logos, ventajas, cifras, carrusel, precios, opiniones, preguntas, contacto, banner, pie y carta.
- **Proyectos**: búsqueda, orden y menú para renombrar, duplicar, exportar y borrar.
- **Enlaces `#/p/<id>` y `#/<pestaña>`**: navegan aunque la app ya esté abierta.

### Rendimiento
- **Cambios de estilo en un proyecto de 1212 nodos**: de 356 ms a unos 70 ms de mediana. El lienzo se reestila sin reconstruir el DOM, las Capas usan filas memorizadas y se reutilizan los nodos que no cambiaron.

### Correcciones
- **Lienzo o miniatura en blanco** cuando el aviso inicial del iframe llegaba antes que la escucha del editor. Pasaba en 1 de 8 aperturas en la versión anterior.
- **Fallos de escritura en IndexedDB** que antes se ignoraban. Ahora se muestran, y el guardado se completa al ocultar o cerrar la página.
- **Anclas (`#seccion`) en el sitio publicado**: ahora desplazan a la sección, en lugar de volver a montar la página.
- **Botón Exportar en el teléfono**: no tenía nombre accesible.
- **Paneles y diálogos** que quedaban abiertos al cambiar de proyecto.
