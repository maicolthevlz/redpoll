import { NgTemplateOutlet } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, computed, effect, input, signal } from '@angular/core';
import {
  ALL_CATEGORIES, categoryCounts, columnCountOf, dimensionToCss, hasVisibleFilters, imageObjectFit,
  isNodeType, nodeChildren, ratioParts, readableForeground, visibleCards,
} from '@redpoll/site-model';
import type { CollectionNode, ColumnsNode, ContainerNode, GridNode, NodeColor, NodeStyle, SiteNode, StackNode, StructuralNode } from '@redpoll/site-model';

import { CollectionFilters } from './collection-filters';
import { MediaImage } from '../media-image/media-image';
import { MediaVideo } from './media-video';
import { NodeCarousel } from './node-carousel';
import { NodeImageCarousel } from './node-image-carousel';
import { linkRel, linkTarget, safeHref, type RenderMode } from './render-mode';

/**
 * Escapa un identificador para usarlo dentro de un selector.
 *
 * `CSS.escape` no existe en todos los entornos donde este renderer corre: en
 * jsdom es `undefined`, y llamarlo lanzaba en cada pulsación de flecha sobre un
 * `tablist`. En el navegador no se notaba, pero la suite acumulaba errores no
 * capturados —cinco por corrida— que Vitest avisa que pueden falsear resultados,
 * y de hecho tumbaban un trabajador de vez en cuando.
 */
function escapeForSelector(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(value);
  return value.replace(/[^\w-]/g, (character) => `\\${character}`);
}

/**
 * Renderer de un nodo del documento, recursivo.
 *
 * Resuelve la unión discriminada de schema 3 y emite HTML semántico: cada tipo
 * elige su etiqueta real —`<h2>`, `<p>`, `<a>`, `<button>`, `<ul>`— en vez de
 * envolver todo en `<div>`. No se usa `innerHTML` en ningún punto; el texto
 * viaja por interpolación de Angular, que escapa por construcción.
 */
@Component({
  selector: 'app-node-renderer',
  imports: [CdkTrapFocus, CollectionFilters, MediaImage, MediaVideo, NgTemplateOutlet, NodeCarousel, NodeImageCarousel],
  templateUrl: './node-renderer.html',
  styleUrl: './node-renderer.scss',
})
export class NodeRenderer {
  readonly node = input.required<SiteNode>();
  readonly mode = input<RenderMode>('preview');
  /** Slug por id de página, para resolver enlaces internos. */
  readonly pageSlugs = input<ReadonlyMap<string, string>>(new Map());
  /**
   * Nivel de encabezado ya consumido por los ancestros. Evita que una sección
   * emita un segundo `<h1>` sólo porque su nodo lo declara.
   */
  readonly headingFloor = input(1);

  protected readonly children = computed(() => nodeChildren(this.node()));
  protected readonly isEditor = computed(() => this.mode() === 'editor');
  protected readonly known = computed(() => isNodeType(this.node().type));

  /** `null` en preview: los identificadores del editor no viajan al sitio. */
  protected readonly editorId = computed(() => (this.isEditor() ? this.node().id : null));

  protected readonly hidden = computed(() => this.node().hidden === true);

  /**
   * Presentación de la imagen tomada del contrato, no fijada en la plantilla.
   * Antes el renderer dibujaba siempre `cover` y proporción libre, así que el
   * encuadre y la proporción que el usuario elegía no llegaban a verse.
   */
  protected readonly imageFit = computed(() => imageObjectFit(this.node() as never));

  /** Etiqueta real de un nodo estructural. `card` es contenido autónomo. */
  protected readonly structuralTag = computed(() => {
    switch (this.node().type) {
      case 'section': return 'section';
      case 'card': return 'article';
      default: return 'div';
    }
  });

  protected readonly headingLevel = computed(() => {
    const node = this.node();
    const declared = node.type === 'heading' ? node.level : 2;
    return Math.min(6, Math.max(declared, this.headingFloor()));
  });

  protected readonly childFloor = computed(() => {
    const node = this.node();
    if (node.type === 'heading') return Math.min(6, this.headingLevel() + 1);
    // Una tarjeta es contenido autónomo dentro de la sección, y su título va
    // por debajo del de la sección. Sin este suelo, las catorce anatomías de
    // preset declaran nivel 1 y una página con siete series emite cuarenta y un
    // `<h1>`: el índice del documento deja de significar nada.
    if (node.type === 'card') return Math.max(this.headingFloor(), 3);
    return this.headingFloor();
  });

