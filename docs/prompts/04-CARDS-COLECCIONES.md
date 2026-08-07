# REDPOLL — CARDS Y COLECCIONES REPETIBLES

Lee `docs/prompts/00-REDPOLL-BASE.md`.

## Objetivo

Crear componentes repetibles para representar información real sin duplicar manualmente cada bloque.

## Card base

Debe aceptar hijos y soportar:

- imagen;
- icono;
- badge;
- título;
- texto;
- metadata;
- precio;
- CTA;
- enlaces;
- fondo;
- borde;
- radius;
- shadow;
- hover;
- orientación vertical u horizontal.

## Tipos de card

Implementa presets:

- servicio;
- producto;
- menú de restaurante;
- miembro del equipo;
- testimonio;
- artículo;
- proyecto;
- plan de precios;
- estadística;
- evento;
- propiedad inmobiliaria;
- curso;
- integración;
- característica.

Todos deben materializar nodos reales.

## Colecciones

Permite:

- añadir ítems;
- duplicar;
- eliminar;
- reordenar;
- cambiar layout;
- editar un ítem;
- aplicar estilos al conjunto;
- aplicar override individual.

Layouts:

- lista;
- grid;
- carrusel cuando exista;
- horizontal;
- destacado + secundarios.

## Filtros visuales

Cuando sea útil:

- categorías;
- tabs;
- chips;
- búsqueda local.

No implementar backend CMS todavía.

## Criterios

- cards anidables;
- colecciones persistentes;
- edición no-code;
- ítems con IDs estables;
- estilos globales e individuales;
- responsive.

## Evidencia

Construye ejemplos de:

- servicios;
- menú;
- equipo;
- productos;
- artículos;
- pricing;
- testimonios.

No avances a interactivos.
