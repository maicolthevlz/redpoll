import type { SectionDecor } from '../decoration.js';
import type { NodeStyle, ResponsiveOverrides, SpacingStep } from './node-style.js';

/**
 * Árbol de nodos del documento v3.
 *
 * Es un árbol anidado y tipado por unión discriminada, no un grafo de
 * referencias por id: un documento se serializa a JSON y se recorre sin
 * resolver punteros. Los nodos estructurales tienen hijos; los de contenido son
 * hojas. Esa separación es lo que hace que la profundidad sea acotable y que un
 * nodo nunca pueda contener a su propio ancestro.
 */

/** Un nodo estructural no puede anidarse más allá de este límite. */
export const MAX_NODE_DEPTH = 6;

export const STRUCTURAL_NODE_TYPES = [
  'section',
  'container',
  'stack',
  'row',
  'grid',
  'columns',
  'column',
  'card',
  'collection',
  'tab',
  'accordionItem',
  'timelineItem',
  'slide',
  'group',
] as const;

export const CONTENT_NODE_TYPES = [
  'heading',
  'paragraph',
  'richText',
  'image',
  'button',
  'link',
  'icon',
  'badge',
  'list',
  'quote',
  'stat',
  'socialLinks',
  'video',
  'form',
] as const;

/** Reservados para bloques interactivos; el modelo los admite, el renderer aún no. */
export const INTERACTIVE_NODE_TYPES = [
  'carousel',
  'gallery',
  'tabs',
  'accordion',
  'modal',
  'beforeAfter',
  'timeline',
  'imageCarousel',
  'slider',
] as const;

export const NODE_TYPES = [...STRUCTURAL_NODE_TYPES, ...CONTENT_NODE_TYPES, ...INTERACTIVE_NODE_TYPES] as const;

export type StructuralNodeType = (typeof STRUCTURAL_NODE_TYPES)[number];
export type ContentNodeType = (typeof CONTENT_NODE_TYPES)[number];
export type InteractiveNodeType = (typeof INTERACTIVE_NODE_TYPES)[number];
export type NodeType = (typeof NODE_TYPES)[number];

export interface NodeBase {
  id: string;
  type: NodeType;
  /** Nombre legible para el editor; no se muestra en el sitio. */
  name: string;
  style?: NodeStyle;
  hidden?: boolean;
  responsive?: ResponsiveOverrides;
  /** Papel visual dentro de la composición de su ancestro. */
  role?: string;
  /** Variante de composición, cuando el nodo la admite. */
  variant?: string;
}

// ── Layouts ─────────────────────────────────────────────────────────────────

/**
 * Anchos de contenido, de menos a más. Cerrado a propósito: el usuario elige
 * entre medidas que sabemos componer en los tres tamaños de pantalla, no escribe
 * un `max-width`. `wide` es un escalón real entre lo contenido y el borde a
 * borde; «standard» no existe porque sería otro nombre para `contained`.
 */
export const CONTAINER_WIDTHS = ['narrow', 'contained', 'wide', 'full'] as const;
export const STACK_DIRECTIONS = ['vertical', 'horizontal'] as const;
export const STACK_ALIGNMENTS = ['start', 'center', 'end', 'stretch'] as const;
export const STACK_JUSTIFICATIONS = ['start', 'center', 'end', 'between', 'around'] as const;
/** Qué hace en móvil una composición pensada en horizontal. */
export const MOBILE_BEHAVIOURS = ['stack', 'wrap', 'keep'] as const;

/**
 * Proporciones cerradas. No se guardan porcentajes arbitrarios: un reparto libre
 * produce columnas ilegibles y no sobrevive al cambio de plantilla.
 */
export const COLUMN_RATIOS = [
  '50-50', '60-40', '40-60', '70-30', '30-70',
  '33-33-33', '50-25-25', '25-25-50',
  '25-25-25-25',
] as const;

export type ContainerWidth = (typeof CONTAINER_WIDTHS)[number];
export type StackDirection = (typeof STACK_DIRECTIONS)[number];
export type StackAlignment = (typeof STACK_ALIGNMENTS)[number];
export type StackJustification = (typeof STACK_JUSTIFICATIONS)[number];
export type MobileBehaviour = (typeof MOBILE_BEHAVIOURS)[number];
export type ColumnRatio = (typeof COLUMN_RATIOS)[number];

/** Cuántas columnas admite cada ancho. Fuera de rango el contenido se corta. */
export interface GridColumnCounts {
  mobile: 1 | 2;
  tablet: 1 | 2 | 3;
  desktop: 1 | 2 | 3 | 4;
}