  /** Estilo como variables locales; nunca una hoja por plantilla. */
  protected readonly styleVars = computed(() => ({ ...styleToVars(this.node().style), ...layoutToVars(this.node()) }));

  /** Atributos declarativos que la hoja de layouts consume por selector. */
  protected readonly layoutAttrs = computed(() => layoutAttributes(this.node()));

  // ── Pestañas y acordeón ───────────────────────────────────────────────────
  //
  // El estado vive aquí y no en un componente aparte porque los paneles
  // contienen nodos y hay que dibujarlos con este mismo renderer: un componente
  // propio tendría que importarlo y la importación sería circular.
  //
  // **Lo abierto no se guarda.** Es una preferencia de quien mira, no del
  // documento; guardarlo haría que el sitio publicado recordara por dónde iba el
  // editor. Del documento sale sólo la configuración inicial.

  private readonly chosenTab = signal<number | null>(null);
  private readonly openItems = signal<ReadonlySet<string> | null>(null);
  protected readonly sliderSlides = computed(() => this.children().filter((child) => child.type === 'slide'));
  protected readonly timelineItems = computed(() => this.children().filter((child) => child.type === 'timelineItem'));
  protected readonly beforeAfterPanels = computed(() => this.children().slice(0, 2));
  protected readonly beforeAfterSplit = signal(50);
  protected readonly modalOpen = signal(false);
  protected readonly modalTitleId = computed(() => `${this.node().id}-modal-title`);
  protected readonly statDisplay = signal('');
  private statTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly runtimeState = effect((onCleanup) => {
    const node = this.node();
    this.stopStatTimer();
    if (node.type === 'beforeAfter') {
      this.beforeAfterSplit.set(Math.min(100, Math.max(0, node.split ?? 50)));
    } else {
      this.beforeAfterSplit.set(50);
    }
    if (this.isEditor() || node.type !== 'modal') {
      this.modalOpen.set(false);
    }
    if (node.type === 'stat') {
      this.animateStat(node.value);
      onCleanup(() => this.stopStatTimer());
    } else {
      this.statDisplay.set('');
    }
  });

  protected readonly tabs = computed(() => this.children().filter((child) => child.type === 'tab'));

  protected readonly activeTab = computed(() => {
    const total = this.tabs().length;
    if (!total) return 0;
    const chosen = this.chosenTab();
    const fallback = (this.node() as { defaultTab?: number }).defaultTab ?? 0;
    return Math.min(Math.max(chosen ?? fallback, 0), total - 1);
  });

  protected selectTab(index: number): void {
    if (this.tabs()[index]?.type === 'tab' && (this.tabs()[index] as { disabled?: boolean }).disabled) return;
    this.chosenTab.set(index);
  }

  /** Una pestaña deshabilitada se salta: pararse en ella deja al usuario atascado. */
  private nextEnabledTab(from: number, step: 1 | -1): number {
    const total = this.tabs().length;
    for (let attempt = 1; attempt <= total; attempt += 1) {
      const index = ((from + step * attempt) % total + total) % total;
      if (!(this.tabs()[index] as { disabled?: boolean } | undefined)?.disabled) return index;
    }
    return from;
  }

  /** Flechas, Inicio y Fin: el patrón que la gente ya conoce de un `tablist`. */
  protected onTabKeydown(event: KeyboardEvent): void {
    const total = this.tabs().length;
    if (!total) return;
    let target: number;
    switch (event.key) {
      case 'ArrowRight': target = this.nextEnabledTab(this.activeTab(), 1); break;
      case 'ArrowLeft': target = this.nextEnabledTab(this.activeTab(), -1); break;
      case 'Home': target = this.nextEnabledTab(-1, 1); break;
      case 'End': target = this.nextEnabledTab(total, -1); break;
      default: return;
    }
    event.preventDefault();
    this.selectTab(target);
    // El foco acompaña a la selección: si no, el siguiente Tab sale desde donde
    // el usuario ya no está mirando.
    const tab = this.tabs()[target];
    if (tab) (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`#tab-${escapeForSelector(tab.id)}`)?.focus();
  }

  protected readonly accordionItems = computed(() => this.children().filter((child) => child.type === 'accordionItem'));

  protected isOpen(itemId: string): boolean {
    const chosen = this.openItems();
    if (chosen) return chosen.has(itemId);
    // Estado inicial: sólo el primero, y sólo si el documento lo pide.
    const node = this.node() as { firstOpen?: boolean };
    return node.firstOpen === true && this.accordionItems()[0]?.id === itemId;
  }

