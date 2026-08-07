import type { CardNode, CollectionCategory, CollectionLayout, CollectionNode, SiteNode } from '@redpoll/site-model';

import { createCardNode, type CardPresetId } from './card-presets';
import { newId } from './site-factory';

/**
 * Composiciones de ejemplo: siete series con contenido de verdad.
 *
 * No son maquetas ni HTML: cada una **materializa los mismos nodos** que saldrían
 * de insertar el preset y escribir encima, así que se pueden seleccionar, mover,
 * duplicar y filtrar como cualquier otra colección del sitio. Sirven de evidencia
 * de que la serie funciona con datos reales, y de punto de partida para el
 * usuario, que casi siempre prefiere corregir a empezar en blanco.
 *
 * El texto es específico de cada oficio a propósito: «Servicio 1 / Lorem ipsum»
 * no enseña si la tarjeta aguanta un nombre largo, un precio con decimales o una
 * fecha, y esas tres cosas son las que rompen una composición.
 */

/** Qué texto lleva cada pieza, en el orden en que el preset las declara. */
type Piece = readonly string[];

export interface CollectionExample {
  id: string;
  name: string;
  description: string;
  preset: CardPresetId;
  layout: CollectionLayout;
  columns?: 2 | 3 | 4;
  categories?: readonly CollectionCategory[];
  filterMode?: 'chips' | 'tabs';
  search?: boolean;
  allLabel?: string;
  /** Cada pieza: sus textos y a qué grupos pertenece. */
  items: readonly { texts: Piece; categories?: readonly string[] }[];
}

const category = (id: string, label: string): CollectionCategory => ({ id, label });

