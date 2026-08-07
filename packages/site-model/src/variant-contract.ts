import { HERO_VARIANTS, NAVBAR_VARIANTS, type BlockRole, type SectionVariant } from './visual.js';
import type { DecorSlot, SectionDecor } from './decoration.js';
import type { BlockType, SectionType } from './index.js';

/**
 * Una variante es una composición, no una paleta: declara qué papeles coloca y
 * dónde. El contrato existe para que el editor sepa qué le falta a una sección
 * antes de dibujarla con huecos, y para que una variante nueva no se pueda
 * declarar sin decir qué necesita.
 */
export interface VariantContract {
  variant: SectionVariant;
  section: SectionType;
  label: string;
  /** Sin estos papeles la composición queda incompleta y se ve rota. */
  required: readonly BlockRole[];
  /** Estos enriquecen la composición; su ausencia no deja huecos. */
  optional: readonly BlockRole[];
  /** Papeles que esta variante coloca pero no dibuja, por decisión de diseño. */
  ignored?: readonly BlockRole[];
  /** Capas de adorno que la composición reserva; el usuario elige qué va en ellas. */
  decorSlots?: readonly DecorSlot[];
  /** Adornos con los que la variante nace, antes de que el usuario toque nada. */
  defaultDecor?: readonly SectionDecor[];
}

const HERO_CORE: readonly BlockRole[] = ['title', 'body', 'actions'];

function hero(
  variant: (typeof HERO_VARIANTS)[number],
  label: string,
  extra: {
    required?: readonly BlockRole[];
    optional?: readonly BlockRole[];
    ignored?: readonly BlockRole[];
    decorSlots?: readonly DecorSlot[];
    defaultDecor?: readonly SectionDecor[];
  } = {},
): VariantContract {
  return {
    variant,
    section: 'hero',
    label,
    required: [...HERO_CORE, ...(extra.required ?? [])],
    optional: extra.optional ?? [],
    ...(extra.ignored ? { ignored: extra.ignored } : {}),
    ...(extra.decorSlots ? { decorSlots: extra.decorSlots } : {}),
    ...(extra.defaultDecor ? { defaultDecor: extra.defaultDecor } : {}),
  };
}

function navbar(variant: (typeof NAVBAR_VARIANTS)[number], label: string): VariantContract {
  return { variant, section: 'header', label, required: ['brand'], optional: ['navigation', 'action'] };
}

/** Secciones posteriores al primer viewport: título más una repetición de piezas. */
function listing(
  variant: SectionVariant,
  section: SectionType,
  label: string,
  repeated: BlockRole,
  extra: { optional?: readonly BlockRole[]; decorSlots?: readonly DecorSlot[]; defaultDecor?: readonly SectionDecor[] } = {},
): VariantContract {
  return {
    variant,
    section,
    label,
    required: ['title', repeated],
    optional: ['eyebrow', 'body', ...(extra.optional ?? [])],
    ...(extra.decorSlots ? { decorSlots: extra.decorSlots } : {}),
    ...(extra.defaultDecor ? { defaultDecor: extra.defaultDecor } : {}),
  };
}

