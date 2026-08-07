// Documento v3. Convive con el modelo anterior mientras el editor se traslada;
// ver docs/progress/BLOQUE-01-MODELO-V3.md.
import type { BorderStep } from './document/node-style.js';
// `SiteTheme` usa el ancho de contenedor, así que el tipo canónico entra en
// ámbito. Re-exportarlo abajo no lo declara localmente.
import type { ContainerWidth } from './document/nodes.js';

export {
  BACKGROUND_KINDS, BORDER_STEPS, BREAKPOINTS, COLOR_ROLES, FONT_ROLES, FONT_WEIGHTS,
  NODE_ALIGNMENTS, NODE_WIDTHS, RADIUS_STEPS, SHADOW_STEPS, SPACING_STEPS, TEXT_SIZES,
  CSS_UNITS, customDimension, dimensionToCss, isDimensionValue, radiusToken, spacingToken,
} from './document/node-style.js';
export type {
  BorderStep, Breakpoint, ColorRole, FontRole, FontWeight, NodeAlignment, NodeBackground, NodeBorder,
  NodeColor, NodeLayoutStyle,
  NodeSpacing, NodeStyle, NodeTypography, NodeWidth, ResponsiveOverride, ResponsiveOverrides,
  RadiusStep, ShadowStep, SpacingStep, TextSize, CssUnit, DimensionValue, RadiusValue, SpacingValue,
} from './document/node-style.js';

export {
  CONTENT_NODE_TYPES, INTERACTIVE_NODE_TYPES, MAX_NODE_DEPTH, NODE_TYPES, STRUCTURAL_NODE_TYPES,
  isContentNode, isInteractiveNode, isNodeType, isStructuralNode, nodeChildren,
  COLLECTION_FILTER_MODES, COLLECTION_LAYOUTS, COLUMN_RATIOS, CONTAINER_WIDTHS, MOBILE_BEHAVIOURS, NODE_IMAGE_FITS, NODE_IMAGE_RATIOS,
  STACK_ALIGNMENTS, STACK_DIRECTIONS, STACK_JUSTIFICATIONS,
  columnCountOf, ratioParts,
} from './document/nodes.js';
export type {
  ContentNode, ContentNodeType, InteractiveNode, InteractiveNodeType, NodeBase, NodeLink,
  NodeType, SiteNode, StructuralNode, StructuralNodeType,
  // Nodos de contenido uno a uno: quien compone un documento fuera del editor
  // —una plantilla de la biblioteca, una prueba— necesita nombrar el tipo exacto
  // que devuelve, no sólo la unión.
  BadgeNode, ButtonNode, FormNode, HeadingNode, IconNode, LinkNode, ListNode, ParagraphNode,
  QuoteNode, RichTextNode, SocialLinksNode, StatNode, VideoNode,
  AccordionItemNode, AccordionNode, BeforeAfterNode, CardNode, CarouselImage, ImageCarouselNode, ModalNode, SlideBehaviour, SlideNode, SliderNode, TimelineItemNode, TimelineNode, TimelineVariant, CollectionCategory, CollectionFilterMode, CollectionFilters, CollectionLayout, CollectionNode, TabNode, TabsNode, ColumnNode, ColumnRatio, ColumnsNode, ContainerNode, ContainerWidth, GridColumnCounts, GridNode,
  GroupNode, ImageNode, MobileBehaviour, NodeImageFit, NodeImageRatio, SectionNode,
  StackAlignment, StackDirection, StackJustification, StackNode,
} from './document/nodes.js';
export { SITE_DOCUMENT_VERSION, isSiteDocumentV3 } from './document/site-document.js';
export type {
  PageDocument, PageNavigation, PageShellConfig, SiteAsset, SiteDocumentV3, SiteSeo, SiteSettings, SiteShell,
} from './document/site-document.js';
export {
  CONTRAST_AA, CONTRAST_AA_LARGE, FOREGROUND_DARK, FOREGROUND_LIGHT,
  contrastRatio, ensureContrast, ensureContrastAgainst, meetsContrast, mixColors, mixWeighted,
  parseColor, readableForeground, relativeLuminance,
} from './document/contrast.js';
export type { Rgb } from './document/contrast.js';
export { VALIDATION_CODES, validateSiteDocument, validationErrors } from './document/validate.js';
export type { ValidationCode, ValidationIssue, ValidationResult } from './document/validate.js';
export {
  NODE_OP_ERROR_CODES, allowedChildTypes, canContain, canMove, cloneWithNewIds, deletePage, deleteNode, duplicateNode,
  findNodeById, findParent, findPageContainingNode, getNodeDepth, getNodePath, insertAfter, insertBefore,
  addAccordionItem, addCarouselImage, addSlide, addTab, duplicateCarouselImage, moveCarouselImage, removeCarouselImage, removeSlide, updateCarouselImage, updateSlideBehaviour, duplicateCollectionItem, insertChild, insertCollectionItem, insertPage, insertSection, liftShellFromHome, moveCollectionItem, removeCollectionItem, updateCollection,
  addCollectionCategory, moveCollectionCategory, removeCollectionCategory, renameCollectionCategory, setCardCategories, updateCollectionFilters, moveNode, moveSection, moveSectionToPage, reorderPages,
  movePanel, removePanel, renamePanel, replaceNode, setHomePage, setTabDisabled, updateAccordion, updateTabs, setPageNavigation, setPageSlug, updateDocument, updateNodeContent, updateNodeStyle,
  updateImageNode, updatePage, updateShell, updateTheme,
} from './document/node-ops.js';
export type { AccordionPatch, CarouselImagePatch, CollectionFiltersPatch, CollectionPatch, SlideBehaviourPatch, ImageNodePatch, TabsPatch, NodeLocation, NodeOpError, NodeOpErrorCode, NodeOpResult } from './document/node-ops.js';