export const COLLECTION_EXAMPLES: readonly CollectionExample[] = [
  {
    id: 'servicios',
    name: 'Servicios',
    description: 'Lo que haces, en tres piezas equivalentes.',
    preset: 'servicio', layout: 'grid', columns: 3,
    categories: [category('obra', 'Obra'), category('reforma', 'Reformas'), category('mantenimiento', 'Mantenimiento')],
    filterMode: 'chips', allLabel: 'Todos los servicios',
    items: [
      { texts: ['◆', 'Reforma integral', 'Cocina, baño y suelos con una sola cuadrilla y una sola fecha de entrega.', 'Desde 12.000 €'], categories: ['reforma'] },
      { texts: ['◆', 'Obra nueva', 'Levantamos desde cimentación con proyecto visado y dirección de obra.', 'Presupuesto cerrado'], categories: ['obra'] },
      { texts: ['◆', 'Mantenimiento anual', 'Dos revisiones al año y avisos de urgencia atendidos en 24 horas.', '90 €/mes'], categories: ['mantenimiento'] },
      { texts: ['◆', 'Reforma de baño', 'Cinco días de obra, sin polvo en el resto de la casa.', 'Desde 4.800 €'], categories: ['reforma'] },
    ],
  },
  {
    id: 'menu',
    name: 'Carta',
    description: 'Platos por secciones, con buscador.',
    preset: 'menu', layout: 'list',
    categories: [
      category('entrantes', 'Entrantes'), category('principales', 'Principales'),
      category('postres', 'Postres'), category('bebidas', 'Bebidas'),
    ],
    filterMode: 'tabs', search: true, allLabel: 'Toda la carta',
    items: [
      { texts: ['Croquetas de jamón ibérico', 'Bechamel de tres días, seis unidades.', '9,50 €'], categories: ['entrantes'] },
      { texts: ['Ensaladilla de la casa', 'Con ventresca y aceite de arbequina.', '8,00 €'], categories: ['entrantes'] },
      { texts: ['Arroz de carabineros', 'Mínimo dos personas, 25 minutos de espera.', '24,00 €'], categories: ['principales'] },
      { texts: ['Presa ibérica a la brasa', 'Encina y patata revolcona.', '19,50 €'], categories: ['principales'] },
      { texts: ['Tarta de queso', 'Horneada cada mañana, cremosa por dentro.', '6,50 €'], categories: ['postres'] },
      { texts: ['Café con leche', 'Tueste natural de Ponferrada.', '2,20 €'], categories: ['bebidas'] },
    ],
  },
  {
    id: 'equipo',
    name: 'Equipo',
    description: 'Quién está detrás, por área.',
    preset: 'equipo', layout: 'grid', columns: 4,
    categories: [category('sala', 'Sala'), category('cocina', 'Cocina'), category('direccion', 'Dirección')],
    filterMode: 'chips', allLabel: 'Todo el equipo',
    items: [
      { texts: ['Retrato de Marina Cela', 'Marina Cela', 'Jefa de cocina', 'Quince años entre fogones y dos temporadas en San Sebastián.'], categories: ['cocina', 'direccion'] },
      { texts: ['Retrato de Iván Prieto', 'Iván Prieto', 'Jefe de sala', 'Recuerda lo que bebiste la última vez que viniste.'], categories: ['sala'] },
      { texts: ['Retrato de Aroa Ferreiro', 'Aroa Ferreiro', 'Repostera', 'Su tarta de queso lleva ocho años sin salir de la carta.'], categories: ['cocina'] },
      { texts: ['Retrato de Samuel Ruano', 'Samuel Ruano', 'Sumiller', 'Bodega de 140 referencias, casi todas de menos de 30 €.'], categories: ['sala'] },
    ],
  },
  {
    id: 'productos',
    name: 'Productos',
    description: 'Catálogo con precio y compra.',
    preset: 'producto', layout: 'grid', columns: 3,
    categories: [category('molido', 'Molido'), category('grano', 'En grano'), category('accesorios', 'Accesorios')],
    filterMode: 'chips', search: true,
    items: [
      { texts: ['Paquete de café Bierzo Alto', 'Bierzo Alto', 'Tueste medio, notas de cacao y avellana. 250 g.', '8,90 €', 'Añadir al carrito'], categories: ['grano'] },
      { texts: ['Paquete de café Descafeinado suave', 'Descafeinado suave', 'Sin disolventes, con agua de manantial. 250 g.', '9,40 €', 'Añadir al carrito'], categories: ['molido'] },
      { texts: ['Prensa francesa de 350 ml', 'Prensa francesa 350 ml', 'Vidrio borosilicato y filtro de acero. Repuestos sueltos.', '24,00 €', 'Añadir al carrito'], categories: ['accesorios'] },
      { texts: ['Paquete de café Espresso de la casa', 'Espresso de la casa', 'Mezcla de arábica y robusta, crema densa. 1 kg.', '26,00 €', 'Añadir al carrito'], categories: ['grano', 'molido'] },
    ],
  },
  {
    id: 'articulos',
    name: 'Artículos',
    description: 'Entradas con fecha y tema.',
    preset: 'articulo', layout: 'featured',
    categories: [category('guias', 'Guías'), category('recetas', 'Recetas'), category('casa', 'La casa')],
    filterMode: 'chips', search: true, allLabel: 'Todo lo publicado',
    items: [
      { texts: ['Portada del artículo sobre el tueste', '12 de marzo de 2026', 'Por qué el tueste oscuro no es más fuerte', 'La cafeína se pierde con el calor. Lo que sube es el amargor, y eso no es lo mismo que la intensidad.'], categories: ['guias'] },
      { texts: ['Portada del artículo sobre la moka', '28 de febrero de 2026', 'Sacarle partido a la cafetera italiana', 'Agua ya caliente, fuego bajo y retirarla antes del borboteo final.'], categories: ['guias', 'recetas'] },
      { texts: ['Portada del artículo sobre la reforma', '5 de febrero de 2026', 'Cerramos tres semanas por obras', 'Cambiamos el suelo y la barra. Volvemos el 2 de marzo con la misma carta.'], categories: ['casa'] },
    ],
  },
  {
    id: 'pricing',
    name: 'Planes',
    description: 'Precios comparables de un vistazo.',
    preset: 'precios', layout: 'grid', columns: 3,
    items: [
      { texts: ['Suelto', 'Básico', '0 €', 'Una página, dominio de Redpoll y hasta 500 visitas al mes.', 'Empezar gratis'] },
      { texts: ['El más elegido', 'Profesional', '19 €/mes', 'Páginas sin límite, tu dominio, formularios y estadísticas.', 'Probar 14 días'] },
      { texts: ['Para equipos', 'Estudio', '49 €/mes', 'Diez sitios, cuentas para el equipo y soporte por teléfono.', 'Hablar con ventas'] },
    ],
  },
  {
    id: 'testimonios',
    name: 'Testimonios',
    description: 'Lo que dicen, sin retocar.',
    preset: 'testimonio', layout: 'carousel', columns: 2,
    items: [
      { texts: ['«Entraron un lunes y el viernes estaba la cocina puesta. No hubo ni una sorpresa en la factura.»', 'Lucía Bernal', 'Reforma integral, Ponferrada'] },
      { texts: ['«Pedí presupuesto a cuatro. Fue el único que vino a medir antes de darme un número.»', 'Andrés Otero', 'Obra nueva, Cacabelos'] },
      { texts: ['«Llevo dos años con el mantenimiento y he llamado tres veces. Las tres vinieron el mismo día.»', 'Rosa Villar', 'Mantenimiento anual, Camponaraya'] },
    ],
  },
];

