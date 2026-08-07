# REDPOLL — BLOQUE 08: cards y colecciones (verificación previa)

Fecha: 2026-08-05
Estado: **sin implementar**. Este documento sólo recoge la verificación con
CodeGraph que la regla pide antes de tocar nada, para que el bloque no empiece
asumiendo lo que hay.

## Lo que ya existe

| Pieza | Estado real |
|---|---|
| `CardNode` | Existe (`nodes.ts:173`) y **ya acepta hijos**: extiende `StructuralBase`. Sin campos propios. |
| Motor de layouts | `grid` con columnas por ancho, `columns` con nueve proporciones cerradas, `stack`/`row`. Es la base de los layouts de colección. |
| Composición de tarjetas | `.content-card` con antetítulo, título y cuerpo, ya compuesta por variante en Beneficios, Testimonios, Relato y Menú. |
| Repetición hoy | `listingSeed()` emite N tarjetas sueltas dentro de una sección. Cada una es un nodo independiente. |
| Edición | Una tarjeta se selecciona, se edita y se duplica como cualquier bloque. |

## Lo que no existe

- **Ningún nodo de colección.** No hay `collection`, ni lista de ítems con
  identidad propia, ni layout aplicable al conjunto. La repetición de hoy es
  literal: tres tarjetas son tres nodos sin relación entre sí.
- **Ningún preset de tipo de tarjeta.** Las catorce que pide el encargo
  —servicio, producto, menú, equipo, testimonio, artículo, proyecto, precios,
  estadística, evento, inmueble, curso, integración, característica— no están.
- **Estilos de conjunto ni override individual.** Cada tarjeta lleva su estilo.
- **Filtros visuales** (categorías, tabs, chips, búsqueda local).

## La decisión de fondo, antes de escribir código

`CardNode` acepta hijos pero hoy la composición la fija la **variante de la
sección**, no la tarjeta: `benefits-cards` decide cómo se ven sus piezas. Un
sistema de cards repetibles necesita decidir dónde vive la composición —en la
tarjeta o en la colección que la contiene— porque de eso dependen el override
individual y el estilo de conjunto.

Recomendación: que la **colección** declare layout y estilo, y la **tarjeta**
declare su preset y admita override. Es lo coherente con cómo ya funcionan
variante y contrato de sección.

## Aviso de alcance

Quedan abiertos del bloque anterior (07-B): el inspector de imagen, el selector
táctil de punto focal y su evidencia visual. Empezar cards sin cerrarlos deja dos
frentes a medias.