// Rutas, navegación derivada e integridad de enlaces del sitio multipágina.
export {
  RESERVED_SLUGS, brokenLinks, hrefKind, isValidSlug, normalizeSlug, pageBySlug, resolveLink,
  siteLinks, siteNavigation, slugify, uniquePageSlug,
} from './document/page-routing.js';
export type { BrokenLink, NavigationEntry, SiteLink } from './document/page-routing.js';
export { migrateToSiteDocument, sectionContainerId } from './document/migrate.js';
export type { MigrationResult, MigrationWarning } from './document/migrate.js';

// Puente temporal con el canvas del modelo anterior: proyección de sólo lectura
// y mapa de bindings. Se retira cuando el editor hable en nodos.
export {
  DEFAULT_BLOCK_STYLE, blockStyleFromNode, focalFromImagePosition, imageFieldsFromBlockStyle,
  imagePositionFromFocal, legacyLinkOf, nodeLinkFromLegacy, nodeStyleFromBlockStyle,
} from './document/legacy-style.js';
export { LEGACY_EDITABLE_FIELDS, assetSizeOf, projectLegacyCanvas, sectionContentNode, slotKey } from './document/legacy-projection.js';
export type {
  LegacyBlockBinding, LegacyCanvasProjection, LegacyEditableField, LegacyNodeTarget,
  LegacySectionBinding, LegacyShellProjection, LegacySlotBinding, LegacyTextTarget,
} from './document/legacy-projection.js';
export { ACTION_SEPARATOR, applyLegacyBlockPatch } from './document/legacy-bindings.js';
export type { LegacyBlockPatch } from './document/legacy-bindings.js';
export {
  CUSTOM_RATIO_MAX, CUSTOM_RATIO_MIN, IMAGE_RATIO_VALUES, clamp, imageAltAttribute, imageAspectRatio,
  imageDistorts, imageNeedsAlt, imageObjectFit, imageObjectPosition, imageOpacity, imagePresentation,
} from './document/image-presentation.js';
export type { ImagePresentation } from './document/image-presentation.js';
export {
  ALL_CATEGORIES, cardMatchesCategory, cardMatchesQuery, cardSearchText, categoryCounts,
  hasVisibleFilters, normalizeText, visibleCards,
} from './document/collection-filtering.js';
export type { CollectionFilterState } from './document/collection-filtering.js';
export { createNode, createSectionNode } from './document/node-factory.js';
export type { NodeSeed, SectionSeed } from './document/node-factory.js';

export { MEDIA_SOURCES } from './media.js';
export type { MediaAsset, MediaSource } from './media.js';
export { CONTENT_PACK_ASSET_KINDS, contentPackAssetId } from './content-pack.js';
export type { ContentPack, ContentPackAsset, ContentPackAssetKind, ContentPackSlot } from './content-pack.js';
export { ROLE_BLOCK_TYPE, VARIANT_CONTRACTS, missingRoles, resolvedDecor, variantContract, variantsForSection } from './variant-contract.js';
export type { VariantContract } from './variant-contract.js';
export {
  DECOR_INTENSITIES, DECOR_INTENSITY_LABELS, DECOR_KINDS, DECOR_KIND_LABELS, DECOR_SLOTS, DECOR_SLOT_LABELS,
  isDecorIntensity, isDecorKind, isDecorSlot,
} from './decoration.js';
export type { DecorIntensity, DecorKind, DecorSlot, SectionDecor } from './decoration.js';
export { BLOCK_ROLES, HERO_VARIANTS, NAVBAR_VARIANTS, SECTION_VARIANTS } from './visual.js';
export type { AboutVariant, BlockRole, HeroVariant, NavbarVariant, SectionVariant } from './visual.js';

import type { BlockRole, SectionVariant } from './visual.js';
import type { SectionDecor } from './decoration.js';

export const BLOCK_TYPES = [
  'heading',
  'subheading',
  'text',
  'image',
  'button',
  'button-group',
  'card',
  'icon',
  'badge',
  'list',
  'divider',
  'spacer',
  'container',
  'columns',
  'gallery',
] as const;