/**
 * Escribe los textos del ejemplo sobre las piezas que el preset ya creó.
 *
 * Va por posición y no por rol porque un preset puede repetir rol —dos textos
 * seguidos en el artículo— y el orden es justo lo que el preset declara. Una
 * pieza sin texto asignado se queda con el suyo.
 */
function fillCard(card: CardNode, texts: Piece): CardNode {
  let next = 0;
  const write = (node: SiteNode): SiteNode => {
    const value = texts[next];
    const candidate = node as { text?: string; label?: string; alt?: string; icon?: string };
    if (value !== undefined) {
      if (typeof candidate.text === 'string') { next += 1; return { ...node, text: value } as SiteNode; }
      if (typeof candidate.label === 'string') { next += 1; return { ...node, label: value } as SiteNode; }
      if (typeof candidate.alt === 'string') { next += 1; return { ...node, alt: value } as SiteNode; }
      if (typeof candidate.icon === 'string') { next += 1; return { ...node, icon: value } as SiteNode; }
    }
    return node;
  };
  return { ...card, children: card.children.map(write) };
}

/** La composición como nodos reales, lista para insertar en una sección. */
export function createExampleCollection(
  example: CollectionExample,
  makeId: () => string = newId,
): CollectionNode {
  const children = example.items.map((item) => {
    const card = fillCard(createCardNode(example.preset, makeId), item.texts);
    return item.categories?.length ? { ...card, categories: [...item.categories] } : card;
  });

  return {
    id: makeId(),
    type: 'collection',
    name: example.name,
    layout: example.layout,
    ...(example.columns ? { columns: example.columns } : {}),
    ...(example.layout === 'featured' ? { featuredCount: 1 } : {}),
    ...(example.categories?.length || example.search
      ? {
        filters: {
          mode: example.filterMode ?? 'chips',
          categories: (example.categories ?? []).map((entry) => ({ ...entry })),
          ...(example.search ? { search: true } : {}),
          ...(example.allLabel ? { allLabel: example.allLabel } : {}),
        },
      }
      : {}),
    children,
  };
}

export function collectionExample(id: string): CollectionExample {
  const example = COLLECTION_EXAMPLES.find((entry) => entry.id === id);
  if (!example) throw new Error(`No existe la composición ${id}.`);
  return example;
}
