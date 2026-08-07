import { createNode } from '@redpoll/site-model';
import type { CardNode, CollectionLayout, CollectionNode, NodeSeed, SiteNode } from '@redpoll/site-model';

import { DEFAULT_BLOCK_STYLE } from './editor-catalog';
import { newId } from './site-factory';

/**
 * Tipos de tarjeta que el usuario puede insertar.
 *
 * Cada preset **materializa nodos reales**: la tarjeta que aparece en el lienzo
 * es la que se ve en el selector, con su texto y sus piezas. Un preset no es una
 * plantilla de estilo, es una anatomía —qué piezas lleva y en qué orden—, y por
 * eso dos presets con el mismo aspecto pero distinta anatomía son dos presets.
 *
 * El texto es distinto en cada uno a propósito: un relleno compartido delata la
 * plantilla en la primera tarjeta y obliga a reescribir antes de enseñar nada.
 */

export const CARD_PRESET_IDS = [
  'servicio', 'producto', 'menu', 'equipo', 'testimonio', 'articulo', 'proyecto',
  'precios', 'estadistica', 'evento', 'inmueble', 'curso', 'integracion', 'caracteristica',
] as const;

export type CardPresetId = (typeof CARD_PRESET_IDS)[number];

export interface CardPreset {
  id: CardPresetId;
  name: string;
  description: string;
  icon: string;
  orientation: 'vertical' | 'horizontal';
  hover: 'none' | 'lift' | 'outline';
  /** Piezas de la tarjeta, en el orden en que se dibujan. */
  blocks: readonly NodeSeed[];
}

const flat = { padding: 0, margin: 0 } as const;
const style = (extra: Record<string, unknown> = {}) => ({ ...structuredClone(DEFAULT_BLOCK_STYLE), ...flat, ...extra });

const badge = (content: string): NodeSeed => ({ type: 'badge', role: 'eyebrow', content, style: style() });
const title = (content: string): NodeSeed => ({ type: 'heading', role: 'title', content, style: style({ bold: true }) });
const text = (content: string): NodeSeed => ({ type: 'text', role: 'body', content, style: style() });
const meta = (content: string): NodeSeed => ({ type: 'text', role: 'detail', content, style: style() });
const price = (content: string): NodeSeed => ({ type: 'heading', role: 'title-accent', content, style: style({ bold: true }) });
const action = (content: string): NodeSeed => ({ type: 'button', role: 'action', content, style: style() });
const icon = (content: string): NodeSeed => ({ type: 'icon', role: 'icon', content, style: style() });
const media = (alt: string): NodeSeed => ({ type: 'image', role: 'media', content: alt, assetId: null, style: style({ alt }) });

export const CARD_PRESETS: readonly CardPreset[] = [
  {
    id: 'servicio', name: 'Servicio', description: 'Qué haces y qué incluye.', icon: '❖',
    orientation: 'vertical', hover: 'lift',
    blocks: [icon('◈'), badge('DESDE CERO'), title('Proyecto completo'), text('Del primer boceto a la entrega, con revisiones acordadas de antemano.'), action('Pedir propuesta')],
  },
  {
    id: 'producto', name: 'Producto', description: 'Pieza con foto, precio y compra.', icon: '▣',
    orientation: 'vertical', hover: 'lift',
    blocks: [media('Fotografía del producto'), title('Nombre de la pieza'), text('Una frase que diga de qué está hecha y para quién es.'), price('95 €'), action('Comprar')],
  },
  {
    id: 'menu', name: 'Plato', description: 'Plato de carta con precio.', icon: '☰',
    orientation: 'horizontal', hover: 'none',
    blocks: [title('Arroz del mercado'), price('19 €'), text('De lo que traiga la lonja esa mañana. Mínimo dos personas.')],
  },
  {
    id: 'equipo', name: 'Miembro del equipo', description: 'Retrato, puesto y contacto.', icon: '☺',
    orientation: 'vertical', hover: 'none',
    blocks: [media('Retrato del miembro del equipo'), title('Nombre y apellido'), meta('Puesto · Área'), text('Una línea sobre qué hace y desde cuándo.'), action('Escribir')],
  },
  {
    id: 'testimonio', name: 'Testimonio', description: 'Cita, autor y contexto.', icon: '❝',
    orientation: 'vertical', hover: 'none',
    blocks: [badge('★★★★★'), title('“Lo dijeron sin adornos y acertaron a la primera.”'), meta('Nombre · cargo o contexto')],
  },
  {
    id: 'articulo', name: 'Artículo', description: 'Entrada de blog con fecha.', icon: '❐',
    orientation: 'vertical', hover: 'lift',
    blocks: [media('Imagen de portada del artículo'), meta('12 de marzo · 6 min'), title('El titular del artículo'), text('La entradilla resume la idea en dos frases.'), action('Leer')],
  },
  {
    id: 'proyecto', name: 'Proyecto', description: 'Caso con contexto y resultado.', icon: '▤',
    orientation: 'vertical', hover: 'lift',
    blocks: [media('Imagen del proyecto'), badge('MARCA'), title('Identidad para una panadería'), text('Qué se pedía, qué se hizo y qué cambió después.'), action('Ver el caso')],
  },
  {
    id: 'precios', name: 'Plan de precios', description: 'Plan, precio y qué incluye.', icon: '◇',
    orientation: 'vertical', hover: 'outline',
    blocks: [badge('MÁS ELEGIDO'), title('Continuo'), price('1.800 €/mes'), text('Disponibilidad reservada cada mes, sin permanencia.'), meta('Incluye revisiones ilimitadas\nAviso de 30 días para cancelar'), action('Empezar')],
  },
  {
    id: 'estadistica', name: 'Estadística', description: 'Una cifra con su etiqueta.', icon: '#',
    orientation: 'vertical', hover: 'none',
    blocks: [price('40+'), title('proyectos entregados'), text('La mayoría llegaron por recomendación.')],
  },
  {
    id: 'evento', name: 'Evento', description: 'Fecha, lugar e inscripción.', icon: '◷',
    orientation: 'horizontal', hover: 'lift',
    blocks: [badge('12 MAR'), title('Taller de brasa'), meta('19:00 · Calle del Horno 14'), text('Dos horas, doce plazas y cena incluida.'), action('Reservar plaza')],
  },
  {
    id: 'inmueble', name: 'Propiedad', description: 'Inmueble con datos y precio.', icon: '⌂',
    orientation: 'vertical', hover: 'lift',
    blocks: [media('Fotografía del inmueble'), badge('EN VENTA'), title('Piso en el centro histórico'), meta('92 m² · 3 hab · 2 baños'), price('245.000 €'), action('Ver ficha')],
  },
  {
    id: 'curso', name: 'Curso', description: 'Formación con duración y nivel.', icon: '✎',
    orientation: 'vertical', hover: 'lift',
    blocks: [media('Imagen del curso'), badge('INICIACIÓN'), title('Panadería de masa madre'), meta('6 semanas · 2 h por sesión'), price('320 €'), action('Apuntarme')],
  },
  {
    id: 'integracion', name: 'Integración', description: 'Servicio conectado y su estado.', icon: '⌁',
    orientation: 'horizontal', hover: 'outline',
    blocks: [icon('❋'), title('Nombre del servicio'), text('Qué sincroniza y en qué dirección.'), meta('Conectado'), action('Configurar')],
  },
  {
    id: 'caracteristica', name: 'Característica', description: 'Capacidad del producto.', icon: '✦',
    orientation: 'vertical', hover: 'none',
    blocks: [icon('◍'), title('Lo que sabe hacer'), text('Una frase concreta: qué resuelve y para quién.')],
  },
];

