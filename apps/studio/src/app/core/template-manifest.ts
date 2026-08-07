import { nodeChildren } from '@redpoll/site-model';
import type { SiteDocumentV3, SiteNode } from '@redpoll/site-model';

/**
 * Ficha de una plantilla de la biblioteca.
 *
 * **El manifiesto no lleva el documento dentro**, sólo una fábrica que lo
 * produce. La galería enseña treinta y seis fichas a la vez y ninguna necesita
 * el árbol entero para dibujarse; cargarlos todos para pintar una rejilla de
 * tarjetas es trabajo tirado, y además obligaría a mantener el documento y su
 * resumen sincronizados a mano.
 *
 * La fábrica devuelve un `SiteDocumentV3` **del modelo canónico**: la plantilla
 * no estrena formato ni renderer, materializa el mismo documento que produce el
 * editor. Si algo de una plantilla no se puede editar después, es que está mal
 * construida.
 */

export const TEMPLATE_CATEGORIES = [
  'restaurante', 'boutique', 'estudio-creativo', 'producto-digital', 'portafolio',
  'agencia', 'editorial', 'bienestar', 'evento',
] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export const TEMPLATE_CATEGORY_LABELS: Readonly<Record<TemplateCategory, string>> = {
  restaurante: 'Restaurante',
  boutique: 'Boutique',
  'estudio-creativo': 'Estudio creativo',
  'producto-digital': 'Producto digital',
  portafolio: 'Portafolio',
  agencia: 'Agencia',
  editorial: 'Editorial',
  bienestar: 'Bienestar',
  evento: 'Evento',
};

/** Cómo se ve. Son etiquetas de dirección artística, no de implementación. */
export const TEMPLATE_STYLE_TAGS = [
  'editorial', 'minimal', 'brutalista', 'calido', 'oscuro', 'luminoso',
  'tipografico', 'fotografico', 'geometrico', 'organico',
] as const;
export type TemplateStyleTag = (typeof TEMPLATE_STYLE_TAGS)[number];

/** Qué se puede tocar. Es lo que separa una página de un sitio vivo. */
export const TEMPLATE_INTERACTION_TAGS = [
  'carrusel', 'pestanas', 'acordeon', 'filtros', 'galeria', 'formulario',
  'linea-de-tiempo', 'comparador', 'ventana', 'contadores',
] as const;
export type TemplateInteractionTag = (typeof TEMPLATE_INTERACTION_TAGS)[number];

export interface TemplatePageSummary {
  title: string;
  slug: string;
  /** Para qué sirve la página, en una línea que el usuario entienda. */
  purpose: string;
}

export interface TemplateManifest {
  id: string;
  version: number;
  name: string;
  category: TemplateCategory;
  industry: string[];
  styleTags: TemplateStyleTag[];
  interactionTags: TemplateInteractionTag[];
  description: string;
  shortDescription: string;
  pages: TemplatePageSummary[];
  colorMode: 'light' | 'dark' | 'mixed';
  complexity: 'essential' | 'professional' | 'immersive';
  interactionLevel: 'calm' | 'dynamic' | 'immersive';
  featured: boolean;
  isNew: boolean;
  themePresetId?: string;
  /**
   * Cartel opcional de la ficha.
   *
   * La galería **no depende de él**: dibuja la plantilla con el renderer real a
   * partir del documento que produce la fábrica. Una captura guardada envejece
   * en cuanto se toca la plantilla y enseñaría algo que ya no es lo que el
   * usuario va a recibir, justo lo contrario del principio de preview fiel. El
   * campo se conserva para cuando haya carteles ilustrados de portada.
   */
  previewAsset?: string;
  mobilePreviewAsset?: string;
  /** El documento se construye al elegirla, no al listar la galería. */
  factory: () => SiteDocumentV3;
}

/** El número de páginas sale del manifiesto, no se escribe dos veces. */
export function pageCount(manifest: TemplateManifest): number {
  return manifest.pages.length;
}

// ── Huella estructural ──────────────────────────────────────────────────────

