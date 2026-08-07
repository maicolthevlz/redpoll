import { SITE_DOCUMENT_VERSION, spacingToken, radiusToken } from '@redpoll/site-model';
import type {
  AccordionItemNode, AccordionNode, BadgeNode, BorderStep, ButtonNode, CardNode, CollectionCategory,
  CollectionFilterMode, CollectionLayout, CollectionNode, ColorRole, ColumnNode, ColumnRatio, ColumnsNode,
  ContainerNode, ContainerWidth, FontRole, FontWeight, FormNode, GridColumnCounts, GridNode, GroupNode,
  HeadingNode, IconNode, ImageNode, LinkNode, ListNode, MobileBehaviour, NodeAlignment, NodeBackground,
  NodeColor, NodeImageRatio, NodeLink, NodeSpacing, NodeStyle, NodeWidth, PageDocument, ParagraphNode,
  QuoteNode, RadiusStep, ResponsiveOverrides, SectionNode, ShadowStep, SiteAsset, SiteDocumentV3, SiteNode,
  SiteTheme, SocialLinksNode, SpacingStep, StackAlignment, StackJustification, StackNode, StatNode,
  StructuralNode, TabNode, TabsNode, TemplateId, TextSize, TimelineItemNode, TimelineNode, TimelineVariant,
} from '@redpoll/site-model';

/**
 * Herramientas para escribir plantillas como árbol v3 directo.
 *
 * Las plantillas de la biblioteca **no estrenan modelo**: emiten el mismo
 * `SiteDocumentV3` que produce el editor, con los mismos nodos y los mismos
 * estilos tipados. Este archivo no es un formato paralelo, es azúcar sintáctico:
 * cada función devuelve un nodo del modelo canónico y nada más.
 *
 * Existe porque escribir treinta y seis sitios completos a mano, con sus
 * identificadores, sus estilos y sus enlaces resueltos, produciría miles de
 * líneas de objeto literal donde la anatomía —que es lo que distingue una
 * plantilla de otra— quedaría enterrada bajo la fontanería.
 *
 * ## Vocabulario y sus consecuencias
 *
 * El lienzo del editor todavía dibuja por proyección al modelo anterior
 * (`projectLegacyCanvas`). Los nodos que esa proyección sabe traducir se editan
 * en el lienzo; el resto se ve bien en preview y en el sitio, pero en el lienzo
 * aparece como texto de sólo lectura. Por eso el esqueleto de toda plantilla
 * —títulos, textos, tarjetas, rejillas, colecciones, imágenes, botones— usa el
 * vocabulario editable, y las piezas que aún no se editan ahí (`stat`, `quote`,
 * `form`, `timeline`, `imageCarousel`) se usan cuando aportan de verdad y nunca
 * como único contenido de una sección. Ver `docs/progress/BLOQUE-11-PLANTILLAS.md`.
 *
 * ## Presupuesto de profundidad
 *
 * `MAX_NODE_DEPTH` es 6 y la sección cuenta como nivel 1, así que una plantilla
 * dispone exactamente de este reparto:
 *
 * ```
 * 1 section
 * 2 container
 * 3 columns | grid | collection | tabs | accordion | timeline | stack | row
 * 4 column | card | tab | accordionItem | timelineItem | contenido
 * 5 card dentro de una columna | actions | contenido
 * 6 hojas (heading, paragraph, badge, button…)
 * ```
 *
 * De ahí salen dos reglas que hay que respetar al componer, porque el documento
 * no valida si se incumplen: **una tarjeta contiene hojas, nunca otra caja**, y
 * **entre el contenedor y la tarjeta cabe una sola estructura**. Un acordeón o
 * unas pestañas no van dentro de una columna: van en su propia sección, que
 * además es como mejor se leen.
 */

// ── Identificadores y enlaces ───────────────────────────────────────────────

/**
 * Los identificadores son deterministas y derivan del id de la plantilla.
 *
 * No se usa `crypto.randomUUID` a propósito: una huella estructural calculada
 * sobre ids aleatorios cambiaría en cada llamada y las pruebas de duplicados no
 * podrían comparar nada. Dos sitios creados desde la misma plantilla son
 * documentos distintos con ids de nodo repetidos entre sí, lo cual es
 * indiferente: los ids sólo tienen que ser únicos **dentro** de un documento.
 */
