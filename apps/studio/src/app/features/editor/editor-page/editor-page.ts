import { NgTemplateOutlet } from '@angular/common';
import { CdkDrag, CdkDragDrop, CdkDragEnd, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, DestroyRef, HostListener, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type {
  BlockSize,
  BlockStyle,
  BlockType,
  BlockWidth,
  ButtonStyle,
  CollectionFilterMode,
  CollectionLayout,
  CollectionNode,
  ContentBlock,
  ContainerWidth,
  DecorIntensity,
  DecorKind,
  DecorSlot,
  GalleryColumns,
  ImageAspectRatio,
  ImageFit,
  ImagePosition,
  ImageNode,
  ImageShadow,
  NodeImageFit,
  NodeImageRatio,
  PageDocument,
  PreviewDevice,
  SectionDecor,
  SectionType,
  SectionVariant,
  ShadowStyle,
  SiteFont,
  SiteNode,
  SitePage,
  SiteSection,
  SurfaceStyle,
  SpacingScale,
  TemplateId,
  BorderStep,
  TextAlignment,
} from '@redpoll/site-model';

import {
  DECOR_INTENSITIES, DECOR_INTENSITY_LABELS, DECOR_KINDS, DECOR_KIND_LABELS, DECOR_SLOT_LABELS,
  findNodeById, findParent, fontStack, nodeChildren, resolvedDecor, variantContract, variantsForSection,
} from '@redpoll/site-model';

import { BLOCKS, SECTIONS, TEMPLATES, blockByType, sectionByType, templateById } from '../../../core/editor-catalog';
import { COLLECTION_EXAMPLES, collectionExample, createExampleCollection } from '../../../core/collection-examples';
import { THEME_PRESETS, normalizeTheme, themePresetById, type ThemePresetId } from '../../../core/theme-presets';
import { PAGE_PRESETS, type PagePresetId, pagePreset } from '../../../core/page-presets';
import { MediaStoreService } from '../../../core/media-store.service';
import { type BlockDropTarget, SiteWorkspaceService } from '../../../core/site-workspace.service';
import { themeToVars } from '../../../shared/document-renderer/site-document-renderer';
import { MediaImage } from '../../../shared/media-image/media-image';
import { MediaLibrary } from '../../../shared/media-library/media-library';
import { TemplatePreview } from '../../../shared/template-preview/template-preview';
import { EditorBottomSheet } from '../components/editor-bottom-sheet/editor-bottom-sheet';
import { EditorCanvas } from '../components/editor-canvas/editor-canvas';
import { EditorContextToolbar } from '../components/editor-context-toolbar/editor-context-toolbar';
import { EditorTopBar } from '../components/editor-top-bar/editor-top-bar';
import type { EditorPanelTab, EditorSheetState } from '../components/editor-ui.types';
import { EditorDragEngineService } from '../editor-drag-engine.service';

type PropertiesMode = 'site' | 'section' | 'block';
type PropertiesTab = 'content' | 'style' | 'layout' | 'image';

type DragData =
  | { origin: 'library'; kind: 'section'; type: SectionType }
  | { origin: 'library'; kind: 'block'; type: BlockType }
  | { origin: 'canvas'; kind: 'section'; sectionId: string }
  | { origin: 'canvas'; kind: 'block'; sectionId: string; blockId: string; type: BlockType };

interface SelectedEntry {
  block: ContentBlock;
  section: SiteSection;
  target: BlockDropTarget;
}

@Component({
  selector: 'app-editor-page',
  imports: [CdkDrag, CdkDragHandle, CdkDropList, NgTemplateOutlet, ReactiveFormsModule, RouterLink, MediaImage, MediaLibrary, TemplatePreview, EditorTopBar, EditorCanvas, EditorBottomSheet, EditorContextToolbar],
  templateUrl: './editor-page.html',
  styleUrl: './editor-page.scss',
})
export class EditorPage {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly media = inject(MediaStoreService);
  private lastTapAt = 0;
  private lastTapBlockId = '';
  private activeDropZone = '';
  private undoNoticeTimer: ReturnType<typeof setTimeout> | undefined;
  private dragPointerX = 0;
  private dragPointerY = 0;
  private activeBlockDrag: { blockId: string; sectionId: string } | null = null;
  private focalDragging: string | null = null;
  private readonly dragEngine = inject(EditorDragEngineService);
  protected readonly workspace = inject(SiteWorkspaceService);
  protected readonly siteId = this.route.snapshot.paramMap.get('projectId') ?? '';
  protected readonly site = computed(() => this.workspace.byId(this.siteId));
  protected readonly activePageId = signal(this.site()?.pages[0]?.id ?? '');
  protected readonly activePage = computed(() => this.site()?.pages.find((page) => page.id === this.activePageId()) ?? this.site()?.pages[0]);
  protected readonly sections = computed(() => this.activePage()?.sections ?? []);
  /** Páginas del documento: traen orden, visibilidad y home, que la proyección no. */
  protected readonly pageDocuments = computed(() => this.workspace.documentById(this.siteId)?.pages ?? []);
  /** Menú del sitio tal como lo verá el visitante. */
  protected readonly navigation = computed(() => this.workspace.navigation(this.siteId));
  /** Enlaces internos sin destino, recalculados con cada cambio del documento. */
  protected readonly brokenLinks = computed(() => this.workspace.brokenLinks(this.siteId));
  /** Cabecera y pie compartidos: se dibujan en toda página, no son suyos. */
  protected readonly shell = computed(() => this.workspace.shellOf(this.siteId));
  /**
   * Los tokens del tema para el lienzo, calculados con **la misma función** que
   * usa el renderer.
   *
   * Antes el lienzo escribía a mano cinco variables, así que el ancho de
   * contenido, la tipografía de títulos, las superficies, los bordes y la escala
   * no llegaban a verse mientras se editaba, aunque sí en la vista previa. Con
   * una sola fuente, editor y vista previa enseñan lo mismo por construcción.
   */
  protected readonly themeVars = computed(() => {
    const theme = this.site()?.theme;
    return theme ? themeToVars(theme) : {};
  });

  protected readonly pagePresets = PAGE_PRESETS;
  protected readonly themePresets = THEME_PRESETS;
  protected readonly presetPickerOpen = signal(false);
  protected readonly slugEditingId = signal<string | null>(null);
  protected readonly slugError = signal('');
  protected readonly blockCount = computed(() => this.sections().reduce((total, section) => total + this.countBlocks(section.blocks), 0));
  protected readonly blockDropListIds = computed(() => {
    const ids: string[] = [];
    for (const section of this.sections()) {
      ids.push(this.blockDropListId({ sectionId: section.id }));
      this.collectSlotIds(section.id, section.blocks, ids);
    }
    return ids;
  });
  protected readonly selectedBlockId = signal<string | null>(null);
  protected readonly selectedSectionId = signal<string | null>(null);
  protected readonly selectedEntry = computed<SelectedEntry | undefined>(() => {
    const selected = this.selectedBlockId();
    if (!selected) return undefined;
    for (const section of this.sections()) {
      const entry = this.findEntry(section, section.blocks, selected, { sectionId: section.id });
      if (entry) return entry;
    }
    return undefined;
  });
  protected readonly selectedBlock = computed(() => this.selectedEntry()?.block);
  protected readonly device = signal<PreviewDevice>(typeof window !== 'undefined' && window.innerWidth < 600 ? 'mobile' : 'desktop');
  protected readonly activeLibraryTab = signal<EditorPanelTab>('sections');
  protected readonly propertiesMode = signal<PropertiesMode>('site');
  protected readonly propertiesTab = signal<PropertiesTab>('content');
  protected readonly previewOpen = signal(false);
  protected readonly sheetState = signal<EditorSheetState>('peek');
  protected readonly inspectorOpen = signal(false);
  protected readonly fabOpen = signal(false);
  protected readonly dragStatus = signal('');
  protected readonly dragActive = signal(false);
  protected readonly dragKind = signal<'section' | 'block'>('block');
  protected readonly dragLabel = signal('');
  protected readonly dropBlocked = signal(false);
  protected readonly lastDroppedBlockId = signal<string | null>(null);
  protected readonly lastDroppedSectionId = signal<string | null>(null);
  protected readonly undoNotice = signal('');
  protected readonly editingBlockId = signal<string | null>(null);
  protected readonly canvasZoom = signal(1);
  protected readonly zooming = signal(false);
  protected readonly advancedOptions = signal(false);
  protected readonly catalogQuery = signal('');
  protected readonly templatePreviewId = signal<TemplateId | null>(null);
  protected readonly pendingSectionIndex = signal<number | undefined>(undefined);
  protected readonly copiedBlock = signal<ContentBlock | null>(null);
  protected readonly mediaLibraryOpen = signal(false);
  protected readonly mediaLibraryMode = signal<'single' | 'multiple'>('single');
  protected readonly mediaTargetBlockId = signal<string | null>(null);
  protected readonly mediaInitialSelection = computed<readonly string[]>(() => {
    const blockId = this.mediaTargetBlockId();
    if (!blockId) return [];
    const block = this.entryForBlock(blockId)?.block;
    if (block?.type === 'image') return block.assetId ? [block.assetId] : [];
    if (block?.type === 'gallery') return block.assetIds;
    return [];
  });
  protected readonly templates = TEMPLATES;
  protected readonly previewTemplate = computed(() => {
    const id = this.templatePreviewId();
    return id ? templateById(id) : undefined;
  });
  protected readonly sectionCatalog = SECTIONS.filter((section) => (
    ['header', 'hero', 'benefits', 'services', 'products', 'gallery', 'testimonials', 'pricing', 'faq', 'contact', 'cta', 'footer'] as readonly SectionType[]
  ).includes(section.type));
  protected readonly blockCatalog = BLOCKS;
  protected readonly simpleBlockCatalog = BLOCKS.filter((block) => (
    ['heading', 'text', 'image', 'button', 'card', 'icon', 'divider', 'spacer'] as readonly BlockType[]
  ).includes(block.type));
  protected readonly visibleSectionCatalog = computed(() => {
    const query = this.catalogQuery().trim().toLocaleLowerCase('es');
    return query ? this.sectionCatalog.filter((section) => `${section.name} ${section.description}`.toLocaleLowerCase('es').includes(query)) : this.sectionCatalog;
  });
  protected readonly visibleBlockCatalog = computed(() => {
    const query = this.catalogQuery().trim().toLocaleLowerCase('es');
    return query ? this.simpleBlockCatalog.filter((block) => `${block.name} ${block.description}`.toLocaleLowerCase('es').includes(query)) : this.simpleBlockCatalog;
  });
  protected readonly dragStartDelay = { touch: 280, mouse: 0 } as const;

  protected readonly blockEnterPredicate = (drag: CdkDrag<DragData>, drop: CdkDropList<BlockDropTarget>): boolean => {
    const data = drag.data;
    const target = drop.data;
    if (!data || data.kind !== 'block') return false;
    if (!target?.parentBlockId && this.dragPointerX && this.dragPointerY) {
      const pointed = document.elementFromPoint(this.dragPointerX, this.dragPointerY);
      const nested = pointed?.closest('.nested-drop-zone');
      if (nested && drop.element.nativeElement.contains(nested)) return false;
    }
    if (target?.parentBlockId && (data.type === 'container' || data.type === 'columns')) {
      this.invalidDrop('Los contenedores se organizan en la página, no dentro de otro contenedor.');
      return false;
    }
    return true;
  };

  protected readonly blockForm = new FormGroup({
    content: new FormControl('', { nonNullable: true }),
    alignment: new FormControl<TextAlignment>('left', { nonNullable: true }),
    textColor: new FormControl('', { nonNullable: true }),
    backgroundColor: new FormControl('', { nonNullable: true }),
    size: new FormControl<BlockSize>('medium', { nonNullable: true }),
    padding: new FormControl(16, { nonNullable: true }),
    margin: new FormControl(8, { nonNullable: true }),
    border: new FormControl(false, { nonNullable: true }),
    radius: new FormControl(12, { nonNullable: true }),
    width: new FormControl<BlockWidth>('full', { nonNullable: true }),
    link: new FormControl('#', { nonNullable: true }),
    alt: new FormControl('', { nonNullable: true }),
    bold: new FormControl(false, { nonNullable: true }),
    italic: new FormControl(false, { nonNullable: true }),
    imageFit: new FormControl<ImageFit>('cover', { nonNullable: true }),
    imagePosition: new FormControl<ImagePosition>('center', { nonNullable: true }),
    imageAspectRatio: new FormControl<ImageAspectRatio>('16:9', { nonNullable: true }),
    imageShadow: new FormControl<ImageShadow>('none', { nonNullable: true }),
    galleryColumns: new FormControl<GalleryColumns>(3, { nonNullable: true }),
    eyebrow: new FormControl('', { nonNullable: true }),
    body: new FormControl('', { nonNullable: true }),
  });

  protected readonly themeForm = new FormGroup({
    primary: new FormControl('#111111', { nonNullable: true }),
    secondary: new FormControl('#737373', { nonNullable: true }),
    background: new FormControl('#ffffff', { nonNullable: true }),
    text: new FormControl('#171717', { nonNullable: true }),
    font: new FormControl<SiteFont>('Inter', { nonNullable: true }),
    headingFont: new FormControl<SiteFont>('Inter', { nonNullable: true }),
    bodyFont: new FormControl<SiteFont>('Inter', { nonNullable: true }),
    scale: new FormControl(1, { nonNullable: true }),
    radius: new FormControl(8, { nonNullable: true }),
    buttonStyle: new FormControl<ButtonStyle>('rounded', { nonNullable: true }),
    shadow: new FormControl<ShadowStyle>('none', { nonNullable: true }),
    spacing: new FormControl<SpacingScale>('airy', { nonNullable: true }),
    containerWidth: new FormControl<ContainerWidth>('wide', { nonNullable: true }),
    surface: new FormControl<SurfaceStyle>('soft', { nonNullable: true }),
    border: new FormControl<BorderStep>('hairline', { nonNullable: true }),
  });

  constructor() {
    this.syncThemeForm();
    this.blockForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const blockId = this.selectedBlockId();
      if (!blockId) return;
      const value = this.blockForm.getRawValue();
      const style: BlockStyle = {
        alignment: value.alignment, textColor: value.textColor, backgroundColor: value.backgroundColor,
        size: value.size, padding: value.padding, margin: value.margin, border: value.border,
        radius: value.radius, width: value.width, link: value.link, alt: value.alt,
        bold: value.bold, italic: value.italic, imageFit: value.imageFit, imagePosition: value.imagePosition,
        imageAspectRatio: value.imageAspectRatio, imageShadow: value.imageShadow,
      };
      this.workspace.updateBlock(this.siteId, blockId, {
        content: value.content, style, columns: value.galleryColumns,
        eyebrow: value.eyebrow, body: value.body,
      });
    });
    this.themeForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.workspace.updateTheme(this.siteId, normalizeTheme(this.themeForm.getRawValue()));
    });
  }

  @HostListener('window:keydown', ['$event'])
  protected handleHistoryShortcut(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.dragActive()) {
      event.preventDefault();
      this.endDrag(true);
      return;
    }
    if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      const direction = event.key === 'ArrowUp' ? -1 : 1;
      const block = this.selectedEntry();
      const sectionId = this.selectedSectionId();
      if (block) this.moveBlock(block.section.id, block.block.id, direction);
      else if (sectionId) this.moveSection(sectionId, direction);
      else return;
      event.preventDefault();
      return;
    }
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 'z' && event.shiftKey) {
      event.preventDefault();
      this.redo();
    } else if (key === 'z') {
      event.preventDefault();
      this.undo();
    } else if (key === 'y') {
      event.preventDefault();
      this.redo();
    }
  }

  protected selectLibraryTab(tab: EditorPanelTab): void {
    this.activeLibraryTab.set(tab);
    this.catalogQuery.set('');
    if (this.sheetState() === 'peek') this.sheetState.set('half');
  }

  protected openSheet(tab: EditorPanelTab, state: EditorSheetState = 'half'): void {
    this.activeLibraryTab.set(tab);
    this.sheetState.set(state);
    this.fabOpen.set(false);
  }

  protected resetCanvasZoom(): void {
    this.canvasZoom.set(1);
    this.zooming.set(false);
  }

  protected selectDevice(device: PreviewDevice): void { this.device.set(device); }
  protected setCatalogQuery(event: Event): void { this.catalogQuery.set((event.currentTarget as HTMLInputElement).value); }
  protected selectPropertiesMode(mode: PropertiesMode): void { this.propertiesMode.set(mode); }

  // ── Composición de la sección seleccionada ──────────────────────────────
  protected readonly fontStack = fontStack;
  protected readonly decorKinds = DECOR_KINDS;
  protected readonly decorIntensities = DECOR_INTENSITIES;
  protected readonly decorKindLabel = (kind: (typeof DECOR_KINDS)[number]): string => DECOR_KIND_LABELS[kind];
  protected readonly decorIntensityLabel = (level: (typeof DECOR_INTENSITIES)[number]): string => DECOR_INTENSITY_LABELS[level];
  protected readonly decorSlotLabel = (slot: DecorSlot): string => DECOR_SLOT_LABELS[slot];

  protected readonly selectedSection = computed(() => {
    const id = this.selectedSectionId() ?? this.selectedEntry()?.section.id;
    return id ? this.sections().find((section) => section.id === id) : undefined;
  });

  /** Variantes disponibles para el tipo de la sección seleccionada. */
  protected readonly sectionVariants = computed(() => {
    const section = this.selectedSection();
    return section ? variantsForSection(section.type) : [];
  });

  /** Ranuras que la variante actual reserva, con el adorno vigente en cada una. */
  protected readonly sectionDecorSlots = computed(() => {
    const section = this.selectedSection();
    if (!section?.variant) return [];
    const slots = variantContract(section.variant)?.decorSlots ?? [];
    const active = resolvedDecor(section.variant, section.decor);
    return slots.map((slot) => ({
      slot,
      current: active.find((decor) => decor.slot === slot)
        ?? { slot, kind: 'none' as const, intensity: 'subtle' as const },
    }));
  });

  protected decorOf(section: SiteSection): readonly SectionDecor[] {
    return resolvedDecor(section.variant, section.decor);
  }

  protected changeSectionVariant(value: string): void {
    const section = this.selectedSection();
    const site = this.site();
    if (!section || !site) return;
    this.workspace.setSectionVariant(site.id, section.id, (value || null) as SectionVariant | null);
  }

  protected changeDecorKind(slot: DecorSlot, kind: string): void {
    const entry = this.sectionDecorSlots().find((item) => item.slot === slot);
    this.applyDecor(slot, kind as DecorKind, entry?.current.intensity ?? 'subtle');
  }

  protected changeDecorIntensity(slot: DecorSlot, intensity: string): void {
    const entry = this.sectionDecorSlots().find((item) => item.slot === slot);
    this.applyDecor(slot, entry?.current.kind ?? 'none', intensity as DecorIntensity);
  }

  private applyDecor(slot: DecorSlot, kind: DecorKind, intensity: DecorIntensity): void {
    const section = this.selectedSection();
    const site = this.site();
    if (!section || !site) return;
    this.workspace.setSectionDecor(site.id, section.id, { slot, kind, intensity });
  }
  protected selectPropertiesTab(tab: PropertiesTab): void { this.propertiesTab.set(tab); }

  protected selectPage(pageId: string): void {
    this.activePageId.set(pageId);
    this.selectedBlockId.set(null);
    this.selectedSectionId.set(null);
    this.editingBlockId.set(null);
  }

  protected addPage(): void {
    const number = (this.site()?.pages.length ?? 0) + 1;
    const pageId = this.workspace.addPage(this.siteId, `Página ${number}`);
    this.selectPage(pageId);
    this.addSection('hero');
    this.sheetState.set('peek');
    this.fabOpen.set(false);
    this.presetPickerOpen.set(false);
  }

  /** Alta por tipo: la página nace con las secciones reales del preset. */
  protected addPageFromPreset(presetId: PagePresetId): void {
    const preset = pagePreset(presetId);
    const pageId = this.workspace.addPage(this.siteId, preset.name, presetId);
    this.presetPickerOpen.set(false);
    this.selectPage(pageId);
    this.notifyUndo(`Página «${preset.name}» creada con ${preset.sections.length} secciones.`);
  }

  protected pageMeta(pageId: string): PageDocument | undefined {
    return this.pageDocuments().find((page) => page.id === pageId);
  }

  protected startSlugEdit(pageId: string): void {
    this.slugError.set('');
    this.slugEditingId.set(pageId);
  }

  protected applySlug(pageId: string, value: string): void {
    const error = this.workspace.setPageSlug(this.siteId, pageId, value);
    if (error) {
      this.slugError.set(error.message);
      return;
    }
    this.slugError.set('');
    this.slugEditingId.set(null);
  }

  protected cancelSlugEdit(): void {
    this.slugError.set('');
    this.slugEditingId.set(null);
  }

  /**
   * Un clic en el menú del sitio.
   *
   * En vista previa navega de verdad —es lo que hará el visitante— y en edición
   * también abre la página, porque tocar un enlace del menú esperando quedarse
   * donde estabas no es lo que nadie espera. El `href` real se mantiene para que
   * el enlace se pueda copiar y para que se lea como un enlace, pero se cancela
   * la navegación del navegador: el sitio todavía no vive en esas rutas.
   */
  protected followNavigation(event: Event, pageId: string): void {
    event.preventDefault();
    event.stopPropagation();
    if (pageId !== this.activePageId()) this.selectPage(pageId);
  }

  // ── Pestañas y acordeón ───────────────────────────────────────────────────

  /** El nodo de paneles detrás del bloque seleccionado, si lo es. */
  protected panelHost(blockId: string): SiteNode | undefined {
    const document = this.workspace.documentById(this.siteId);
    const node = document ? findNodeById(document, blockId)?.node : undefined;
    return node?.type === 'tabs' || node?.type === 'accordion' ? node : undefined;
  }

  protected panelsOf(blockId: string): readonly SiteNode[] {
    const host = this.panelHost(blockId);
    return host ? nodeChildren(host) : [];
  }

  protected panelLabel(panel: SiteNode): string {
    return (panel as { label?: string; title?: string }).label ?? (panel as { title?: string }).title ?? panel.name;
  }

  protected renamePanel(panelId: string, label: string): void {
    if (!this.workspace.renamePanel(this.siteId, panelId, label)) {
      this.notifyUndo(this.workspace.lastError()?.message ?? 'No se pudo renombrar.');
    }
  }

  /** Añadir duplica el último panel: uno vacío obliga a rellenarlo antes de ver nada. */
  protected addPanel(hostId: string): void {
    const panels = this.panelsOf(hostId);
    const last = panels[panels.length - 1];
    if (!last) return;
    if (this.workspace.duplicatePanel(this.siteId, last.id)) this.notifyUndo('Panel añadido.');
  }

  protected duplicatePanel(panelId: string): void {
    if (this.workspace.duplicatePanel(this.siteId, panelId)) this.notifyUndo('Panel duplicado.');
  }

  protected removePanel(panelId: string): void {
    if (this.workspace.removePanel(this.siteId, panelId)) {
      this.selectedBlockId.set(null);
      this.notifyUndo('Panel eliminado.');
      return;
    }
    this.notifyUndo(this.workspace.lastError()?.message ?? 'No se pudo eliminar el panel.');
  }

  protected movePanel(hostId: string, panelId: string, direction: -1 | 1): void {
    const panels = this.panelsOf(hostId);
    const from = panels.findIndex((panel) => panel.id === panelId);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= panels.length) return;
    this.workspace.movePanel(this.siteId, panelId, to);
  }

  protected setDefaultTab(tabsId: string, index: number): void {
    this.workspace.updateTabs(this.siteId, tabsId, { defaultTab: index });
  }

  protected toggleTabDisabled(tabId: string, disabled: boolean): void {
    this.workspace.setTabDisabled(this.siteId, tabId, disabled);
  }

  protected setAccordionMode(accordionId: string, multiple: boolean): void {
    this.workspace.updateAccordion(this.siteId, accordionId, { multiple });
  }

  protected setAccordionFirstOpen(accordionId: string, firstOpen: boolean): void {
    this.workspace.updateAccordion(this.siteId, accordionId, { firstOpen });
  }

  protected setAccordionIcon(accordionId: string, icon: 'chevron' | 'plus'): void {
    this.workspace.updateAccordion(this.siteId, accordionId, { icon });
  }

  // ── Colecciones ───────────────────────────────────────────────────────────

  /**
   * La colección detrás del bloque seleccionado.
   *
   * El canvas la proyecta como contenedor —es lo que sabe dibujar—, así que el
   * inspector va al documento para saber que lo que hay debajo es una serie y no
   * una caja cualquiera.
   */
  protected collectionNode(blockId: string): CollectionNode | undefined {
    const document = this.workspace.documentById(this.siteId);
    const found = document ? findNodeById(document, blockId) : undefined;
    return found?.node.type === 'collection' ? found.node : undefined;
  }

  /** La colección que contiene al bloque seleccionado, si es una pieza suya. */
  protected parentCollection(blockId: string): CollectionNode | undefined {
    const document = this.workspace.documentById(this.siteId);
    const parent = document ? findParent(document, blockId) : undefined;
    return parent?.type === 'collection' ? parent : undefined;
  }

  protected readonly collectionLayouts: readonly { value: CollectionLayout; label: string }[] = [
    { value: 'grid', label: 'Rejilla' },
    { value: 'list', label: 'Lista' },
    { value: 'horizontal', label: 'Fila' },
    { value: 'carousel', label: 'Carrusel' },
    { value: 'featured', label: 'Destacado' },
  ];

  protected setCollectionLayout(collectionId: string, layout: CollectionLayout): void {
    this.workspace.updateCollection(this.siteId, collectionId, { layout });
  }

  protected setCollectionColumns(collectionId: string, columns: string): void {
    const value = Number(columns);
    if (value !== 2 && value !== 3 && value !== 4) return;
    this.workspace.updateCollection(this.siteId, collectionId, { columns: value });
  }

  /**
   * Añadir copia la última pieza en vez de inventar una nueva: una serie es de
   * piezas equivalentes, y una tarjeta en blanco entre tarjetas llenas obliga a
   * rellenarla antes de poder enseñar nada.
   */
  protected addCollectionItem(collectionId: string): void {
    const collection = this.collectionNode(collectionId);
    const last = collection?.children[collection.children.length - 1];
    if (!last) return;
    if (this.workspace.duplicateCollectionItem(this.siteId, last.id)) {
      this.notifyUndo('Pieza añadida a la colección.');
    }
  }

  protected duplicateCollectionItem(itemId: string): void {
    if (this.workspace.duplicateCollectionItem(this.siteId, itemId)) {
      this.notifyUndo('Pieza duplicada.');
    }
  }

  /** Si es la última, la operación lo rechaza y el editor lo cuenta. */
  protected removeCollectionItem(itemId: string): void {
    if (this.workspace.removeCollectionItem(this.siteId, itemId)) {
      this.selectedBlockId.set(null);
      this.notifyUndo('Pieza eliminada.');
      return;
    }
    this.notifyUndo(this.workspace.lastError()?.message ?? 'No se pudo eliminar la pieza.');
  }

  protected moveCollectionItem(itemId: string, direction: -1 | 1): void {
    const collection = this.parentCollection(itemId);
    if (!collection) return;
    const from = collection.children.findIndex((child) => child.id === itemId);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= collection.children.length) return;
    this.workspace.moveCollectionItem(this.siteId, itemId, to);
  }

  protected collectionItemIndex(itemId: string): number {
    return this.parentCollection(itemId)?.children.findIndex((child) => child.id === itemId) ?? -1;
  }

  // ── Series de ejemplo ─────────────────────────────────────────────────────

  protected readonly collectionExamples = COLLECTION_EXAMPLES;

  /**
   * Inserta una composición entera en la sección elegida.
   *
   * Es la única vía que hay hoy para crear una colección desde el editor: el
   * catálogo anterior sólo sabe de bloques sueltos y una serie es un árbol.
   */
  protected addExampleCollection(exampleId: string): void {
    let sectionId = this.selectedSectionId() ?? this.sections()[0]?.id;
    if (!sectionId) sectionId = this.workspace.addSection(this.siteId, 'features', undefined, this.activePageId());
    const collection = createExampleCollection(collectionExample(exampleId));
    if (!this.workspace.insertNode(this.siteId, sectionId, collection)) {
      this.notifyUndo('No se ha podido añadir la serie aquí.');
      return;
    }
    this.selectBlock(sectionId, collection.id);
    this.sheetState.set('peek');
    this.notifyUndo(`${collection.name} añadida.`);
  }

  // ── Grupos para filtrar ───────────────────────────────────────────────────
  //
  // «Grupo» y no «categoría» ni «taxonomía»: el usuario junta piezas que van
  // juntas y les pone nombre. El identificador lo pone el editor por debajo.

  protected addCategory(collectionId: string): void {
    const total = this.collectionNode(collectionId)?.filters?.categories.length ?? 0;
    // Nace con nombre provisional y editable en el sitio: pedirlo en un diálogo
    // corta la faena para escribir algo que se cambia en dos segundos.
    if (!this.workspace.addCollectionCategory(this.siteId, collectionId, `Grupo ${total + 1}`)) {
      this.notifyUndo('No se ha podido crear el grupo.');
    }
  }

  protected renameCategory(collectionId: string, categoryId: string, label: string): void {
    if (!this.workspace.renameCollectionCategory(this.siteId, collectionId, categoryId, label)) {
      this.notifyUndo('Un grupo necesita nombre.');
    }
  }

  protected removeCategory(collectionId: string, categoryId: string): void {
    if (this.workspace.removeCollectionCategory(this.siteId, collectionId, categoryId)) {
      this.notifyUndo('Grupo eliminado. Las piezas siguen en la página.');
    }
  }

  protected moveCategory(collectionId: string, from: number, to: number): void {
    this.workspace.moveCollectionCategory(this.siteId, collectionId, from, to);
  }

  protected setFilterMode(collectionId: string, mode: string): void {
    this.workspace.updateCollectionFilters(this.siteId, collectionId, { mode: mode as CollectionFilterMode });
  }

  protected setFilterSearch(collectionId: string, search: boolean): void {
    this.workspace.updateCollectionFilters(this.siteId, collectionId, { search });
  }

  protected setFilterAllLabel(collectionId: string, allLabel: string): void {
    this.workspace.updateCollectionFilters(this.siteId, collectionId, { allLabel });
  }

  protected cardHasCategory(cardId: string, categoryId: string): boolean {
    const document = this.workspace.documentById(this.siteId);
    const found = document ? findNodeById(document, cardId) : undefined;
    return found?.node.type === 'card' && found.node.categories?.includes(categoryId) === true;
  }

  /** Marcar y desmarcar en el sitio: una pieza puede estar en varios grupos. */
  protected toggleCardCategory(cardId: string, categoryId: string): void {
    const document = this.workspace.documentById(this.siteId);
    const found = document ? findNodeById(document, cardId) : undefined;
    if (found?.node.type !== 'card') return;
    const current = found.node.categories ?? [];
    const next = current.includes(categoryId)
      ? current.filter((entry) => entry !== categoryId)
      : [...current, categoryId];
    this.workspace.setCardCategories(this.siteId, cardId, next);
  }

  // ── Imagen ────────────────────────────────────────────────────────────────

  /**
   * El nodo v3 detrás del bloque seleccionado.
   *
   * El identificador de un bloque proyectado **es** el del nodo que lo ancla, así
   * que no hace falta traducir nada para leer las propiedades que el canvas
   * anterior no sabe mostrar.
   */
  protected imageNode(blockId: string): ImageNode | undefined {
    const document = this.workspace.documentById(this.siteId);
    const found = document ? findNodeById(document, blockId) : undefined;
    return found?.node.type === 'image' ? found.node : undefined;
  }

  protected readonly imageRatioOptions: readonly { value: NodeImageRatio; label: string }[] = [
    { value: 'original', label: 'Original' },
    { value: '1:1', label: 'Cuadrada 1:1' },
    { value: '4:3', label: 'Clásica 4:3' },
    { value: '3:2', label: 'Foto 3:2' },
    { value: '16:9', label: 'Panorámica 16:9' },
    { value: '9:16', label: 'Vertical 9:16' },
    { value: '21:9', label: 'Cine 21:9' },
    { value: '3:4', label: 'Retrato 3:4' },
  ];

  protected setImageFit(blockId: string, fit: NodeImageFit): void {
    this.workspace.updateImage(this.siteId, blockId, { fit });
  }

  protected setImageRatio(blockId: string, ratio: NodeImageRatio): void {
    this.workspace.updateImage(this.siteId, blockId, { ratio });
  }

  protected setImageCaption(blockId: string, caption: string): void {
    this.workspace.updateImage(this.siteId, blockId, { caption: caption.trim() });
  }

  protected setImageDecorative(blockId: string, decorative: boolean): void {
    this.workspace.updateImage(this.siteId, blockId, { decorative });
  }

  protected focalLabel(blockId: string): string {
    const node = this.imageNode(blockId);
    return `${Math.round(node?.focalX ?? 50)}% desde la izquierda, ${Math.round(node?.focalY ?? 50)}% desde arriba`;
  }

  /**
   * Punto focal continuo sobre la miniatura.
   *
   * Se escucha `pointer*` y no `mouse*` ni `touch*` por separado: es el mismo
   * gesto con dedo, ratón o lápiz, y duplicarlo acabaría con dos implementaciones
   * que divergen. La captura del puntero mantiene el arrastre aunque el dedo se
   * salga de la miniatura.
   */
  protected startFocalDrag(blockId: string, event: PointerEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.focalDragging = blockId;
    this.applyFocalFromPointer(blockId, event);
  }

  protected moveFocalDrag(blockId: string, event: PointerEvent): void {
    if (this.focalDragging !== blockId) return;
    event.preventDefault();
    this.applyFocalFromPointer(blockId, event);
  }

  protected endFocalDrag(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.focalDragging = null;
  }

  /** Con teclado el foco se mueve de cinco en cinco: suficiente para afinar. */
  protected nudgeFocal(blockId: string, event: KeyboardEvent): void {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const node = this.imageNode(blockId);
    this.workspace.updateImage(this.siteId, blockId, {
      focalX: (node?.focalX ?? 50) + step[0],
      focalY: (node?.focalY ?? 50) + step[1],
    });
  }

  private applyFocalFromPointer(blockId: string, event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (!box.width || !box.height) return;
    this.workspace.updateImage(this.siteId, blockId, {
      focalX: ((event.clientX - box.left) / box.width) * 100,
      focalY: ((event.clientY - box.top) / box.height) * 100,
    });
  }

  /** Ocultar del menú no despublica: la página sigue existiendo y siendo enlazable. */
  protected togglePageInNavigation(pageId: string): void {
    const page = this.pageMeta(pageId);
    if (!page) return;
    this.workspace.setPageInNavigation(this.siteId, pageId, !page.navigation.visible);
  }

  protected renamePage(pageId: string): void {
    const current = this.site()?.pages.find((page) => page.id === pageId);
    if (!current) return;
    const name = window.prompt('Nombre de la página', current.name)?.trim();
    if (name) this.workspace.renamePage(this.siteId, pageId, name);
  }

  protected duplicatePage(pageId: string): void {
    const duplicateId = this.workspace.duplicatePage(this.siteId, pageId);
    if (duplicateId) {
      this.selectPage(duplicateId);
      this.notifyUndo('Página duplicada.');
    }
  }

  protected removePage(pageId: string): void {
    const pages = this.site()?.pages ?? [];
    if (pages.length <= 1 || !window.confirm('¿Eliminar esta página y todo su contenido?')) return;
    const index = pages.findIndex((page) => page.id === pageId);
    if (!this.workspace.deletePage(this.siteId, pageId)) return;
    const remaining = this.site()?.pages ?? [];
    this.selectPage(remaining[Math.min(index, remaining.length - 1)]?.id ?? '');
    this.notifyUndo('Página eliminada.');
  }

  protected setHomePage(pageId: string): void {
    this.workspace.setHomePage(this.siteId, pageId);
    this.notifyUndo('Página de inicio actualizada.');
  }

  protected movePage(pageId: string, direction: -1 | 1): void {
    const index = this.site()?.pages.findIndex((page) => page.id === pageId) ?? -1;
    if (index < 0) return;
    this.workspace.reorderPage(this.siteId, index, index + direction);
  }

  protected dropPage(event: CdkDragDrop<SitePage[]>): void {
    this.workspace.reorderPage(this.siteId, event.previousIndex, event.currentIndex);
    this.notifyUndo('Página reordenada.');
  }

  protected moveSelectedSectionToPage(pageId: string): void {
    const sectionId = this.selectedSectionId();
    if (!sectionId || pageId === this.activePageId()) return;
    this.workspace.moveSectionToPage(this.siteId, sectionId, pageId);
    this.selectPage(pageId);
    this.selectSection(sectionId);
    this.notifyUndo('Sección movida a otra página.');
  }

  protected renameSite(name: string): void { this.workspace.renameSite(this.siteId, name); }

  protected addSection(type: SectionType, index = this.pendingSectionIndex()): void {
    const sectionId = this.workspace.addSection(this.siteId, type, index, this.activePageId());
    this.pendingSectionIndex.set(undefined);
    this.selectedSectionId.set(sectionId);
    this.selectedBlockId.set(null);
    this.sheetState.set('peek');
    this.confirmSectionDrop(sectionId);
    this.notifyUndo(`${sectionByType(type).name} añadida.`);
  }

  protected requestSectionInsert(sectionId: string, after: boolean): void {
    const index = this.sections().findIndex((section) => section.id === sectionId);
    this.pendingSectionIndex.set(Math.max(0, index + (after ? 1 : 0)));
    this.openSheet('sections');
  }

  protected addBlock(type: BlockType, requestedTarget?: BlockDropTarget, index?: number): void {
    let target = requestedTarget ?? this.preferredTarget();
    if (!target) {
      const sectionId = this.workspace.addSection(this.siteId, 'hero', undefined, this.activePageId());
      target = { sectionId };
    }
    const blockId = this.workspace.addBlockTo(this.siteId, target, type, index);
    this.selectBlock(target.sectionId, blockId);
    this.sheetState.set('peek');
    this.confirmBlockDrop(blockId);
    this.notifyUndo(`${this.blockName(type)} añadido.`);
  }

  protected selectSection(sectionId: string): void {
    this.selectedSectionId.set(sectionId);
    this.selectedBlockId.set(null);
    this.editingBlockId.set(null);
    // Seleccionar una sección abre sus propiedades de composición: es lo que el
    // usuario acaba de señalar, y donde vive el cambio de diseño.
    this.propertiesMode.set('section');
  }

  protected selectBlock(sectionId: string, blockId: string): void {
    this.selectedSectionId.set(sectionId);
    this.selectedBlockId.set(blockId);
    const entry = this.findEntryById(sectionId, blockId);
    if (!entry) return;
    this.blockForm.setValue({
      content: entry.block.content,
      ...entry.block.style,
      galleryColumns: entry.block.type === 'gallery' ? entry.block.columns : 3,
      eyebrow: entry.block.type === 'card' ? entry.block.eyebrow : '',
      body: entry.block.type === 'card' ? entry.block.body : '',
    }, { emitEvent: false });
    this.propertiesMode.set('block');
  }

  protected clearSelection(): void {
    this.selectedBlockId.set(null);
    this.selectedSectionId.set(null);
    this.editingBlockId.set(null);
    this.inspectorOpen.set(false);
    this.propertiesMode.set('site');
  }

  protected handleBlockTap(sectionId: string, blockId: string): void {
    if (this.dragActive()) return;
    const now = Date.now();
    const doubleTap = this.lastTapBlockId === blockId && now - this.lastTapAt < 380;
    this.selectBlock(sectionId, blockId);
    if (doubleTap && this.isDirectText(this.selectedBlock()?.type ?? 'divider')) this.beginInlineEdit(blockId);
    this.lastTapBlockId = blockId;
    this.lastTapAt = now;
  }

  protected beginInlineEdit(blockId: string): void {
    this.editingBlockId.set(blockId);
    this.focusEditable(blockId);
  }

  protected finishInlineEdit(): void {
    this.editingBlockId.set(null);
    (document.activeElement as HTMLElement | null)?.blur?.();
  }

  protected editInline(blockId: string, event: Event): void {
    const content = (event.currentTarget as HTMLElement).innerText.replace(/\n{3,}/g, '\n\n').trimEnd();
    const block = this.selectedBlockId() === blockId ? this.selectedBlock() : undefined;
    if (block?.content === content) return;
    this.blockForm.controls.content.setValue(content, { emitEvent: false });
    this.workspace.updateBlock(this.siteId, blockId, { content });
  }

  protected focusEditable(blockId: string): void {
    this.editingBlockId.set(blockId);
    const current = document.getElementById(`editable-${blockId}`);
    current?.setAttribute('contenteditable', 'true');
    current?.focus();
    setTimeout(() => {
      const element = document.getElementById(`editable-${blockId}`);
      element?.focus();
      if (element) document.getSelection()?.selectAllChildren(element);
    });
  }

  protected openInspector(tab: PropertiesTab): void {
    this.propertiesMode.set('block');
    this.propertiesTab.set(tab);
    this.inspectorOpen.set(true);
  }

  protected editSection(sectionId: string): void {
    const section = this.sections().find((item) => item.id === sectionId);
    const firstBlock = section?.blocks[0];
    if (!firstBlock) {
      this.selectSection(sectionId);
      this.openSheet('components');
      return;
    }
    this.selectBlock(sectionId, firstBlock.id);
    this.editBlock(firstBlock);
  }

  protected editBlock(block: ContentBlock): void {
    if (this.isDirectText(block.type)) {
      this.beginInlineEdit(block.id);
    } else if (this.isMedia(block.type)) {
      this.openMediaLibrary(block.id);
    } else {
      this.openInspector('content');
    }
  }

  protected toggleFormat(control: 'bold' | 'italic'): void {
    this.blockForm.controls[control].setValue(!this.blockForm.controls[control].value);
  }

  protected cycleImageFit(): void {
    this.blockForm.controls.imageFit.setValue(this.blockForm.controls.imageFit.value === 'cover' ? 'contain' : 'cover');
  }

  protected cycleImagePosition(): void {
    const order: ImagePosition[] = ['top-left', 'top-center', 'top-right', 'center-left', 'center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right'];
    const current = order.indexOf(this.blockForm.controls.imagePosition.value);
    this.blockForm.controls.imagePosition.setValue(order[(current + 1) % order.length]!);
  }

  protected setImagePosition(position: ImagePosition): void {
    this.blockForm.controls.imagePosition.setValue(position);
  }

  protected cycleBlockRadius(): void {
    const radius = this.blockForm.controls.radius.value;
    this.blockForm.controls.radius.setValue(radius < 12 ? 16 : radius < 28 ? 32 : 0);
  }

  protected toggleButtonStyle(): void {
    this.blockForm.controls.border.setValue(!this.blockForm.controls.border.value);
  }

  protected setSelectedLink(event: Event): void {
    this.blockForm.controls.link.setValue((event.currentTarget as HTMLInputElement).value);
  }

  protected setSelectedAlt(event: Event): void {
    this.blockForm.controls.alt.setValue((event.currentTarget as HTMLInputElement).value);
  }

  protected removeBlock(blockId: string): void {
    const label = this.selectedBlock()?.id === blockId ? this.blockName(this.selectedBlock()!.type) : 'Elemento';
    this.workspace.deleteBlock(this.siteId, blockId);
    if (this.selectedBlockId() === blockId) {
      this.selectedBlockId.set(null);
      this.propertiesMode.set('site');
      this.inspectorOpen.set(false);
    }
    this.editingBlockId.set(null);
    this.notifyUndo(`${label} eliminado.`);
  }

  protected duplicateBlock(blockId: string): void {
    const duplicateId = this.workspace.duplicateBlock(this.siteId, blockId);
    const sectionId = this.selectedEntry()?.section.id;
    if (duplicateId && sectionId) this.selectBlock(sectionId, duplicateId);
    if (duplicateId) {
      this.confirmBlockDrop(duplicateId);
      this.notifyUndo('Elemento duplicado.');
    }
  }

  protected copyBlock(block: ContentBlock): void {
    this.copiedBlock.set(structuredClone(block));
    this.dragStatus.set('Elemento copiado. Usa + para pegarlo donde quieras.');
    setTimeout(() => this.dragStatus.set(''), 1800);
  }

  protected pasteCopied(): void {
    const copied = this.copiedBlock();
    const target = this.preferredTarget();
    if (!copied || !target) return;
    const blockId = this.workspace.insertBlockCopy(this.siteId, target, copied);
    this.selectBlock(target.sectionId, blockId);
    this.fabOpen.set(false);
  }

  protected removeSection(sectionId: string): void {
    const name = this.sections().find((section) => section.id === sectionId)?.name ?? 'Sección';
    const selectedWasInside = this.selectedEntry()?.section.id === sectionId || this.selectedSectionId() === sectionId;
    this.workspace.deleteSection(this.siteId, sectionId);
    if (selectedWasInside) {
      this.selectedBlockId.set(null);
      this.selectedSectionId.set(null);
      this.propertiesMode.set('site');
    }
    this.notifyUndo(`${name} eliminada.`);
  }

  protected duplicateSection(sectionId: string): void {
    const duplicateId = this.workspace.duplicateSection(this.siteId, sectionId);
    if (duplicateId) {
      this.selectSection(duplicateId);
      this.confirmSectionDrop(duplicateId);
      this.notifyUndo('Sección duplicada.');
    }
  }

  protected moveBlock(sectionId: string, blockId: string, direction: -1 | 1): void {
    this.workspace.moveBlock(this.siteId, sectionId, blockId, direction);
    this.notifyUndo('Elemento movido.');
  }

  protected moveSection(sectionId: string, direction: -1 | 1): void {
    this.workspace.moveSection(this.siteId, sectionId, direction);
    this.notifyUndo('Sección movida.');
  }

  protected dropSection(event: CdkDragDrop<SiteSection[]>): void {
    const data = event.item.data as DragData;
    const targetIndex = this.dragEngine.sectionIndex(event.currentIndex);
    if (event.previousContainer === event.container && data.origin === 'canvas' && data.kind === 'section') {
      this.workspace.reorderSection(this.siteId, event.previousIndex, targetIndex, this.activePageId());
      this.selectSection(data.sectionId);
      this.confirmSectionDrop(data.sectionId);
      this.notifyUndo('Sección movida.');
    } else if (data.origin === 'library' && data.kind === 'section') {
      this.addSection(data.type, targetIndex);
    }
    this.endDrag();
  }

  protected dropBlock(event: CdkDragDrop<any, any, DragData>, target: BlockDropTarget): void {
    const data = event.item.data;
    const pointerX = this.dragPointerX || event.dropPoint.x;
    const pointerY = this.dragPointerY || event.dropPoint.y;
    this.dragEngine.track(pointerX, pointerY);
    const resolved = this.dragEngine.blockTarget(target);
    const resolvedTarget = resolved?.target ?? target;
    const targetIndex = resolved?.index === Number.MAX_SAFE_INTEGER ? event.currentIndex : (resolved?.index ?? event.currentIndex);
    if (data.origin === 'canvas' && data.kind === 'block') {
      this.workspace.relocateBlock(this.siteId, data.blockId, resolvedTarget, targetIndex);
      this.selectBlock(resolvedTarget.sectionId, data.blockId);
      this.confirmBlockDrop(data.blockId);
      this.notifyUndo('Elemento movido.');
    } else if (data.origin === 'library' && data.kind === 'block') {
      this.addBlock(data.type, resolvedTarget, targetIndex);
    }
    this.endDrag();
  }

  protected startDrag(label: string, kind: 'section' | 'block' = 'block'): void {
    this.dragActive.set(true);
    this.dragKind.set(kind);
    this.dragLabel.set(label);
    this.dropBlocked.set(false);
    this.dragStatus.set(`Moviendo ${label}. Acércalo a una zona violeta.`);
    this.dragEngine.start(kind, label);
  }

  protected startLibraryDrag(label: string, kind: 'section' | 'block'): void {
    this.startDrag(label, kind);
    this.sheetState.set('peek');
  }

  protected startBlockDrag(blockId: string, sectionId: string, label: string): void {
    this.activeBlockDrag = { blockId, sectionId };
    this.startDrag(label, 'block');
  }

  protected finishBlockDrag(event: CdkDragEnd<DragData>): void {
    const active = this.activeBlockDrag;
    this.dragEngine.track(this.dragPointerX || event.dropPoint.x, this.dragPointerY || event.dropPoint.y);
    const resolved = this.dragEngine.blockTarget();
    const target = resolved?.target;
    if (active && target) {
      const current = this.selectedEntry()?.target;
      const alreadyThere = current?.sectionId === target.sectionId
        && current.parentBlockId === target.parentBlockId
        && current.slotIndex === target.slotIndex;
      if (!alreadyThere) {
        this.workspace.relocateBlock(this.siteId, active.blockId, target, resolved?.index ?? Number.MAX_SAFE_INTEGER);
        this.selectBlock(target.sectionId, active.blockId);
        this.confirmBlockDrop(active.blockId);
        this.notifyUndo('Elemento movido.');
      }
    }
    this.activeBlockDrag = null;
    this.endDrag();
  }

  protected trackPointer(event: PointerEvent): void {
    this.dragPointerX = event.clientX;
    this.dragPointerY = event.clientY;
    if (this.dragActive()) {
      this.dragEngine.track(event.clientX, event.clientY);
      this.dragStatus.set(this.dragEngine.announcement());
    }
  }

  protected trackTouch(event: TouchEvent): void {
    const touch = event.touches[0];
    if (!touch) return;
    this.dragPointerX = touch.clientX;
    this.dragPointerY = touch.clientY;
    if (this.dragActive()) {
      this.dragEngine.track(touch.clientX, touch.clientY);
      this.dragStatus.set(this.dragEngine.announcement());
    }
  }

  protected validDrop(zone = 'Zona de inserción'): void {
    this.activeDropZone = zone;
    this.dropBlocked.set(false);
    this.dragStatus.set(`${zone}: suelta para insertar.`);
  }

  protected invalidDrop(message = 'No puedes colocar el elemento aquí.'): void {
    this.dropBlocked.set(true);
    this.dragStatus.set(message);
  }

  protected endDrag(cancelled = false): void {
    this.dragPointerX = 0;
    this.dragPointerY = 0;
    this.activeDropZone = '';
    this.dragActive.set(false);
    this.dropBlocked.set(false);
    if (cancelled) this.dragEngine.cancel();
    else this.dragEngine.finish();
    setTimeout(() => this.dragStatus.set(''), 700);
  }

  protected ignoreLibraryDrop(): void {
    this.dragStatus.set('El panel es solo una fuente. Suelta el elemento dentro de la página.');
    setTimeout(() => this.dragStatus.set(''), 1500);
  }

  protected applyTemplate(templateId: TemplateId): void {
    const theme = normalizeTheme(structuredClone(templateById(templateId).theme));
    this.themeForm.setValue(theme, { emitEvent: false });
    this.workspace.updateTheme(this.siteId, theme, templateId);
    this.propertiesMode.set('site');
    this.templatePreviewId.set(null);
    this.notifyUndo('Estilo de plantilla aplicado.');
  }

  protected applyThemePreset(presetId: ThemePresetId): void {
    const preset = themePresetById(presetId);
    const theme = normalizeTheme(structuredClone(preset.theme));
    this.themeForm.setValue(theme, { emitEvent: false });
    this.workspace.updateTheme(this.siteId, theme);
    this.propertiesMode.set('site');
    this.notifyUndo(`Preset visual aplicado: ${preset.name}.`);
  }

  /**
   * Si el tema actual es exactamente este preset.
   *
   * Se comparan campo a campo y con los dos lados normalizados. Comparar el
   * JSON entero hace que el orden de las claves decida el resultado, y el lado
   * del preset ni siquiera trae las que `normalizeTheme` rellena: así ningún
   * preset se marcaba nunca como activo.
   */
  protected isThemePreset(presetId: ThemePresetId): boolean {
    const current = normalizeTheme(this.themeForm.getRawValue());
    const preset = normalizeTheme(themePresetById(presetId).theme);
    return (Object.keys(preset) as (keyof typeof preset)[])
      .every((key) => current[key] === preset[key]);
  }

  protected openTemplatePreview(templateId: TemplateId): void {
    this.templatePreviewId.set(templateId);
  }

  protected closeTemplatePreview(): void {
    this.templatePreviewId.set(null);
  }

  protected setThemeColor(control: 'primary' | 'secondary' | 'background' | 'text', event: Event): void {
    this.themeForm.controls[control].setValue((event.currentTarget as HTMLInputElement).value);
  }

  protected openMediaLibrary(blockId: string): void {
    const entry = this.entryForBlock(blockId);
    if (!entry || (entry.block.type !== 'image' && entry.block.type !== 'gallery')) return;
    this.selectBlock(entry.section.id, blockId);
    this.mediaTargetBlockId.set(blockId);
    this.mediaLibraryMode.set(entry.block.type === 'gallery' ? 'multiple' : 'single');
    this.mediaLibraryOpen.set(true);
  }

  protected closeMediaLibrary(): void {
    this.mediaLibraryOpen.set(false);
    this.mediaTargetBlockId.set(null);
  }

  protected async chooseMedia(ids: string[]): Promise<void> {
    const blockId = this.mediaTargetBlockId();
    const entry = blockId ? this.entryForBlock(blockId) : undefined;
    if (!blockId || !entry) return;
    if (entry.block.type === 'gallery') {
      this.workspace.updateBlock(this.siteId, blockId, { assetIds: ids });
      this.closeMediaLibrary();
      return;
    }
    if (entry.block.type !== 'image' || !ids[0]) return;
    const asset = await this.media.get(ids[0]);
    if (!asset) return;
    const style = entry.block.style.alt || !asset.alt ? entry.block.style : { ...entry.block.style, alt: asset.alt };
    this.workspace.updateBlock(this.siteId, blockId, {
      assetId: asset.id,
      assetWidth: asset.width,
      assetHeight: asset.height,
      style,
    });
    this.media.release(asset.id);
    const updated = this.entryForBlock(blockId)?.block;
    if (updated) this.blockForm.setValue({
      content: updated.content, ...updated.style, galleryColumns: 3,
      eyebrow: updated.type === 'card' ? updated.eyebrow : '',
      body: updated.type === 'card' ? updated.body : '',
    }, { emitEvent: false });
    this.closeMediaLibrary();
  }

  protected saveNow(): void { this.workspace.saveNow(); }

  protected undo(): void {
    this.workspace.undo();
    this.syncAfterHistory();
    this.clearUndoNotice();
  }

  protected redo(): void {
    this.workspace.redo();
    this.syncAfterHistory();
    this.clearUndoNotice();
  }

  protected undoFromNotice(): void {
    this.undo();
  }

  protected togglePreview(): void {
    this.previewOpen.update((open) => !open);
    this.fabOpen.set(false);
    this.sheetState.set('peek');
  }

  protected blockDropListId(target: BlockDropTarget): string {
    return target.parentBlockId
      ? `blocks-${target.sectionId}-${target.parentBlockId}-${target.slotIndex ?? 0}`
      : `blocks-${target.sectionId}`;
  }

  protected blockName(type: BlockType): string { return blockByType(type).name; }
  protected textLines(content: string): string[] { return content.split('\n').map((line) => line.trim()).filter(Boolean); }
  protected hasLink(type: BlockType): boolean { return type === 'button' || type === 'button-group'; }
  protected hasAlt(type: BlockType): boolean { return type === 'image'; }
  protected isImage(type: BlockType): boolean { return type === 'image'; }
  protected isGallery(type: BlockType): boolean { return type === 'gallery'; }
  protected isMedia(type: BlockType): boolean { return type === 'image' || type === 'gallery'; }
  protected mediaPriority(sectionId: string): boolean { return this.sections().findIndex((section) => section.id === sectionId) <= 1; }
  protected isDirectText(type: BlockType): boolean {
    return ['heading', 'subheading', 'text', 'button', 'card', 'badge', 'icon', 'list'].includes(type);
  }

  private preferredTarget(): BlockDropTarget | undefined {
    const entry = this.selectedEntry();
    if (entry?.block.slots?.[0]) return { sectionId: entry.section.id, parentBlockId: entry.block.id, slotIndex: 0 };
    if (entry) return entry.target;
    const sectionId = this.selectedSectionId() ?? this.sections()[0]?.id;
    return sectionId ? { sectionId } : undefined;
  }

  private findEntryById(sectionId: string, blockId: string): SelectedEntry | undefined {
    const section = this.sections().find((item) => item.id === sectionId);
    return section ? this.findEntry(section, section.blocks, blockId, { sectionId }) : undefined;
  }

  private entryForBlock(blockId: string): SelectedEntry | undefined {
    for (const section of this.sections()) {
      const entry = this.findEntry(section, section.blocks, blockId, { sectionId: section.id });
      if (entry) return entry;
    }
    return undefined;
  }

  private findEntry(section: SiteSection, blocks: ContentBlock[], blockId: string, target: BlockDropTarget): SelectedEntry | undefined {
    for (const block of blocks) {
      if (block.id === blockId) return { block, section, target };
      for (const [slotIndex, slot] of (block.slots ?? []).entries()) {
        const nested = this.findEntry(section, slot, blockId, { sectionId: section.id, parentBlockId: block.id, slotIndex });
        if (nested) return nested;
      }
    }
    return undefined;
  }

  private collectSlotIds(sectionId: string, blocks: ContentBlock[], ids: string[]): void {
    for (const block of blocks) {
      for (const [slotIndex, slot] of (block.slots ?? []).entries()) {
        ids.push(this.blockDropListId({ sectionId, parentBlockId: block.id, slotIndex }));
        this.collectSlotIds(sectionId, slot, ids);
      }
    }
  }

  private countBlocks(blocks: ContentBlock[]): number {
    return blocks.reduce((total, block) => total + 1 + (block.slots ?? []).reduce((sum, slot) => sum + this.countBlocks(slot), 0), 0);
  }

  private touchDistance(a: Touch, b: Touch): number {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  private confirmBlockDrop(blockId: string): void {
    this.lastDroppedBlockId.set(blockId);
    setTimeout(() => {
      if (this.lastDroppedBlockId() === blockId) this.lastDroppedBlockId.set(null);
    }, 900);
  }

  private confirmSectionDrop(sectionId: string): void {
    this.lastDroppedSectionId.set(sectionId);
    setTimeout(() => {
      if (this.lastDroppedSectionId() === sectionId) this.lastDroppedSectionId.set(null);
    }, 900);
  }

  private notifyUndo(message: string): void {
    this.undoNotice.set(message);
    if (this.undoNoticeTimer !== undefined) clearTimeout(this.undoNoticeTimer);
    this.undoNoticeTimer = setTimeout(() => this.undoNotice.set(''), 4200);
  }

  private clearUndoNotice(): void {
    this.undoNotice.set('');
    if (this.undoNoticeTimer !== undefined) clearTimeout(this.undoNoticeTimer);
    this.undoNoticeTimer = undefined;
  }

  private syncThemeForm(): void {
    const theme = this.site()?.theme;
    if (theme) this.themeForm.setValue(normalizeTheme(theme), { emitEvent: false });
  }

  private syncAfterHistory(): void {
    const pages = this.site()?.pages ?? [];
    if (!pages.some((page) => page.id === this.activePageId())) this.activePageId.set(pages[0]?.id ?? '');
    this.syncThemeForm();
    const selected = this.selectedBlockId();
    if (selected) {
      const sectionId = this.selectedSectionId();
      if (sectionId && this.findEntryById(sectionId, selected)) this.selectBlock(sectionId, selected);
      else this.selectedBlockId.set(null);
    }
    if (this.editingBlockId() && !this.selectedBlock()) this.editingBlockId.set(null);
  }
}