export const VARIANT_CONTRACTS: readonly VariantContract[] = [
  navbar('navbar-simple', 'Navegación simple'),
  navbar('navbar-editorial', 'Navegación editorial'),
  navbar('navbar-dark', 'Navegación oscura'),
  navbar('navbar-restaurant', 'Navegación gastronómica'),

  hero('hero-restaurant', 'Hero gastronómico', {
    decorSlots: ['behind-media', 'edge'],
    defaultDecor: [{ slot: 'behind-media', kind: 'blob', intensity: 'bold' }, { slot: 'edge', kind: 'texture', intensity: 'medium' }],
    required: ['media'],
    optional: ['eyebrow', 'title-accent', 'social-proof', 'seal'],
  }),
  hero('hero-split-image', 'Hero dividido', {
    decorSlots: ['behind-media'],
    required: ['media'],
    optional: ['eyebrow', 'title-accent', 'social-proof', 'seal'],
  }),
  hero('hero-editorial', 'Hero editorial', {
    decorSlots: ['behind-content'],
    optional: ['eyebrow', 'title-accent', 'media', 'social-proof'],
    ignored: ['seal'],
  }),
  hero('hero-dark-glow', 'Hero oscuro con halo', {
    decorSlots: ['behind-content', 'edge'],
    defaultDecor: [{ slot: 'behind-content', kind: 'glow', intensity: 'bold' }],
    optional: ['eyebrow', 'title-accent', 'media', 'social-proof'],
    ignored: ['seal'],
  }),
  hero('hero-product-dashboard', 'Hero de producto', {
    decorSlots: ['behind-content'],
    defaultDecor: [{ slot: 'behind-content', kind: 'beam', intensity: 'subtle' }],
    required: ['media'],
    optional: ['eyebrow', 'title-accent', 'social-proof'],
    ignored: ['seal'],
  }),
  hero('hero-fashion', 'Hero de moda', {
    decorSlots: ['edge'],
    required: ['media'],
    optional: ['eyebrow', 'title-accent', 'social-proof', 'seal'],
  }),
  hero('hero-centered', 'Hero centrado', {
    decorSlots: ['behind-content'],
    defaultDecor: [{ slot: 'behind-content', kind: 'ring', intensity: 'subtle' }],
    optional: ['eyebrow', 'title-accent', 'media', 'social-proof'],
    ignored: ['seal'],
  }),
  hero('hero-full-bleed', 'Hero a sangre', {
    decorSlots: ['edge'],
    required: ['media'],
    optional: ['eyebrow', 'title-accent', 'social-proof', 'seal'],
  }),

  listing('benefits-cards', 'benefits', 'Beneficios en tarjetas', 'item', {
    decorSlots: ['behind-content'],
    optional: ['icon'],
  }),
  listing('benefits-rows', 'benefits', 'Beneficios en filas', 'item', { optional: ['icon'] }),

  /**
   * La pausa oscura del recorrido. Las piezas repetidas son cifras, no tarjetas
   * de contenido: por eso `item` es opcional y la sección se sostiene sin ellas.
   */
  {
    variant: 'story-dark',
    section: 'about',
    label: 'Relato en oscuro',
    required: ['title', 'body'],
    optional: ['eyebrow', 'item', 'actions'],
    decorSlots: ['behind-content', 'edge'],
    defaultDecor: [
      { slot: 'behind-content', kind: 'glow', intensity: 'subtle' },
      { slot: 'edge', kind: 'texture', intensity: 'medium' },
    ],
  },

  listing('testimonials-quotes', 'testimonials', 'Testimonios en citas', 'quote', {
    decorSlots: ['behind-content'],
    defaultDecor: [{ slot: 'behind-content', kind: 'texture', intensity: 'subtle' }],
  }),
  listing('testimonials-feature', 'testimonials', 'Testimonio destacado', 'quote'),

  {
    variant: 'cta-banner',
    section: 'cta',
    label: 'CTA en banda',
    required: ['title', 'actions'],
    optional: ['eyebrow', 'body'],
    decorSlots: ['behind-content'],
    defaultDecor: [{ slot: 'behind-content', kind: 'blob', intensity: 'subtle' }],
  },
  {
    variant: 'cta-split',
    section: 'cta',
    label: 'CTA dividido',
    required: ['title', 'actions'],
    optional: ['eyebrow', 'body'],
  },

  {
    variant: 'contact-split',
    section: 'contact',
    label: 'Contacto dividido',
    required: ['title'],
    optional: ['eyebrow', 'body', 'detail', 'actions'],
  },
  {
    variant: 'contact-centered',
    section: 'contact',
    label: 'Contacto centrado',
    required: ['title'],
    optional: ['eyebrow', 'body', 'detail', 'actions'],
  },

  listing('menu-list', 'products', 'Carta tipográfica', 'item', {
    decorSlots: ['edge'],
  }),
  {
    variant: 'footer-editorial',
    section: 'footer',
    label: 'Footer editorial',
    required: ['brand'],
    /** `detail` sostiene la columna práctica: horario, dirección y contacto. */
    optional: ['body', 'navigation', 'detail', 'action'],
  },
];

const BY_VARIANT: ReadonlyMap<SectionVariant, VariantContract> = new Map(
  VARIANT_CONTRACTS.map((contract) => [contract.variant, contract] as const),
);

export function variantContract(variant: SectionVariant): VariantContract | undefined {
  return BY_VARIANT.get(variant);
}

export function variantsForSection(section: SectionType): readonly VariantContract[] {
  return VARIANT_CONTRACTS.filter((contract) => contract.section === section);
}

/**
 * Adornos efectivos de una sección: los que el usuario eligió, o los que la
 * variante trae de fábrica. Se descartan los que apuntan a una ranura que la
 * variante actual no reserva, de modo que cambiar de variante nunca deja un
 * adorno huérfano flotando.
 */
export function resolvedDecor(
  variant: SectionVariant | undefined,
  chosen: readonly SectionDecor[] | undefined,
): readonly SectionDecor[] {
  if (!variant) return [];
  const contract = BY_VARIANT.get(variant);
  const slots = contract?.decorSlots;
  if (!slots?.length) return [];
  const source = chosen?.length ? chosen : contract?.defaultDecor ?? [];
  return slots
    .map((slot) => source.find((decor) => decor.slot === slot))
    .filter((decor): decor is SectionDecor => Boolean(decor) && decor!.kind !== 'none');
}

/** Papeles que la variante espera y la sección no trae. Vacío significa completa. */
export function missingRoles(variant: SectionVariant, present: readonly (BlockRole | undefined)[]): readonly BlockRole[] {
  const contract = BY_VARIANT.get(variant);
  if (!contract) return [];
  const found = new Set(present.filter((role): role is BlockRole => Boolean(role)));
  return contract.required.filter((role) => !found.has(role));
}

/** Tipo de bloque que corresponde a cada papel, para completar una sección incompleta. */
export const ROLE_BLOCK_TYPE: Readonly<Record<BlockRole, BlockType>> = {
  brand: 'heading',
  navigation: 'text',
  action: 'button',
  eyebrow: 'badge',
  title: 'heading',
  'title-accent': 'heading',
  body: 'text',
  actions: 'button-group',
  media: 'image',
  'social-proof': 'text',
  seal: 'badge',
  item: 'card',
  quote: 'card',
  detail: 'text',
  icon: 'icon',
};