export interface TemplateContext {
  /** Identificador único dentro del documento, legible en depuración. */
  id(kind: string): string;
  /** Id de una página por su clave lógica; falla si la clave no existe. */
  pageId(key: string): string;
  /** Enlace interno a una página de la propia plantilla. */
  to(key: string): NodeLink;
  /** Enlace externo. No se valida, igual que en el modelo. */
  url(href: string, newTab?: boolean): NodeLink;
  /** Enlace a un ancla de la página actual. */
  anchor(anchor: string): NodeLink;
  /** Sin enlace. */
  readonly none: NodeLink;
}

export function createContext(templateId: string, pageKeys: readonly string[]): TemplateContext {
  let counter = 0;
  const pages = new Map(pageKeys.map((key) => [key, `${templateId}-page-${key}`] as const));
  const pageId = (key: string): string => {
    const id = pages.get(key);
    if (!id) throw new Error(`La plantilla ${templateId} enlaza a la página "${key}", que no declara.`);
    return id;
  };
  return {
    id: (kind) => `${templateId}-${kind}-${++counter}`,
    pageId,
    to: (key) => ({ kind: 'page', pageId: pageId(key) }),
    url: (href, newTab = true) => ({ kind: 'external', href, ...(newTab ? { newTab } : {}) }),
    anchor: (anchor) => ({ kind: 'anchor', anchor }),
    none: { kind: 'none' },
  };
}

// ── Estilo ──────────────────────────────────────────────────────────────────

/** Un color es un papel del tema o, excepcionalmente, un valor explícito. */
export type Colorish = ColorRole | `#${string}`;

function color(value: Colorish): NodeColor {
  return value.startsWith('#') ? { role: 'inherit', custom: value } : { role: value as ColorRole };
}

/**
 * Forma abreviada de un estilo de nodo.
 *
 * Es un atajo de escritura, no un modelo nuevo: `st()` lo traduce a `NodeStyle`
 * campo por campo. Nada que no exista en el modelo puede expresarse aquí, que es
 * justamente lo que impide que una plantilla guarde CSS libre.
 */
export interface StyleShape {
  /** Fondo sólido por papel de color, degradado entre dos, o imagen del catálogo. */
  bg?: Colorish;
  gradient?: { from: Colorish; to: Colorish; angle?: number };
  image?: { assetId: string; overlay?: Colorish; overlayOpacity?: number };
  color?: Colorish;
  font?: FontRole;
  size?: TextSize;
  weight?: FontWeight;
  upper?: boolean;
  italic?: boolean;
  /** Interlineado en centésimas: 110 es 1,10. */
  leading?: number;
  tracking?: number;
  align?: NodeAlignment;
  width?: NodeWidth;
  padY?: SpacingStep;
  padX?: SpacingStep;
  marginY?: SpacingStep;
  gap?: SpacingStep;
  border?: BorderStep;
  borderColor?: Colorish;
  radius?: RadiusStep;
  shadow?: ShadowStep;
  columns?: number;
  ratio?: readonly number[];
  reverse?: boolean;
  justify?: NodeAlignment;
}

function backgroundOf(shape: StyleShape): NodeBackground | undefined {
  if (shape.gradient) {
    const { from, to, angle } = shape.gradient;
    return { kind: 'gradient', from: color(from), to: color(to), ...(angle !== undefined ? { angle } : {}) };
  }
  if (shape.image) {
    const { assetId, overlay, overlayOpacity } = shape.image;
    return {
      kind: 'image',
      assetId,
      ...(overlay ? { overlay: color(overlay) } : {}),
      ...(overlayOpacity !== undefined ? { overlayOpacity } : {}),
    };
  }
  return shape.bg ? { kind: 'solid', color: color(shape.bg) } : undefined;
}

function typographyOf(shape: StyleShape): NodeStyle['typography'] {
  const typography = {
    ...(shape.font ? { font: shape.font } : {}),
    ...(shape.size ? { size: shape.size } : {}),
    ...(shape.weight ? { weight: shape.weight } : {}),
    ...(shape.upper ? { uppercase: true } : {}),
    ...(shape.italic ? { italic: true } : {}),
    ...(shape.leading !== undefined ? { leading: shape.leading } : {}),
    ...(shape.tracking !== undefined ? { tracking: shape.tracking } : {}),
  };
  return Object.keys(typography).length ? typography : undefined;
}