export function columnCountOf(ratio: ColumnRatio): number {
  return ratio.split('-').length;
}

export function ratioParts(ratio: ColumnRatio): number[] {
  return ratio.split('-').map((part) => Number(part));
}

interface StructuralBase extends NodeBase {
  children: SiteNode[];
}

/** Región semántica de una página. Sólo existe en la raíz. */
export interface SectionNode extends StructuralBase {
  type: 'section';
  /** Destino de enlaces internos; se emite como `id` del `<section>`. */
  anchor?: string;
  /**
   * Adornos elegidos en las ranuras que reserva la variante.
   *
   * Vive en el nodo `section` y no en su estilo porque no es una propiedad
   * visual libre: la variante decide las ranuras y el usuario sólo elige tipo e
   * intensidad dentro de ellas. Sin este campo, hacer de v3 la fuente de verdad
   * borraría en la primera migración los adornos que el usuario ya había puesto.
   */
  decor?: SectionDecor[];
}

export interface ContainerNode extends StructuralBase {
  type: 'container';
  /** Ausente equivale a `contained`, que es el ancho estándar del sitio. */
  width?: ContainerWidth;
}

/**
 * `row` es un preset de `stack` en horizontal, no un nodo con comportamiento
 * propio: mantener dos tipos con la misma implementación sería duplicación. Se
 * conserva como tipo porque la migración ya emite `row` para los grupos de
 * botones y porque nombra mejor la intención en el editor.
 */
export interface StackNode extends StructuralBase {
  type: 'stack' | 'row';
  direction?: StackDirection;
  align?: StackAlignment;
  justify?: StackJustification;
  wrap?: boolean;
  reverse?: boolean;
  /** Qué ocurre en móvil cuando la dirección es horizontal. */
  mobile?: MobileBehaviour;
}

export interface GridNode extends StructuralBase {
  type: 'grid';
  columns?: GridColumnCounts;
  align?: StackAlignment;
}

export interface ColumnsNode extends StructuralBase {
  type: 'columns';
  ratio?: ColumnRatio;
  align?: StackAlignment;
  mobile?: MobileBehaviour;
  reverseOnMobile?: boolean;
}

export interface ColumnNode extends StructuralBase {
  type: 'column';
  align?: StackAlignment;
}

/**
 * Cómo se reparten las piezas de una colección. Cerrado a propósito: el usuario
 * elige entre disposiciones que sabemos dibujar en los tres anchos, no escribe
 * una rejilla a mano.
 *
 * `carousel` está declarado y **todavía no se dibuja**: el bloque que lo
 * implemente ya tendrá dónde guardarlo, y hasta entonces cae a `horizontal`,
 * que es lo más parecido que sí existe.
 */
export const COLLECTION_LAYOUTS = ['list', 'grid', 'horizontal', 'featured', 'carousel'] as const;
export type CollectionLayout = (typeof COLLECTION_LAYOUTS)[number];

/**
 * Un conjunto de piezas equivalentes con una disposición común.
 *
 * Existe porque tres tarjetas sueltas en una sección son tres nodos sin
 * relación: no se pueden reordenar como grupo, ni cambiarles el reparto a la
 * vez, ni saber que forman una serie. La colección declara **el layout y el
 * estilo del conjunto**; cada tarjeta declara lo suyo y puede sobrescribirlo.
 */
export interface CollectionNode extends StructuralBase {
  type: 'collection';
  layout: CollectionLayout;
  /** Columnas cuando el layout es `grid`; fuera de ahí no significa nada. */
  columns?: 2 | 3 | 4;
  /**
   * Cuántas piezas van destacadas en `featured`. Una es lo habitual: la primera
   * manda y el resto acompaña.
   */
  featuredCount?: number;
  /** Cómo se recorta la serie al mirarla. Ausente es una serie sin filtrar. */
  filters?: CollectionFilters;
}

/**
 * Cómo se presentan los filtros de una colección.
 *
 * `chips` y `tabs` son la misma decisión con dos aspectos: qué categoría se
 * mira. Se distinguen porque en una carta de restaurante las secciones piden
 * pestañas y en un catálogo las etiquetas piden chips, y el usuario elige por
 * aspecto, no por semántica.
 */
export const COLLECTION_FILTER_MODES = ['none', 'chips', 'tabs'] as const;
export type CollectionFilterMode = (typeof COLLECTION_FILTER_MODES)[number];

