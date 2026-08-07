export const HERO_VARIANTS = [
  'hero-split-image',
  'hero-editorial',
  'hero-dark-glow',
  'hero-product-dashboard',
  'hero-fashion',
  'hero-restaurant',
  'hero-centered',
  'hero-full-bleed',
] as const;

export const NAVBAR_VARIANTS = [
  'navbar-simple',
  'navbar-editorial',
  'navbar-dark',
  'navbar-restaurant',
] as const;

export const BENEFITS_VARIANTS = ['benefits-cards', 'benefits-rows'] as const;

/**
 * `story-dark` invierte el color de la página dentro de su propia sección. Es la
 * pausa oscura entre secciones claras: da respiro al recorrido y sostiene el
 * relato del sitio sin depender de fotografía.
 */
export const ABOUT_VARIANTS = ['story-dark'] as const;

export const TESTIMONIALS_VARIANTS = ['testimonials-quotes', 'testimonials-feature'] as const;

export const CTA_VARIANTS = ['cta-banner', 'cta-split'] as const;

export const CONTACT_VARIANTS = ['contact-split', 'contact-centered'] as const;

export const FOOTER_VARIANTS = ['footer-editorial'] as const;

/** `menu-list` no necesita fotografía: es una carta tipográfica con precios. */
export const PRODUCTS_VARIANTS = ['menu-list'] as const;

export const SECTION_VARIANTS = [
  ...HERO_VARIANTS,
  ...NAVBAR_VARIANTS,
  ...BENEFITS_VARIANTS,
  ...ABOUT_VARIANTS,
  ...TESTIMONIALS_VARIANTS,
  ...CTA_VARIANTS,
  ...CONTACT_VARIANTS,
  ...FOOTER_VARIANTS,
  ...PRODUCTS_VARIANTS,
] as const;

export const BLOCK_ROLES = [
  'brand',
  'navigation',
  'action',
  'eyebrow',
  'title',
  'title-accent',
  'body',
  'actions',
  'media',
  'social-proof',
  'seal',
  // Papeles de las secciones posteriores al primer viewport.
  'item',
  'quote',
  'detail',
  /**
   * Marca de una pieza repetida. Va emparejado con el `item` que le sigue en el
   * orden de la sección, de modo que la composición pueda colocarlos juntos sin
   * que el modelo tenga que anidar un icono dentro de una tarjeta.
   */
  'icon',
] as const;

export type HeroVariant = (typeof HERO_VARIANTS)[number];
export type NavbarVariant = (typeof NAVBAR_VARIANTS)[number];
export type BenefitsVariant = (typeof BENEFITS_VARIANTS)[number];
export type AboutVariant = (typeof ABOUT_VARIANTS)[number];
export type TestimonialsVariant = (typeof TESTIMONIALS_VARIANTS)[number];
export type CtaVariant = (typeof CTA_VARIANTS)[number];
export type ContactVariant = (typeof CONTACT_VARIANTS)[number];
export type FooterVariant = (typeof FOOTER_VARIANTS)[number];
export type ProductsVariant = (typeof PRODUCTS_VARIANTS)[number];
export type SectionVariant = (typeof SECTION_VARIANTS)[number];
export type BlockRole = (typeof BLOCK_ROLES)[number];