export const SECTION_TYPES = [
  'header',
  'hero',
  'benefits',
  'about',
  'services',
  'products',
  'features',
  'gallery',
  'testimonials',
  'cta',
  'pricing',
  'faq',
  'contact',
  'footer',
] as const;

export const TEMPLATE_IDS = [
  'glass',
  'clay',
  'minimal',
  'maximal',
  'brutal',
  'liquid',
  'bento',
  'spatial',
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];
export type SectionType = (typeof SECTION_TYPES)[number];
export type TemplateId = (typeof TEMPLATE_IDS)[number];
export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
export type TextAlignment = 'left' | 'center' | 'right';
export type BlockSize = 'small' | 'medium' | 'large';
export type BlockWidth = 'content' | 'full';
export type SiteFont = 'Inter' | 'Manrope' | 'Georgia' | 'Space Grotesk';
export type ButtonStyle = 'rounded' | 'pill' | 'square';
export type ShadowStyle = 'none' | 'soft' | 'strong';
export type SpacingScale = 'compact' | 'comfortable' | 'airy';
export type SurfaceStyle = 'flat' | 'soft' | 'raised' | 'glass';
export type ImageFit = 'cover' | 'contain';
export type ImagePosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';
export type ImageAspectRatio = '16:9' | '4:3' | '1:1' | '3:4' | 'free';
export type ImageShadow = 'none' | 'soft' | 'strong';
export type GalleryColumns = 2 | 3 | 4;

export interface BlockStyle {
  alignment: TextAlignment;
  textColor: string;
  backgroundColor: string;
  size: BlockSize;
  padding: number;
  margin: number;
  border: boolean;
  radius: number;
  width: BlockWidth;
  link: string;
  alt: string;
  bold: boolean;
  italic: boolean;
  imageFit: ImageFit;
  imagePosition: ImagePosition;
  imageAspectRatio: ImageAspectRatio;
  imageShadow: ImageShadow;
}

/**
 * Pilas tipográficas completas.
 *
 * `font-family: Manrope` a secas cae al valor inicial del navegador —una serif—
 * cuando la fuente no está instalada, y el proyecto no carga ninguna webfont. Sin
 * esta cadena, tres de cada cuatro plantillas perdían su carácter tipográfico.
 * Cuando se incorporen los archivos woff2, el primer nombre de cada pila los
 * tomará sin más cambios.
 */
export const FONT_STACKS: Readonly<Record<SiteFont, string>> = {
  Inter: 'Inter, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  Manrope: 'Manrope, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  Georgia: 'Georgia, "Times New Roman", Times, serif',
  'Space Grotesk': '"Space Grotesk", "Segoe UI Variable Display", "Segoe UI", system-ui, Arial, sans-serif',
};

export function fontStack(font: SiteFont): string {
  return FONT_STACKS[font] ?? FONT_STACKS.Inter;
}

export interface SiteTheme {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  font: SiteFont;
  headingFont?: SiteFont;
  bodyFont?: SiteFont;
  scale?: number;
  radius: number;
  buttonStyle: ButtonStyle;
  shadow: ShadowStyle;
  spacing: SpacingScale;
  containerWidth?: ContainerWidth;
  surface?: SurfaceStyle;
  border?: BorderStep;
}

interface ContentBlockBase {
  id: string;
  type: BlockType;
  content: string;
  style: BlockStyle;
  role?: BlockRole;
  slots?: ContentBlock[][];
}

export interface BlockImage extends ContentBlockBase {
  type: 'image';
  assetId: string | null;
  assetWidth: number;
  assetHeight: number;
}

export interface BlockGallery extends ContentBlockBase {
  type: 'gallery';
  assetIds: string[];
  columns: GalleryColumns;
}

/**
 * La tarjeta dibuja tres textos, así que declara los tres.
 *
 * Antes sólo `content` era editable y el antetítulo y el cuerpo estaban escritos
 * en la plantilla del renderer: todas las tarjetas del producto compartían la
 * misma frase, que es justo lo que el criterio de salida de V4 prohíbe.
 */
export interface BlockCard extends ContentBlockBase {
  type: 'card';
  eyebrow: string;
  body: string;
}

export interface BlockStandard extends ContentBlockBase {
  type: Exclude<BlockType, 'image' | 'gallery' | 'card'>;
}

export type ContentBlock = BlockImage | BlockGallery | BlockCard | BlockStandard;

export interface SiteSection {
  id: string;
  name: string;
  type: SectionType;
  variant?: SectionVariant;
  /** Adornos elegidos por el usuario en las ranuras que la variante reserva. */
  decor?: SectionDecor[];
  blocks: ContentBlock[];
}

export interface SitePage {
  id: string;
  name: string;
  slug: string;
  sections: SiteSection[];
}

export interface Site {
  id: string;
  name: string;
  schemaVersion: 6;
  templateId: TemplateId;
  theme: SiteTheme;
  homePageId: string;
  pages: SitePage[];
  updatedAt: string;
}