/**
 * Qué hace distinta a una plantilla.
 *
 * Se calcula **del documento y no del manifiesto**: una ficha puede prometer
 * originalidad y el árbol ser el de al lado con otros colores, que es
 * exactamente lo que hay que impedir. La huella mira la anatomía —qué páginas,
 * qué secuencia de secciones, qué hero, qué cabecera, qué pie, qué rejillas y
 * qué interacciones—, no el texto ni la paleta.
 */
export interface TemplateFingerprint {
  pages: number;
  /** Slugs en orden: dos sitios con las mismas páginas empiezan pareciéndose. */
  pageShape: string;
  /** Tipos de sección de la portada, en orden. Es la columna vertebral. */
  homeSequence: string;
  /** Anatomía del hero: qué nodos lleva dentro y en qué orden. */
  hero: string;
  header: string;
  footer: string;
  /** Rejillas y repartos usados, sin repetir. */
  gridPattern: string;
  interactions: string;
}

function typesOf(node: SiteNode, depth: number): string[] {
  if (depth === 0) return [node.type];
  return [node.type, ...nodeChildren(node).flatMap((child) => typesOf(child, depth - 1))];
}

/**
 * Tres niveles y no dos.
 *
 * Con dos, una cabecera se resumía en `section>container>row` y las cuatro
 * cabeceras de una categoría —una con la marca centrada entre enlaces, otra en
 * dos filas, otra con la reserva destacada— salían idénticas. La huella medía el
 * envoltorio en vez de la composición, que es justo lo que tiene que distinguir.
 */
const ANATOMY_DEPTH = 3;

function anatomy(node: SiteNode | undefined, depth = ANATOMY_DEPTH): string {
  return node ? typesOf(node, depth).join('>') : '—';
}

/** El papel de una sección: su `role`, y si no lo declara, su nombre. */
function sectionRole(section: SiteNode): string {
  return (section.role ?? section.variant ?? section.name).toLowerCase();
}

export function fingerprint(document: SiteDocumentV3): TemplateFingerprint {
  const home = document.pages.find((page) => page.home) ?? document.pages[0];
  const sections = home?.sections ?? [];
  const grids: string[] = [];
  const interactions: string[] = [];

  const walk = (node: SiteNode): void => {
    if (node.type === 'grid' || node.type === 'columns' || node.type === 'collection') {
      const shape = node.type === 'collection'
        ? `collection:${(node as { layout?: string }).layout ?? 'grid'}`
        : `${node.type}:${(node as { ratio?: string; columns?: unknown }).ratio ?? JSON.stringify((node as { columns?: unknown }).columns ?? null)}`;
      grids.push(shape);
    }
    if (['tabs', 'accordion', 'imageCarousel', 'slider', 'timeline', 'beforeAfter', 'modal', 'gallery', 'carousel'].includes(node.type)) {
      interactions.push(node.type);
    }
    for (const child of nodeChildren(node)) walk(child);
  };
  for (const page of document.pages) for (const section of page.sections) walk(section);

  return {
    pages: document.pages.length,
    pageShape: [...document.pages].sort((a, b) => a.order - b.order).map((page) => page.slug).join(','),
    homeSequence: sections.map(sectionRole).join('>'),
    hero: anatomy(sections.find((section) => sectionRole(section).includes('hero')) ?? sections[0]),
    header: anatomy(document.shell.header),
    footer: anatomy(document.shell.footer),
    gridPattern: [...new Set(grids)].sort().join('|') || '—',
    interactions: [...new Set(interactions)].sort().join('|') || '—',
  };
}

/**
 * Los cinco rasgos que **no pueden coincidir todos a la vez** entre dos
 * plantillas. Es la regla del encargo: mismo inicio, mismo hero, mismo tema,
 * misma navegación y mismas interacciones es la misma plantilla repintada.
 */
export interface TemplateIdentity {
  id: string;
  homeSequence: string;
  hero: string;
  themePresetId: string;
  header: string;
  interactions: string;
}