function spacingOf(shape: StyleShape): NodeSpacing | undefined {
  const spacing: NodeSpacing = {
    ...(shape.padY ? { paddingBlock: spacingToken(shape.padY) } : {}),
    ...(shape.padX ? { paddingInline: spacingToken(shape.padX) } : {}),
    ...(shape.marginY ? { marginBlock: spacingToken(shape.marginY) } : {}),
    ...(shape.gap ? { gap: spacingToken(shape.gap) } : {}),
  };
  return Object.keys(spacing).length ? spacing : undefined;
}

function borderOf(shape: StyleShape): NodeStyle['border'] {
  const border = {
    ...(shape.border ? { style: shape.border } : {}),
    ...(shape.borderColor ? { color: color(shape.borderColor) } : {}),
    ...(shape.radius ? { radius: radiusToken(shape.radius) } : {}),
  };
  return Object.keys(border).length ? border : undefined;
}

function layoutOf(shape: StyleShape): NodeStyle['layout'] {
  const layout = {
    ...(shape.columns !== undefined ? { columns: shape.columns } : {}),
    ...(shape.ratio ? { ratio: shape.ratio } : {}),
    ...(shape.reverse ? { reverse: true } : {}),
    ...(shape.justify ? { justify: shape.justify } : {}),
    ...(shape.align ? { align: shape.align } : {}),
  };
  return Object.keys(layout).length ? layout : undefined;
}

export function st(shape: StyleShape): NodeStyle {
  const background = backgroundOf(shape);
  const typography = typographyOf(shape);
  const spacing = spacingOf(shape);
  const border = borderOf(shape);
  const layout = layoutOf(shape);

  return {
    ...(background ? { background } : {}),
    ...(shape.color ? { color: color(shape.color) } : {}),
    ...(typography ? { typography } : {}),
    ...(shape.align ? { align: shape.align } : {}),
    ...(shape.width ? { width: shape.width } : {}),
    ...(spacing ? { spacing } : {}),
    ...(border ? { border } : {}),
    ...(shape.shadow ? { shadow: shape.shadow } : {}),
    ...(layout ? { layout } : {}),
  };
}

/** Opciones que admite cualquier nodo. `style` acepta la forma abreviada. */
interface Common {
  name?: string;
  role?: string;
  variant?: string;
  style?: StyleShape;
  /**
   * Separación entre hijos. Es un atajo de `style.spacing.gap` y no un campo
   * nuevo: se escribe en casi todos los contenedores de la biblioteca y pasarlo
   * siempre por `style` convertía cada pila en dos líneas.
   */
  gap?: SpacingStep;
  hidden?: boolean;
  responsive?: ResponsiveOverrides;
}

/** Common sin `variant`, para los nodos que lo tienen tipado por su contrato. */
type CommonWithoutVariant = Omit<Common, 'variant'>;

function base(ctx: TemplateContext, kind: string, options: Common | undefined, fallbackName: string) {
  const style = options?.style || options?.gap
    ? st({ ...(options.style ?? {}), ...(options.gap ? { gap: options.gap } : {}) })
    : undefined;
  return {
    id: ctx.id(kind),
    name: options?.name ?? fallbackName,
    ...(style ? { style } : {}),
    ...(options?.role ? { role: options.role } : {}),
    ...(options?.variant ? { variant: options.variant } : {}),
    ...(options?.hidden ? { hidden: true } : {}),
    ...(options?.responsive ? { responsive: options.responsive } : {}),
  };
}

/**
 * Conjunto de constructores ligado a un contexto.
 *
 * Se entrega ya ligado para que una plantilla no tenga que arrastrar `ctx` en
 * cada llamada: `h(1, 'Título')` en vez de `h(ctx, 1, 'Título')` multiplicado
 * por las cerca de mil piezas que tiene la biblioteca.
 */