/**
 * Una categoría de la serie.
 *
 * Tiene identificador propio y estable **porque la etiqueta se edita**: si las
 * tarjetas se agruparan por el texto, renombrar «Entrantes» a «Para empezar»
 * dejaría huérfana a media carta.
 */
export interface CollectionCategory {
  id: string;
  label: string;
}

export interface CollectionFilters {
  mode: CollectionFilterMode;
  categories: CollectionCategory[];
  /** Buscador local sobre el texto que las piezas ya enseñan. */
  search?: boolean;
  /** Etiqueta de la opción que no recorta nada. Por defecto, «Todo». */
  allLabel?: string;
}

export interface CardNode extends StructuralBase {
  type: 'card';
  /**
   * Vertical apila imagen sobre texto; horizontal los pone en fila. Es la
   * decisión que más cambia una tarjeta, y por eso vive en el nodo y no en un
   * estilo suelto.
   */
  orientation?: 'vertical' | 'horizontal';
  /** Realce al pasar por encima. `none` para las tarjetas que no son clicables. */
  hover?: 'none' | 'lift' | 'outline';
  /** Preset del que nació, para que el editor sepa qué está editando. */
  preset?: string;
  /**
   * A qué categorías de su colección pertenece, por identificador.
   *
   * Son varias y no una: un artículo puede ser a la vez «Guías» y «Novedades»,
   * y obligar a elegir una obligaría a duplicarlo. Fuera de una colección con
   * filtros no significa nada.
   */
  categories?: string[];
}

/**
 * Una pestaña: su etiqueta y el contenido del panel.
 *
 * El panel son nodos hijos, no un texto: dentro de una pestaña cabe lo mismo que
 * en cualquier otra parte del sitio, y eso es lo que la hace útil.
 */
export interface TabNode extends StructuralBase {
  type: 'tab';
  label: string;
  /** Una pestaña deshabilitada se ve y no se puede abrir. */
  disabled?: boolean;
}

/** Un ítem de acordeón: su título y el contenido que despliega. */
export interface AccordionItemNode extends StructuralBase {
  type: 'accordionItem';
  title: string;
}

/** Hito o paso dentro de una línea temporal. */
export interface TimelineItemNode extends StructuralBase {
  type: 'timelineItem';
  title: string;
  eyebrow?: string;
  date?: string;
}

export interface GroupNode extends StructuralBase {
  type: 'group';
}

export type StructuralNode =
  | SectionNode
  | ContainerNode
  | StackNode
  | GridNode
  | ColumnsNode
  | ColumnNode
  | CardNode
  | CollectionNode
  | TabNode
  | AccordionItemNode
  | TimelineItemNode
  | SlideNode
  | GroupNode;

export interface NodeLink {
  /** `page` resuelve contra los slugs del documento; `external` no se valida. */
  kind: 'none' | 'page' | 'external' | 'anchor';
  pageId?: string;
  href?: string;
  anchor?: string;
  newTab?: boolean;
}