export function identityOf(manifest: TemplateManifest, document: SiteDocumentV3): TemplateIdentity {
  const print = fingerprint(document);
  return {
    id: manifest.id,
    homeSequence: print.homeSequence,
    hero: print.hero,
    themePresetId: manifest.themePresetId ?? document.templateId,
    header: print.header,
    interactions: print.interactions,
  };
}

export interface TemplateClash {
  a: string;
  b: string;
  reason: string;
}

/** Parejas que coinciden en los cinco rasgos: una de las dos sobra. */
export function findClashes(identities: readonly TemplateIdentity[]): TemplateClash[] {
  const clashes: TemplateClash[] = [];
  for (let i = 0; i < identities.length; i += 1) {
    for (let j = i + 1; j < identities.length; j += 1) {
      const a = identities[i]!;
      const b = identities[j]!;
      if (a.homeSequence === b.homeSequence && a.hero === b.hero && a.themePresetId === b.themePresetId
        && a.header === b.header && a.interactions === b.interactions) {
        clashes.push({ a: a.id, b: b.id, reason: 'misma portada, mismo hero, mismo tema, misma cabecera y mismas interacciones' });
      }
    }
  }
  return clashes;
}

/** Cuántas plantillas repiten un mismo hero. El encargo permite hasta cuatro. */
export function heroReuse(identities: readonly TemplateIdentity[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const identity of identities) counts[identity.hero] = (counts[identity.hero] ?? 0) + 1;
  return counts;
}

// ── Galería ─────────────────────────────────────────────────────────────────

export interface TemplateQuery {
  text?: string;
  category?: TemplateCategory | 'todas';
  style?: TemplateStyleTag;
  interaction?: TemplateInteractionTag;
  colorMode?: TemplateManifest['colorMode'];
  complexity?: TemplateManifest['complexity'];
  minPages?: number;
}

export type TemplateSort = 'destacadas' | 'nuevas' | 'nombre' | 'paginas' | 'interaccion';

const INTERACTION_ORDER: Record<TemplateManifest['interactionLevel'], number> = { calm: 0, dynamic: 1, immersive: 2 };

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Buscar mira lo que la ficha enseña: nombre, descripción, industria y etiquetas. */
export function matchesQuery(manifest: TemplateManifest, query: TemplateQuery): boolean {
  const { text, category, style, interaction, colorMode, complexity, minPages } = query;
  if (category && category !== 'todas' && manifest.category !== category) return false;
  if (style && !manifest.styleTags.includes(style)) return false;
  if (interaction && !manifest.interactionTags.includes(interaction)) return false;
  if (colorMode && manifest.colorMode !== colorMode) return false;
  if (complexity && manifest.complexity !== complexity) return false;
  if (minPages !== undefined && pageCount(manifest) < minPages) return false;
  if (!text?.trim()) return true;

  const haystack = normalize([
    manifest.name, manifest.description, manifest.shortDescription,
    ...manifest.industry, ...manifest.styleTags, ...manifest.interactionTags,
    TEMPLATE_CATEGORY_LABELS[manifest.category],
  ].join(' '));
  return normalize(text).split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

export function sortTemplates(manifests: readonly TemplateManifest[], sort: TemplateSort): TemplateManifest[] {
  const byName = (a: TemplateManifest, b: TemplateManifest) => a.name.localeCompare(b.name, 'es');
  const copy = [...manifests];
  switch (sort) {
    case 'nuevas': return copy.sort((a, b) => Number(b.isNew) - Number(a.isNew) || byName(a, b));
    case 'nombre': return copy.sort(byName);
    case 'paginas': return copy.sort((a, b) => pageCount(b) - pageCount(a) || byName(a, b));
    case 'interaccion':
      return copy.sort((a, b) => INTERACTION_ORDER[b.interactionLevel] - INTERACTION_ORDER[a.interactionLevel] || byName(a, b));
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || byName(a, b));
  }
}

export function searchTemplates(
  manifests: readonly TemplateManifest[],
  query: TemplateQuery = {},
  sort: TemplateSort = 'destacadas',
): TemplateManifest[] {
  return sortTemplates(manifests.filter((manifest) => matchesQuery(manifest, query)), sort);
}