export interface Kit extends TemplateContext {
  // Estructura
  section(role: string, children: SiteNode[], options?: Common & { anchor?: string }): SectionNode;
  container(children: SiteNode[], options?: Common & { width?: ContainerWidth }): ContainerNode;
  stack(children: SiteNode[], options?: Common & StackOptions): StackNode;
  row(children: SiteNode[], options?: Common & StackOptions): StackNode;
  grid(children: SiteNode[], options?: Common & { columns?: GridColumnCounts; align?: StackAlignment }): GridNode;
  columns(ratio: ColumnRatio, children: ColumnNode[], options?: Common & { align?: StackAlignment; mobile?: MobileBehaviour; reverseOnMobile?: boolean }): ColumnsNode;
  column(children: SiteNode[], options?: Common & { align?: StackAlignment }): ColumnNode;
  group(children: SiteNode[], options?: Common): GroupNode;
  card(children: SiteNode[], options?: Common & CardOptions): CardNode;
  collection(layout: CollectionLayout, children: SiteNode[], options?: Common & CollectionOptions): CollectionNode;
  // Contenido
  h(level: 1 | 2 | 3 | 4 | 5 | 6, text: string, options?: Common): HeadingNode;
  p(text: string, options?: Common): ParagraphNode;
  badge(text: string, options?: Common): BadgeNode;
  icon(icon: string, options?: Common): IconNode;
  list(items: readonly string[], options?: Common & { ordered?: boolean }): ListNode;
  button(label: string, link: NodeLink, emphasis?: ButtonNode['emphasis'], options?: Common): ButtonNode;
  /** Grupo de acciones con la forma que el lienzo reconoce como `button-group`. */
  actions(buttons: ButtonNode[], options?: Common & { mobile?: MobileBehaviour }): StackNode;
  link(label: string, link: NodeLink, options?: Common): LinkNode;
  image(assetId: string | null, alt: string, options?: Common & ImageOptions): ImageNode;
  quote(text: string, attribution?: string, options?: Common): QuoteNode;
  stat(value: string, label: string, options?: Common): StatNode;
  social(links: readonly { network: string; href: string }[], options?: Common): SocialLinksNode;
  form(fields: FormNode['fields'], submitLabel: string, options?: Common): FormNode;
  // Interactivos
  tabs(children: TabNode[], options?: Common & { defaultTab?: number }): TabsNode;
  tab(label: string, children: SiteNode[], options?: Common): TabNode;
  accordion(children: AccordionItemNode[], options?: Common & { multiple?: boolean; firstOpen?: boolean; icon?: 'chevron' | 'plus' }): AccordionNode;
  accordionItem(title: string, children: SiteNode[], options?: Common): AccordionItemNode;
  timeline(children: TimelineItemNode[], options?: CommonWithoutVariant & { variant?: TimelineVariant }): TimelineNode;
  milestone(title: string, children: SiteNode[], options?: Common & { eyebrow?: string; date?: string }): TimelineItemNode;
}

interface StackOptions {
  direction?: StackNode['direction'];
  align?: StackAlignment;
  justify?: StackJustification;
  wrap?: boolean;
  reverse?: boolean;
  mobile?: MobileBehaviour;
}

interface CardOptions {
  orientation?: CardNode['orientation'];
  hover?: CardNode['hover'];
  preset?: string;
  categories?: string[];
}

interface CollectionOptions {
  columns?: 2 | 3 | 4;
  featuredCount?: number;
  filters?: { mode: CollectionFilterMode; categories: CollectionCategory[]; search?: boolean; allLabel?: string };
}

interface ImageOptions {
  ratio?: NodeImageRatio;
  fit?: ImageNode['fit'];
  focalX?: number;
  focalY?: number;
  caption?: string;
  decorative?: boolean;
  link?: NodeLink;
  maxWidth?: number;
  height?: number;
  opacity?: number;
}