export interface HeadingNode extends NodeBase {
  type: 'heading';
  text: string;
  /** Nivel semántico. La apariencia la decide el estilo, no el nivel. */
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface ParagraphNode extends NodeBase {
  type: 'paragraph';
  text: string;
}

/** Texto con marcas acotadas; nunca HTML libre. */
export interface RichTextNode extends NodeBase {
  type: 'richText';
  spans: readonly { text: string; bold?: boolean; italic?: boolean; link?: NodeLink }[];
}

/**
 * Cómo llena la imagen su caja y en qué proporción se recorta.
 * El prefijo `NODE_` evita chocar con los tipos homónimos del modelo anterior.
 */
export const NODE_IMAGE_FITS = ['cover', 'contain', 'fill'] as const;
/**
 * Proporciones cerradas. `original` respeta la de la fotografía y `custom` deja
 * elegir una dentro de límites: sin cerrar la lista, el usuario acabaría
 * pudiendo escribir cualquier CSS, que es justo lo que el modelo no admite.
 *
 * `3:4` y `free` se conservan porque ya hay documentos guardados con ellas.
 */
export const NODE_IMAGE_RATIOS = ['original', '1:1', '4:3', '3:2', '16:9', '9:16', '21:9', '3:4', 'free', 'custom'] as const;

export type NodeImageFit = (typeof NODE_IMAGE_FITS)[number];
export type NodeImageRatio = (typeof NODE_IMAGE_RATIOS)[number];

export interface ImageNode extends NodeBase {
  type: 'image';
  assetId: string | null;
  alt: string;
  /**
   * Punto de interés en porcentaje. Es lo que fija el encuadre al recortar, y
   * expresa las nueve posiciones del editor sin inventar un campo paralelo.
   */
  focalX?: number;
  focalY?: number;
  fit?: NodeImageFit;
  ratio?: NodeImageRatio;
  /** Proporción elegida a mano cuando `ratio` es `custom`, acotada al dibujar. */
  customRatio?: { width: number; height: number };
  /**
   * Pie de foto. Cuando existe, el renderer emite `figure`/`figcaption`: un
   * texto suelto debajo no está asociado a la imagen para quien no la ve.
   */
  caption?: string;
  /**
   * Imagen decorativa: no aporta información y se anuncia con `alt=""` para que
   * el lector de pantalla la salte. No es lo mismo que una imagen sin describir,
   * y por eso es una decisión explícita y no la ausencia de `alt`.
   */
  decorative?: boolean;
  /** Enlace opcional; el renderer envuelve la imagen sin perder el `figure`. */
  link?: NodeLink;
  /** Ancho máximo en píxeles. La imagen nunca pasa del ancho de su contenedor. */
  maxWidth?: number;
  /** Alto fijo en píxeles. Con `cover` recorta; con `contain` deja aire. */
  height?: number;
  /** Opacidad de 0 a 1, acotada al dibujar. */
  opacity?: number;
}

export interface ButtonNode extends NodeBase {
  type: 'button';
  label: string;
  link: NodeLink;
  emphasis: 'primary' | 'secondary' | 'ghost';
}

export interface LinkNode extends NodeBase {
  type: 'link';
  label: string;
  link: NodeLink;
}

export interface IconNode extends NodeBase {
  type: 'icon';
  /** Nombre del sistema de iconos, no un glifo suelto. */
  icon: string;
}

export interface BadgeNode extends NodeBase {
  type: 'badge';
  text: string;
}

export interface ListNode extends NodeBase {
  type: 'list';
  items: readonly string[];
  ordered?: boolean;
}

export interface QuoteNode extends NodeBase {
  type: 'quote';
  text: string;
  attribution?: string;
}

export interface StatNode extends NodeBase {
  type: 'stat';
  value: string;
  label: string;
}

export interface SocialLinksNode extends NodeBase {
  type: 'socialLinks';
  links: readonly { network: string; href: string }[];
}

export interface VideoNode extends NodeBase {
  type: 'video';
  assetId: string | null;
  posterAssetId?: string | null;
}

/** Modal autocontenida con un disparador visible y contenido real dentro. */
export interface ModalNode extends NodeBase {
  type: 'modal';
  triggerLabel: string;
  title: string;
  size?: 'compact' | 'wide';
  children: SiteNode[];
}

/** Comparador antes/después con un deslizador de recorte. */
export interface BeforeAfterNode extends NodeBase {
  type: 'beforeAfter';
  beforeLabel?: string;
  afterLabel?: string;
  split?: number;
  direction?: 'horizontal' | 'vertical';
  children: SiteNode[];
}

export const TIMELINE_VARIANTS = ['vertical', 'horizontal', 'steps', 'milestones'] as const;
export type TimelineVariant = (typeof TIMELINE_VARIANTS)[number];

/** Línea temporal con variantes visuales cerradas. */
export interface TimelineNode extends NodeBase {
  type: 'timeline';
  variant?: TimelineVariant;
  children: SiteNode[];
}

export interface FormNode extends NodeBase {
  type: 'form';
  fields: readonly { name: string; label: string; kind: 'text' | 'email' | 'textarea' | 'tel'; required?: boolean }[];
  submitLabel: string;
}

export type ContentNode =
  | HeadingNode
  | ParagraphNode
  | RichTextNode
  | ImageNode
  | ButtonNode
  | LinkNode
  | IconNode
  | BadgeNode
  | ListNode
  | QuoteNode
  | StatNode
  | SocialLinksNode
  | VideoNode
  | ModalNode
  | BeforeAfterNode
  | TimelineNode
  | FormNode;

/**
 * Nodo interactivo. Guarda sus elementos como nodos hijos para que el contenido
 * siga siendo editable aunque el renderer todavía no dibuje su comportamiento.
 */
/**
 * Pestañas. La pestaña abierta es estado de ejecución y **no se guarda**: es una
 * preferencia de quien mira, no del documento. Lo único que persiste es cuál
 * abre por omisión.
 */
export interface TabsNode extends NodeBase {
  type: 'tabs';
  children: SiteNode[];
  /** Índice de la pestaña que abre al cargar. Se acota a las que hay. */
  defaultTab?: number;
}

/** Acordeón. Igual que las pestañas: lo abierto no se guarda, la configuración sí. */
export interface AccordionNode extends NodeBase {
  type: 'accordion';
  children: SiteNode[];
  /** Varios abiertos a la vez, o sólo uno. */
  multiple?: boolean;
  /** Si el primero nace abierto, para que la sección no empiece toda cerrada. */
  firstOpen?: boolean;
  icon?: 'chevron' | 'plus';
}

/**
 * Configuración común de todo lo que desliza.
 *
 * Vive en un solo sitio porque las tres variantes —imágenes, contenido y
 * tarjetas— comparten exactamente estas decisiones, y tenerlas por triplicado
 * garantizaría que se separaran. Lo que cambia entre ellas es **qué** desliza,
 * no **cómo**.
 */
export interface SlideBehaviour {
  arrows?: boolean;
  indicators?: boolean;
  loop?: boolean;
  autoplay?: boolean;
  /** Milisegundos entre diapositivas. Se acota al aplicar. */
  interval?: number;
  /** Piezas a la vista por ancho; el renderer no inventa el reparto. */
  perView?: { mobile: 1 | 2; tablet: 1 | 2 | 3; desktop: 1 | 2 | 3 | 4 };
  gap?: SpacingStep;
  transition?: 'slide' | 'fade';
  /**
   * Diapositiva con la que abre. No es «la que se está viendo»: eso es estado de
   * quien mira y no se guarda.
   */
  initialSlide?: number;
}

/**
 * Una imagen dentro de un carrusel de imágenes.
 *
 * No reutiliza `ImageNode` porque no es un nodo del árbol que se pueda mover a
 * otra parte: es una pieza de la serie, con su identidad estable dentro de ella.
 * Comparte los campos de encuadre para que la imagen se vea igual que en
 * cualquier otro sitio.
 */
export interface CarouselImage {
  id: string;
  assetId: string | null;
  alt: string;
  caption?: string;
  link?: NodeLink;
  focalX?: number;
  focalY?: number;
  fit?: NodeImageFit;
  ratio?: NodeImageRatio;
  /** Una imagen oculta se conserva y no se muestra; no es lo mismo que borrarla. */
  hidden?: boolean;
}

/** Carrusel de imágenes: la serie son fotografías, no nodos. */
export interface ImageCarouselNode extends NodeBase {
  type: 'imageCarousel';
  images: CarouselImage[];
  behaviour?: SlideBehaviour;
  /** Si una imagen se puede abrir a pantalla completa. */
  lightbox?: boolean;
  children: SiteNode[];
}

/**
 * Una diapositiva de contenido: acepta nodos hijos reales.
 *
 * Un hero deslizante no es una imagen con texto encima: es una composición
 * completa por diapositiva. Guardarla como HTML o texto plano la haría no
 * editable, que es justo lo que este producto no admite.
 */
export interface SlideNode extends StructuralBase {
  type: 'slide';
}

/** Slider de contenido: la serie son composiciones. */
export interface SliderNode extends NodeBase {
  type: 'slider';
  children: SiteNode[];
  behaviour?: SlideBehaviour;
}

/** Los interactivos que aún no tienen contrato propio conservan el genérico. */
export interface GenericInteractiveNode extends NodeBase {
  type: 'carousel' | 'gallery';
  children: SiteNode[];
}

export type InteractiveNode =
  | TabsNode
  | AccordionNode
  | ModalNode
  | BeforeAfterNode
  | TimelineNode
  | ImageCarouselNode
  | SliderNode
  | GenericInteractiveNode;

export type SiteNode = StructuralNode | ContentNode | InteractiveNode;

const STRUCTURAL = new Set<string>(STRUCTURAL_NODE_TYPES);
const CONTENT = new Set<string>(CONTENT_NODE_TYPES);
const INTERACTIVE = new Set<string>(INTERACTIVE_NODE_TYPES);

export function isStructuralNode(node: SiteNode): node is StructuralNode {
  return STRUCTURAL.has(node.type);
}

export function isContentNode(node: SiteNode): node is ContentNode {
  return CONTENT.has(node.type);
}

export function isInteractiveNode(node: SiteNode): node is InteractiveNode {
  return INTERACTIVE.has(node.type);
}

/** Los nodos que aceptan hijos; el resto son hojas por contrato. */
export function nodeChildren(node: SiteNode): readonly SiteNode[] {
  return isStructuralNode(node) || isInteractiveNode(node) ? node.children : [];
}

export function isNodeType(value: unknown): value is NodeType {
  return typeof value === 'string' && (NODE_TYPES as readonly string[]).includes(value);
}