const BY_ID = new Map(CARD_PRESETS.map((preset) => [preset.id, preset] as const));

export function cardPreset(id: CardPresetId): CardPreset {
  const preset = BY_ID.get(id);
  if (!preset) throw new Error(`No existe el tipo de tarjeta ${id}.`);
  return preset;
}

/** Tarjeta real a partir de su preset, con identificadores nuevos. */
export function createCardNode(id: CardPresetId, makeId: () => string = newId): CardNode {
  const preset = cardPreset(id);
  return {
    id: makeId(),
    type: 'card',
    name: preset.name,
    preset: preset.id,
    orientation: preset.orientation,
    hover: preset.hover,
    children: preset.blocks.map((seed) => createNode(seed, makeId) as SiteNode),
  };
}

/**
 * Colección de N piezas del mismo tipo.
 *
 * Nace con tres porque una sola no se lee como serie y con dos no se ve el
 * ritmo; el usuario quita o añade desde el editor.
 */
export function createCollectionNode(
  id: CardPresetId,
  layout: CollectionLayout = 'grid',
  count = 3,
  makeId: () => string = newId,
): CollectionNode {
  const preset = cardPreset(id);
  return {
    id: makeId(),
    type: 'collection',
    name: `${preset.name}s`,
    layout,
    ...(layout === 'grid' ? { columns: 3 as const } : {}),
    children: Array.from({ length: Math.max(1, count) }, () => createCardNode(id, makeId)),
  };
}

/**
 * Pestañas y acordeón recién creados.
 *
 * Nacen con tres paneles y contenido dentro: unas pestañas vacías no se pueden
 * probar, y obligan al usuario a construir antes de ver qué hace el componente.
 */
export function createTabsNode(makeId: () => string = newId): SiteNode {
  const panel = (label: string, texto: string): SiteNode => ({
    id: makeId(),
    type: 'tab',
    name: label,
    label,
    children: [
      createNode({ type: 'heading', content: label, style: style() }, makeId),
      createNode({ type: 'text', content: texto, style: style() }, makeId),
    ],
  } as SiteNode);

  return {
    id: makeId(),
    type: 'tabs',
    name: 'Pestañas',
    defaultTab: 0,
    children: [
      panel('Resumen', 'Lo esencial en dos frases, para quien llega con prisa.'),
      panel('Detalles', 'Aquí cabe lo largo: condiciones, medidas, plazos y letra pequeña.'),
      panel('Preguntas', 'Lo que suelen preguntar antes de decidirse.'),
    ],
  } as SiteNode;
}

export function createAccordionNode(makeId: () => string = newId): SiteNode {
  const item = (title: string, texto: string): SiteNode => ({
    id: makeId(),
    type: 'accordionItem',
    name: title,
    title,
    children: [createNode({ type: 'text', content: texto, style: style() }, makeId)],
  } as SiteNode);

  return {
    id: makeId(),
    type: 'accordion',
    name: 'Acordeón',
    multiple: false,
    firstOpen: true,
    icon: 'chevron',
    children: [
      item('¿Cómo empiezo?', 'Con una llamada de media hora. De ahí sale la propuesta, sin compromiso.'),
      item('¿Qué recibo exactamente?', 'Los archivos originales, el resultado publicado y una guía breve.'),
      item('¿Hay soporte después?', 'Un mes incluido para ajustes; a partir de ahí, por horas.'),
    ],
  } as SiteNode;
}