  protected toggleItem(itemId: string): void {
    const node = this.node() as { multiple?: boolean };
    // En la primera interacción se parte del estado inicial **real**, no de
    // cero: sembrando sólo con el ítem pulsado, abrir el segundo cerraba el que
    // el documento pedía abrir.
    const current = new Set(
      this.openItems() ?? this.accordionItems().filter((item) => this.isOpen(item.id)).map((item) => item.id),
    );
    const wasOpen = current.has(itemId);
    if (node.multiple) {
      if (wasOpen) current.delete(itemId);
      else current.add(itemId);
      this.openItems.set(current);
      return;
    }
    // Apertura única: abrir uno cierra el resto.
    this.openItems.set(wasOpen ? new Set() : new Set([itemId]));
  }

  /** Reparto efectivo del conjunto. */
  protected readonly collectionLayout = computed(() => {
    const layout = (this.node() as { layout?: string }).layout ?? 'grid';
    return layout;
  });

  /** Cuántas piezas van destacadas; sólo significa algo en `featured`. */
  protected readonly collectionFeatured = computed(() => {
    const node = this.node() as { layout?: string; featuredCount?: number };
    return node.layout === 'featured' ? String(node.featuredCount ?? 1) : null;
  });

  // ── Filtros de colección ──────────────────────────────────────────────────
  //
  // Qué categoría se mira y qué se ha escrito es de quien mira, igual que la
  // pestaña abierta: vive aquí y no en el documento. Cambiar de filtro no
  // ensucia el sitio ni entra en el historial de deshacer.

  protected readonly allCategories = ALL_CATEGORIES;
  protected readonly activeCategory = signal<string>(ALL_CATEGORIES);
  protected readonly searchQuery = signal('');

  private readonly collection = computed(() => {
    const node = this.node();
    return node.type === 'collection' ? (node as CollectionNode) : null;
  });

  protected readonly collectionFilters = computed(() => this.collection()?.filters ?? null);
  protected readonly showFilters = computed(() => {
    const collection = this.collection();
    return collection ? hasVisibleFilters(collection) : false;
  });

  protected readonly filteredChildren = computed(() => {
    const collection = this.collection();
    if (!collection) return this.children();
    return visibleCards(collection, { category: this.activeCategory(), query: this.searchQuery() });
  });

  protected readonly filterCounts = computed(() => {
    const collection = this.collection();
    return collection ? categoryCounts(collection, this.searchQuery()) : {};
  });

  /**
   * Cuántas piezas esconde el filtro ahora mismo.
   *
   * El editor lo dice en voz alta: una tarjeta que desaparece al pulsar un chip
   * parece borrada, y quien la echa en falta necesita saber que sigue ahí.
   */
  protected readonly hiddenByFilter = computed(() => {
    const collection = this.collection();
    if (!collection) return 0;
    return collection.children.length - this.filteredChildren().length;
  });

  protected setCategory(categoryId: string): void {
    this.activeCategory.set(categoryId);
  }

  protected setQuery(query: string): void {
    this.searchQuery.set(query);
  }

  protected clearFilters(): void {
    this.activeCategory.set(ALL_CATEGORIES);
    this.searchQuery.set('');
  }

  protected href(node: SiteNode): string | null {
    return safeHref((node as { link?: Parameters<typeof safeHref>[0] }).link, this.pageSlugs());
  }

  protected rel(node: SiteNode): string | null {
    return linkRel((node as { link?: Parameters<typeof linkRel>[0] }).link);
  }

  protected target(node: SiteNode): string | null {
    return linkTarget((node as { link?: Parameters<typeof linkTarget>[0] }).link);
  }

  protected asStructural(node: SiteNode): StructuralNode {
    return node as StructuralNode;
  }

  protected openModal(): void {
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
  }

  protected setBeforeAfterSplit(value: number): void {
    this.beforeAfterSplit.set(Math.min(100, Math.max(0, value)));
  }

  private animateStat(value: string): void {
    const parsed = parseCounterValue(value);
    if (!parsed) {
      this.statDisplay.set(value);
      return;
    }
    const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      this.statDisplay.set(formatCounterValue(parsed.target, parsed.decimals) + parsed.suffix);
      return;
    }

    const steps = 28;
    let current = 0;
    this.statDisplay.set(`0${parsed.suffix}`);
    this.statTimer = setInterval(() => {
      current += 1;
      const progress = Math.min(current / steps, 1);
      const interpolated = parsed.target * progress;
      this.statDisplay.set(formatCounterValue(interpolated, parsed.decimals) + parsed.suffix);
      if (progress >= 1) this.stopStatTimer();
    }, 24);
  }

  private stopStatTimer(): void {
    if (this.statTimer !== undefined) clearInterval(this.statTimer);
    this.statTimer = undefined;
  }
}

