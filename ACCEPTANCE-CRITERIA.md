# REDPOLL — Criterios de aceptación de Etapa 3

Estos criterios describen únicamente la versión observable de la Etapa 3. Exportación, publicación, autenticación, persistencia backend y múltiples páginas siguen fuera de alcance.

## AC-01 — Inicio reconocible

- El inicio muestra nombre, propuesta breve, sitios existentes, Crear sitio, galería de plantillas y un estado vacío útil cuando corresponde.

## AC-02 — Creación simple

- Nombre válido + plantilla crea un sitio schema v2 con página Inicio, tema y secciones iniciales, y abre `/editor/:projectId`.
- Un nombre vacío no crea el sitio y muestra un error.

## AC-03 — Ocho familias visuales

- La galería ofrece Glassmorphism, Claymorphism, Minimalismo, Maximalismo, Brutalismo, Liquid Glass, Bento y UI espacial.
- Cada tarjeta muestra nombre, estilo, preview CSS, descripción y uso recomendado.
- Todas comparten el mismo modelo y editor.

## AC-04 — Estructura simple del editor

- La barra superior incluye inicio, nombre, estado de guardado, dispositivo, preview y guardar.
- La izquierda ofrece Plantillas, Secciones, Componentes y Páginas; el centro contiene lienzo y drop zones; la derecha separa Sitio y Elemento.

## AC-05 — Catálogo de secciones

- Están disponibles Cabecera, Hero, Beneficios, Características, Testimonios, CTA, Precios simples, FAQ, Contacto y Pie de página.
- Pulsar Añadir o arrastrar crea una sección estructurada.

## AC-06 — Catálogo de componentes

- Están disponibles Título, Subtítulo, Texto, Imagen, Botón, Grupo botones, Tarjeta, Ícono, Badge, Lista, Separador, Espaciador, Contenedor, Columnas y Galería simple.
- Al insertar un componente queda seleccionado automáticamente.

## AC-07 — Drag and drop acotado

- Se puede arrastrar una sección de la biblioteca al lienzo, un componente a una sección y un bloque existente dentro de la misma sección.
- No hay posicionamiento absoluto o anidación arbitraria.
- Añadir, ↑, ↓ y eliminar siguen disponibles como alternativas visibles.

## AC-08 — Feedback de inserción

- Los receptores muestran contorno, placeholder y preview de arrastre.
- El lienzo vacío explica “Arrastra una sección o componente aquí” y ofrece una primera acción.

## AC-09 — Selección y edición inmediata

- Seleccionar un bloque abre su formulario, marca la selección y refleja cada cambio inmediatamente.

## AC-10 — Estilos globales

- Se editan colores principal/secundario/fondo/texto, tipografía, radio, botones, sombras y espaciado.
- Aplicar un preset no elimina ni duplica contenido.

## AC-11 — Propiedades por bloque

- Se exponen contenido, enlace, alt, alineación, colores, tamaño, padding, margin, borde, radio y ancho cuando corresponden.
- No se expone CSS, HTML, breakpoints o media queries.

## AC-12 — Responsive de fuente única

- Escritorio, Tableta y Móvil usan 1440, 768 y 390 px.
- Contenido, identificadores, propiedades y orden no cambian al alternarlos.

## AC-13 — Vista previa fiel

- Preview oculta biblioteca, propiedades, handles, contornos y acciones de edición.
- Al cerrar vuelve al mismo sitio y dispositivo sin perder cambios.

## AC-14 — Persistencia local completa

- Se guardan sitio, plantilla, página, secciones, bloques, contenido, tema, estilos individuales y orden.
- Tras recargar `/editor/:projectId`, el resultado coincide con el último guardado local.

## AC-15 — Estado de guardado

- Una mutación muestra `Guardando…` y después `Guardado`.
- Una excepción muestra `Error al guardar`; Guardar fuerza una escritura inmediata.

## AC-16 — Migración de Etapa 2

- Un sitio schema v1 bajo `redpoll.demo-sites.v1` abre como schema v2 sin perder contenido y recibe defaults válidos.

## AC-17 — API observable sin ampliación

- `GET http://localhost:5051/api/health` responde `status: ok` y Studio muestra `API disponible`.
- No existe CRUD de sitios en la API.

## AC-18 — Calidad compilable

- Site-model compila y sus pruebas pasan.
- Studio resuelve dependencias, compila en producción y sus pruebas pasan.
- API restaura, compila en Release y sus pruebas pasan.

## AC-19 — Recorrido integral

- Desde un navegador limpio se puede elegir Bento, crear, arrastrar Precios, arrastrar Badge, reordenar, editar, cambiar color, guardar, alternar dispositivos, previsualizar y recargar conservando el resultado.

## AC-20 — Límites y trazabilidad

- No aparecen hosting, dominios, publicación, exportación, autenticación, backend de persistencia, CMS, ecommerce, colaboración, IA, plugins, HTML/CSS libre ni posicionamiento absoluto.
- `graphify-out/GRAPH_REPORT.md` y `graphify-out/graph.json` se actualizan tras cambios estructurales.