export function createKit(ctx: TemplateContext): Kit {
  return {
    ...ctx,

    section: (role, children, options) => ({
      ...base(ctx, `sec-${role}`, options, role),
      type: 'section',
      role,
      ...(options?.anchor ? { anchor: options.anchor } : {}),
      children,
    }),

    container: (children, options) => ({
      ...base(ctx, 'container', options, 'Contenido'),
      type: 'container',
      ...(options?.width ? { width: options.width } : {}),
      children,
    }),

    stack: (children, options) => ({
      ...base(ctx, 'stack', options, 'Pila'),
      type: 'stack',
      ...(options?.direction ? { direction: options.direction } : {}),
      ...(options?.align ? { align: options.align } : {}),
      ...(options?.justify ? { justify: options.justify } : {}),
      ...(options?.wrap ? { wrap: true } : {}),
      ...(options?.reverse ? { reverse: true } : {}),
      ...(options?.mobile ? { mobile: options.mobile } : {}),
      children,
    }),

    row: (children, options) => ({
      ...base(ctx, 'row', options, 'Fila'),
      type: 'row',
      direction: 'horizontal',
      ...(options?.align ? { align: options.align } : {}),
      ...(options?.justify ? { justify: options.justify } : {}),
      ...(options?.wrap ? { wrap: true } : {}),
      ...(options?.reverse ? { reverse: true } : {}),
      mobile: options?.mobile ?? 'stack',
      children,
    }),

    grid: (children, options) => ({
      ...base(ctx, 'grid', options, 'Rejilla'),
      type: 'grid',
      columns: options?.columns ?? { mobile: 1, tablet: 2, desktop: 3 },
      ...(options?.align ? { align: options.align } : {}),
      children,
    }),

    columns: (ratio, children, options) => ({
      ...base(ctx, 'columns', options, 'Columnas'),
      type: 'columns',
      ratio,
      ...(options?.align ? { align: options.align } : {}),
      mobile: options?.mobile ?? 'stack',
      ...(options?.reverseOnMobile ? { reverseOnMobile: true } : {}),
      children,
    }),

    column: (children, options) => ({
      ...base(ctx, 'column', options, 'Columna'),
      type: 'column',
      ...(options?.align ? { align: options.align } : {}),
      children,
    }),

    group: (children, options) => ({
      ...base(ctx, 'group', options, 'Grupo'),
      type: 'group',
      children,
    }),

    card: (children, options) => ({
      ...base(ctx, 'card', options, 'Tarjeta'),
      type: 'card',
      ...(options?.orientation ? { orientation: options.orientation } : {}),
      ...(options?.hover ? { hover: options.hover } : {}),
      ...(options?.preset ? { preset: options.preset } : {}),
      ...(options?.categories ? { categories: options.categories } : {}),
      children,
    }),

    collection: (layout, children, options) => ({
      ...base(ctx, 'collection', options, 'Serie'),
      type: 'collection',
      layout,
      ...(options?.columns ? { columns: options.columns } : {}),
      ...(options?.featuredCount ? { featuredCount: options.featuredCount } : {}),
      ...(options?.filters ? { filters: options.filters } : {}),
      children,
    }),

    h: (level, text, options) => ({ ...base(ctx, 'heading', options, 'Título'), type: 'heading', text, level }),
    p: (text, options) => ({ ...base(ctx, 'paragraph', options, 'Texto'), type: 'paragraph', text }),
    badge: (text, options) => ({ ...base(ctx, 'badge', options, 'Etiqueta'), type: 'badge', text }),
    icon: (icon, options) => ({ ...base(ctx, 'icon', options, 'Icono'), type: 'icon', icon }),
    list: (items, options) => ({
      ...base(ctx, 'list', options, 'Lista'),
      type: 'list',
      items,
      ...(options?.ordered ? { ordered: true } : {}),
    }),

    button: (label, link, emphasis = 'primary', options = {}) => ({
      ...base(ctx, 'button', options, 'Botón'),
      type: 'button',
      label,
      link,
      emphasis,
    }),

    link: (label, link, options) => ({ ...base(ctx, 'link', options, 'Enlace'), type: 'link', label, link }),

    image: (assetId, alt, options) => ({
      ...base(ctx, 'image', options, 'Imagen'),
      type: 'image',
      assetId,
      alt,
      ...(options?.ratio ? { ratio: options.ratio } : {}),
      ...(options?.fit ? { fit: options.fit } : {}),
      ...(options?.focalX !== undefined ? { focalX: options.focalX } : {}),
      ...(options?.focalY !== undefined ? { focalY: options.focalY } : {}),
      ...(options?.caption ? { caption: options.caption } : {}),
      ...(options?.decorative ? { decorative: true } : {}),
      ...(options?.link ? { link: options.link } : {}),
      ...(options?.maxWidth ? { maxWidth: options.maxWidth } : {}),
      ...(options?.height ? { height: options.height } : {}),
      ...(options?.opacity !== undefined ? { opacity: options.opacity } : {}),
    }),

    quote: (text, attribution, options) => ({
      ...base(ctx, 'quote', options, 'Cita'),
      type: 'quote',
      text,
      ...(attribution ? { attribution } : {}),
    }),

    stat: (value, label, options) => ({ ...base(ctx, 'stat', options, 'Dato'), type: 'stat', value, label }),
    social: (links, options) => ({ ...base(ctx, 'social', options, 'Redes'), type: 'socialLinks', links }),
    form: (fields, submitLabel, options) => ({
      ...base(ctx, 'form', options, 'Formulario'),
      type: 'form',
      fields,
      submitLabel,
    }),

    tabs: (children, options) => ({
      ...base(ctx, 'tabs', options, 'Pestañas'),
      type: 'tabs',
      ...(options?.defaultTab !== undefined ? { defaultTab: options.defaultTab } : {}),
      children,
    }),

    tab: (label, children, options) => ({ ...base(ctx, 'tab', options, label), type: 'tab', label, children }),

    accordion: (children, options) => ({
      ...base(ctx, 'accordion', options, 'Acordeón'),
      type: 'accordion',
      ...(options?.multiple ? { multiple: true } : {}),
      ...(options?.firstOpen ? { firstOpen: true } : {}),
      ...(options?.icon ? { icon: options.icon } : {}),
      children,
    }),

    accordionItem: (title, children, options) => ({
      ...base(ctx, 'accordion-item', options, title),
      type: 'accordionItem',
      title,
      children,
    }),

    // `variant` se aparta del resto: en la línea temporal está tipado por su
    // contrato y no es la cadena libre que admite cualquier otro nodo.
    timeline: (children, options) => {
      const { variant: _free, ...common } = base(ctx, 'timeline', options, 'Línea temporal');
      return {
        ...common,
        type: 'timeline',
        ...(options?.variant ? { variant: options.variant } : {}),
        children,
      };
    },

    milestone: (title, children, options) => ({
      ...base(ctx, 'milestone', options, title),
      type: 'timelineItem',
      title,
      ...(options?.eyebrow ? { eyebrow: options.eyebrow } : {}),
      ...(options?.date ? { date: options.date } : {}),
      children,
    }),

    /**
     * El lienzo reconoce un grupo de acciones por su nombre `button-group` o
     * porque todos sus hijos son botones. Se emite con ese nombre para que la
     * proyección lo trate como una pieza editable y no como un contenedor suelto.
     */
    actions: (buttons, options) => ({
      ...base(ctx, 'actions', options, 'button-group'),
      name: 'button-group',
      type: 'row',
      direction: 'horizontal',
      wrap: true,
      mobile: options?.mobile ?? 'stack',
      children: buttons,
    }),
  };
}