interface ParsedCounterValue {
  target: number;
  decimals: number;
  suffix: string;
}

function parseCounterValue(raw: string): ParsedCounterValue | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const numeric = Number.parseFloat(match[1]!.replace(/,/g, ''));
  if (!Number.isFinite(numeric)) return null;
  const decimals = match[1]!.includes('.') ? match[1]!.split('.')[1]!.length : 0;
  return { target: numeric, decimals, suffix: match[2] ?? '' };
}

function formatCounterValue(value: number, decimals: number): string {
  return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('es-ES');
}

/**
 * Variables CSS derivadas de la configuración de layout.
 *
 * Sólo se emiten números y fracciones controladas: nunca una cadena libre de
 * `grid-template-columns`. El reparto de `columns` se calcula desde la
 * proporción cerrada, así que no hay porcentajes arbitrarios en el documento.
 */
export function layoutToVars(node: SiteNode): Record<string, string> {
  const vars: Record<string, string> = {};

  if (node.type === 'grid') {
    const columns = (node as GridNode).columns;
    vars['--grid-desktop'] = String(columns?.desktop ?? 3);
    vars['--grid-tablet'] = String(columns?.tablet ?? Math.min(2, columns?.desktop ?? 2));
    vars['--grid-mobile'] = String(columns?.mobile ?? 1);
  }

  if (node.type === 'columns') {
    const ratio = (node as ColumnsNode).ratio ?? '50-50';
    // `70-30` produce `7fr 3fr`: el navegador reparte, no el documento.
    vars['--columns-template'] = ratioParts(ratio).map((part) => `${part / 10}fr`).join(' ');
    vars['--columns-count'] = String(columnCountOf(ratio));
  }

  return vars;
}

/**
 * Atributos declarativos que consume la hoja de layouts. Se prefieren a clases
 * generadas porque el selector queda legible y el DOM dice qué es cada caja.
 */
export function layoutAttributes(node: SiteNode): Record<string, string | null> {
  const attrs: Record<string, string | null> = {};

  switch (node.type) {
    case 'container':
      attrs['data-width'] = (node as ContainerNode).width ?? 'contained';
      break;
    case 'stack':
    case 'row': {
      const stack = node as StackNode;
      // `row` es un preset: dirección horizontal salvo que se diga lo contrario.
      attrs['data-direction'] = stack.direction ?? (node.type === 'row' ? 'horizontal' : 'vertical');
      attrs['data-align'] = stack.align ?? null;
      attrs['data-justify'] = stack.justify ?? null;
      attrs['data-wrap'] = stack.wrap ? 'true' : null;
      attrs['data-reverse'] = stack.reverse ? 'true' : null;
      attrs['data-mobile'] = stack.mobile ?? 'stack';
      break;
    }
    case 'grid':
      attrs['data-align'] = (node as GridNode).align ?? null;
      break;
    case 'columns': {
      const columns = node as ColumnsNode;
      attrs['data-ratio'] = columns.ratio ?? '50-50';
      attrs['data-align'] = columns.align ?? null;
      attrs['data-mobile'] = columns.mobile ?? 'stack';
      attrs['data-reverse-mobile'] = columns.reverseOnMobile ? 'true' : null;
      break;
    }
    case 'column':
      attrs['data-align'] = (node as { align?: string }).align ?? null;
      break;
    default:
      break;
  }

  return attrs;
}

/** Un color del contrato a valor CSS. */
function cssColor(color: NodeColor): string {
  return color.role === 'inherit' ? (color.custom ?? 'transparent') : `var(--site-${color.role})`;
}

/**
 * Fondo del nodo y el primer plano que se lee encima.
 *
 * Antes sólo se traducía `solid`, de modo que un degradado declarado por una
 * plantilla no llegaba nunca al CSS. En un degradado el primer plano se calcula
 * contra el color de arranque: es el que ocupa el borde superior, donde casi
 * siempre cae el titular.
 *
 * `image` queda fuera a propósito: su `assetId` se resuelve contra la librería
 * de medios de forma asíncrona y aquí no hay forma de esperarlo.
 */
