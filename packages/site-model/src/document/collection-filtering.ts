import { nodeChildren } from './nodes.js';
import type { CardNode, CollectionNode, SiteNode } from './nodes.js';

/**
 * Qué piezas de una colección se ven al filtrar.
 *
 * Vive en el modelo y no en el componente por la misma razón que el resto de
 * reglas: lo que el visitante ve al pulsar «Postres» tiene que ser lo mismo en
 * el lienzo, en la vista previa y en el sitio publicado, y son tres sitios
 * distintos dibujando. Aquí también es comprobable sin navegador.
 *
 * **El filtro no es del documento.** Qué categoría se mira y qué se ha escrito
 * en el buscador es estado de quien mira; entra por parámetro y no se guarda.
 */

/** La categoría que no recorta nada. No es un id: ninguna categoría puede llamarse así. */
export const ALL_CATEGORIES = '*';

/**
 * Texto comparable: sin mayúsculas y sin acentos.
 *
 * Buscar «cafe» tiene que encontrar «Café». Quien escribe en un buscador no
 * está transcribiendo, está recordando.
 */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** El texto que una pieza ya enseña, recogido de sus hijos. */
export function cardSearchText(card: CardNode): string {
  const parts: string[] = [];
  const walk = (node: SiteNode): void => {
    const candidate = node as { text?: unknown; label?: unknown; alt?: unknown; caption?: unknown; spans?: unknown };
    for (const value of [candidate.text, candidate.label, candidate.alt, candidate.caption]) {
      if (typeof value === 'string' && value) parts.push(value);
    }
    if (Array.isArray(candidate.spans)) {
      for (const span of candidate.spans) {
        if (span && typeof (span as { text?: unknown }).text === 'string') parts.push((span as { text: string }).text);
      }
    }
    for (const child of nodeChildren(node)) walk(child);
  };
  walk(card);
  // El nombre del nodo es del editor, no del visitante: no se busca en él.
  return parts.join(' ');
}

export function cardMatchesCategory(card: CardNode, categoryId: string): boolean {
  if (categoryId === ALL_CATEGORIES) return true;
  return card.categories?.includes(categoryId) === true;
}

export function cardMatchesQuery(card: CardNode, query: string): boolean {
  const needle = normalizeText(query);
  if (!needle) return true;
  // Cada palabra por separado: «pizza trufa» encuentra «Pizza de trufa negra».
  const haystack = normalizeText(cardSearchText(card));
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

export interface CollectionFilterState {
  category?: string;
  query?: string;
}

/** Las piezas de la colección, en orden, recortadas por categoría y búsqueda. */
export function visibleCards(collection: CollectionNode, state: CollectionFilterState = {}): CardNode[] {
  const cards = collection.children.filter((child): child is CardNode => child.type === 'card');
  if (collection.filters?.mode === undefined) return cards;
  const category = state.category ?? ALL_CATEGORIES;
  const query = state.query ?? '';
  return cards.filter((card) => cardMatchesCategory(card, category) && cardMatchesQuery(card, query));
}

/**
 * Cuántas piezas hay en cada categoría, con la búsqueda ya aplicada.
 *
 * Con la búsqueda dentro, un chip que marca 0 avisa antes de pulsarlo de que
 * ahí no hay nada; contando sin ella, el usuario pulsa y se encuentra el vacío.
 */
export function categoryCounts(collection: CollectionNode, query = ''): Record<string, number> {
  const cards = collection.children.filter((child): child is CardNode => child.type === 'card');
  const matching = cards.filter((card) => cardMatchesQuery(card, query));
  const counts: Record<string, number> = { [ALL_CATEGORIES]: matching.length };
  for (const category of collection.filters?.categories ?? []) {
    counts[category.id] = matching.filter((card) => cardMatchesCategory(card, category.id)).length;
  }
  return counts;
}

/**
 * Si la barra de filtros tiene algo que ofrecer.
 *
 * Una barra con `mode: 'chips'` y ninguna categoría es un hueco: se declara y
 * no se dibuja hasta que haya por dónde filtrar.
 */
export function hasVisibleFilters(collection: CollectionNode): boolean {
  const filters = collection.filters;
  if (!filters) return false;
  const withCategories = filters.mode !== 'none' && filters.categories.length > 0;
  return withCategories || filters.search === true;
}