// ── Ensamblado del documento ────────────────────────────────────────────────

export interface TemplatePageSpec {
  /** Clave lógica con la que otras páginas la enlazan. */
  key: string;
  title: string;
  slug: string;
  /** Para qué sirve la página, en una línea que el usuario entienda. */
  purpose: string;
  description?: string;
  home?: boolean;
  /** Si aparece en el menú del sitio. Las legales y las de error no. */
  nav?: boolean;
  navLabel?: string;
  seo?: { title?: string; description?: string };
  sections: (kit: Kit) => SectionNode[];
}

export interface TemplateBuildSpec {
  id: string;
  name: string;
  /** Sistema visual del que parte; es el vocabulario cerrado del modelo. */
  templateId: TemplateId;
  theme: SiteTheme;
  seo?: { title?: string; description?: string };
  /** Medios locales que la plantilla referencia, con su tamaño real. */
  assets?: readonly SiteAsset[];
  shell: (kit: Kit) => { banner?: StructuralNode; header?: StructuralNode; footer?: StructuralNode };
  pages: readonly TemplatePageSpec[];
}

/**
 * Fecha fija de creación de las plantillas.
 *
 * Un `new Date()` haría que dos llamadas a la misma fábrica produjeran
 * documentos distintos y que las pruebas de huella compararan ruido. El sitio
 * real recibe su fecha al crearse, no al salir de la fábrica.
 */
const TEMPLATE_TIMESTAMP = '2026-08-06T00:00:00.000Z';

/** Materializa la especificación como documento canónico y validable. */
export function buildDocument(spec: TemplateBuildSpec): SiteDocumentV3 {
  const ctx = createContext(spec.id, spec.pages.map((page) => page.key));
  const kit = createKit(ctx);
  const shell = spec.shell(kit);

  const pages: PageDocument[] = spec.pages.map((page, index) => ({
    id: ctx.pageId(page.key),
    title: page.title,
    slug: page.slug,
    ...(page.description ? { description: page.description } : {}),
    home: page.home ?? index === 0,
    order: index,
    ...(page.seo ? { seo: page.seo } : {}),
    navigation: {
      visible: page.nav ?? true,
      label: page.navLabel ?? page.title,
      order: index,
    },
    sections: page.sections(kit),
  }));

  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: `${spec.id}-document`,
    name: spec.name,
    slug: spec.id,
    templateId: spec.templateId,
    createdAt: TEMPLATE_TIMESTAMP,
    updatedAt: TEMPLATE_TIMESTAMP,
    theme: structuredClone(spec.theme),
    shell,
    pages,
    assets: [...(spec.assets ?? [])],
    settings: { locale: 'es', navigationFromPages: true },
    ...(spec.seo ? { seo: spec.seo } : {}),
  };
}