function backgroundValue(background: NodeStyle['background']): { value: string; on?: string } | undefined {
  if (!background) return undefined;
  if (background.kind === 'solid' && background.color) {
    const on = onBackground(background.color);
    return { value: cssColor(background.color), ...(on ? { on } : {}) };
  }
  if (background.kind === 'gradient' && background.from && background.to) {
    const angle = background.angle ?? 180;
    const on = onBackground(background.from);
    return {
      value: `linear-gradient(${angle}deg, ${cssColor(background.from)}, ${cssColor(background.to)})`,
      ...(on ? { on } : {}),
    };
  }
  return undefined;
}

/**
 * Color de texto legible sobre el fondo declarado por el nodo.
 *
 * Con un papel del tema se delega en el token que ya calculó
 * `themeToVars`; con un color explícito se resuelve aquí, que es el único sitio
 * donde ese valor se conoce. Un fondo que no se sabe leer no produce nada, y el
 * texto sigue heredando como antes.
 */
function onBackground(background: NodeColor): string | undefined {
  if (background.role !== 'inherit') {
    return ['primary', 'secondary', 'background'].includes(background.role)
      ? `var(--site-on-${background.role})`
      : undefined;
  }
  return background.custom ? readableForeground(background.custom) : undefined;
}

/**
 * `on-primary` significa «el color que se lee sobre esta superficie», no
 * literalmente el primario del tema: las plantillas lo usan igual sobre fondos
 * primarios y secundarios. Por eso resuelve primero al primer plano del propio
 * nodo y sólo cae al token global cuando el nodo no declara fondo.
 */
function colorValue(color: NodeColor): string {
  if (color.role === 'inherit') return color.custom ?? 'inherit';
  if (color.role === 'on-primary') return 'var(--node-on-bg, var(--site-on-primary))';
  // Un papel de marca **como texto** usa su variante legible, no el color puro.
  // El primario y el secundario están elegidos para pintar superficies y filetes,
  // donde la saturación es una virtud; leídos sobre un fondo claro se quedan por
  // debajo del umbral. La variante conserva el matiz y sí se lee, así que la
  // identidad no se pierde: el color pleno sigue usándose donde es fondo.
  if (color.role === 'primary') return 'var(--site-primary-readable, var(--site-primary))';
  if (color.role === 'secondary') return 'var(--site-secondary-readable, var(--site-secondary))';
  return `var(--site-${color.role})`;
}

/**
 * Traduce el estilo tipado a variables CSS. Los escalones se resuelven contra
 * los tokens del tema, de modo que una plantilla aporta valores y no HTML.
 */
export function styleToVars(style: NodeStyle | undefined): Record<string, string> {
  if (!style) return {};
  const vars: Record<string, string> = {};
  if (style.align) vars['--node-align'] = style.align;
  if (style.width) vars['--node-width'] = style.width;
  if (style.shadow) vars['--node-shadow'] = `var(--site-shadow-${style.shadow})`;
  // Un escalón delega en la variable del tema; un valor exacto se emite tal cual,
  // de modo que un `padding: 40` heredado sigue midiendo 40 px.
  const padBlock = dimensionToCss(style.spacing?.paddingBlock, 'space');
  const padInline = dimensionToCss(style.spacing?.paddingInline, 'space');
  const marginBlock = dimensionToCss(style.spacing?.marginBlock, 'space');
  const gap = dimensionToCss(style.spacing?.gap, 'space');
  const radius = dimensionToCss(style.border?.radius, 'radius');
  if (padBlock) vars['--node-pad-block'] = padBlock;
  if (padInline) vars['--node-pad-inline'] = padInline;
  if (marginBlock) vars['--node-margin-block'] = marginBlock;
  if (gap) vars['--node-gap'] = gap;
  if (radius) vars['--node-radius'] = radius;
  if (style.border?.style) vars['--node-border'] = `var(--site-border-${style.border.style})`;
  if (style.typography?.size) vars['--node-size'] = `var(--site-text-${style.typography.size})`;
  if (style.typography?.weight) vars['--node-weight'] = `var(--site-weight-${style.typography.weight})`;
  // Un nodo con fondo sólido publica **su** color de texto legible en
  // `--node-on-bg`. Se hereda a propósito: el titular y el párrafo que viven
  // dentro de una sección de marca no declaran color y deben leerse igual.
  const background = backgroundValue(style.background);
  if (background) {
    vars['--node-bg'] = background.value;
    if (background.on) vars['--node-on-bg'] = background.on;
  }
  if (style.color) {
    vars['--node-color'] = colorValue(style.color);
  }
  if (style.layout?.columns) vars['--node-columns'] = String(style.layout.columns);
  return vars;
}
