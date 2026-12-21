import { Inject, Injectable, Optional, computed, signal } from '@angular/core';
import {
  addAccordionItem, addTab, applyLegacyBlockPatch, cloneWithNewIds, duplicateNode, movePanel, removePanel, renamePanel, setTabDisabled, updateAccordion, updateTabs,
   deleteNode, deletePage, findNodeById, insertAfter, insertChild,
  insertPage, insertSection, liftShellFromHome, migrateToSiteDocument, moveNode, moveSection, moveSectionToPage, nodeChildren,
  brokenLinks, duplicateCollectionItem, insertCollectionItem, moveCollectionItem, projectLegacyCanvas, removeCollectionItem, updateCollection,
  addCollectionCategory, moveCollectionCategory, removeCollectionCategory, renameCollectionCategory, setCardCategories, updateCollectionFilters,
   reorderPages, setHomePage, setPageNavigation, setPageSlug, siteNavigation,
  normalizeSlug, slotKey, uniquePageSlug, updateDocument, updateImageNode, updateNodeContent, updatePage,
  updateTheme, validateSiteDocument, variantContract,
} from '@redpoll/site-model';
import type {
  AccordionPatch, BrokenLink, CollectionFiltersPatch, CollectionPatch, TabsPatch, ContentBlock, ImageNodePatch, LegacyBlockPatch, LegacyCanvasProjection, NavigationEntry, NodeOpError, NodeOpResult, PageDocument,
  SectionDecor, SectionType, Site, SiteDocumentV3, SiteNode, SiteTheme, SectionVariant, StructuralNode,
  TemplateId,
} from '@redpoll/site-model';
import type { BlockType } from '@redpoll/site-model';

import { createBlockNode, createSection, createSiteDocument } from './document-factory';
import { instantiateTemplate } from './templates';
import type { TemplateManifest } from './template-manifest';
import { type PagePresetId, pagePreset } from './page-presets';
import { MediaStoreService } from './media-store.service';
import { SiteRemoteConflictError } from './site-api.service';
import {
  type LegacyMediaImport, type MigrationReport, loadWorkspace, saveDocuments,
} from './site-document-store';
import { defaultContent, newId } from './site-factory';
import { SITE_REMOTE_STORE, type SiteRemoteStore } from './site-remote-store';

const HISTORY_LIMIT = 60;

export type SaveState = 'saved' | 'saving' | 'error';
export type SyncState = 'local' | 'syncing' | 'synced' | 'offline' | 'conflict';

/** Un uso concreto de un medio dentro del trabajo del usuario. */
export interface AssetUsage {
  siteId: string;
  siteName: string;
  pageId: string;
  pageTitle: string;
  nodeId: string;
}

export interface BlockDropTarget {
  sectionId: string;
  parentBlockId?: string;
  slotIndex?: number;
}

/** Parche de un bloque del canvas; cada campo viaja a v3 por su binding. */
export type BlockPatch = LegacyBlockPatch;

/**
 * Espacio de trabajo del estudio. **Su estado es `SiteDocumentV3[]` y nada más.**
 *
 * No existe un segundo estado editable. Lo que el canvas consume es una
 * proyección derivada del documento —`projectLegacyCanvas`— que se recalcula
 * sola cada vez que el documento cambia y que nadie escribe. Cada método público
 * conserva la firma que el editor ya usaba, pero por dentro hace siempre el mismo
 * recorrido:
 *
 *     acción del canvas → binding → operación de `node-ops` → documento nuevo
 *                       → se guarda v3 → la proyección se rehace
 *
 * El camino inverso —escribir en el modelo anterior y migrar después— no existe
 * en ningún punto: degradaría los estilos en cada guardado y volvería a partir la
 * verdad en dos.
 */
@Injectable({ providedIn: 'root' })
export class SiteWorkspaceService {
  private readonly pendingLegacyMedia: LegacyMediaImport[] = [];
  private readonly storedDocuments = signal<SiteDocumentV3[]>([]);
  private readonly storedSaveState = signal<SaveState>('saved');
  private readonly storedCanUndo = signal(false);
  private readonly storedCanRedo = signal(false);
  private readonly storedSyncState = signal<SyncState>('local');
  private readonly storedMigration = signal<MigrationReport | null>(null);
  private readonly storedLastError = signal<NodeOpError | null>(null);
  private readonly past: SiteDocumentV3[][] = [];
  private readonly future: SiteDocumentV3[][] = [];
  private readonly remoteVersions = new Map<string, number>();
  private savedTimer: ReturnType<typeof setTimeout> | undefined;
  private syncTimer: ReturnType<typeof setTimeout> | undefined;
  private syncInFlight: Promise<void> | null = null;

  /**
   * Proyecciones ya calculadas, indexadas por el documento que las produjo.
   *
   * Los documentos se reemplazan, nunca se mutan, así que su identidad sirve de
   * clave: al editar un sitio sólo se vuelve a proyectar ese, y los demás
   * conservan la proyección que ya tenían.
   */
  private readonly projectionCache = new WeakMap<SiteDocumentV3, LegacyCanvasProjection>();

  /** Documentos v3: la única fuente de verdad editable y persistida. */
  readonly documents = this.storedDocuments.asReadonly();
  /** Proyección de sólo lectura para el canvas actual. Derivada, nunca guardada. */
  private readonly projections = computed(() => this.storedDocuments().map((document) => this.projectionFor(document)));
  readonly sites = computed<Site[]>(() => this.projections().map((projection) => projection.site));
  readonly saveState = this.storedSaveState.asReadonly();
  readonly canUndo = this.storedCanUndo.asReadonly();
  readonly canRedo = this.storedCanRedo.asReadonly();
  readonly syncState = this.storedSyncState.asReadonly();
  /** Resultado de la migración de arranque: origen, respaldo y sitios apartados. */
  readonly migration = this.storedMigration.asReadonly();
  /** Última operación rechazada por el árbol, con su motivo. */
  readonly lastError = this.storedLastError.asReadonly();

  constructor(
    private readonly media: MediaStoreService = new MediaStoreService(),
    @Optional() @Inject(SITE_REMOTE_STORE) private readonly remote: SiteRemoteStore | null = null,
  ) {
    const loaded = loadWorkspace();
    // Un sitio guardado antes del bloque multipágina lleva cabecera y pie dentro
    // de su portada; ahí sólo los vería la primera página.
    this.storedDocuments.set(loaded.documents.map((document) => {
      const lifted = liftShellFromHome(document);
      return lifted.ok ? lifted.value : document;
    }));
    this.storedMigration.set(loaded.report);
    this.pendingLegacyMedia.push(...loaded.pendingMedia);
    if (this.pendingLegacyMedia.length > 0) void this.importLegacyMedia();
    if (this.remote) void this.hydrateFromRemote();
  }

  create(name: string, templateId: TemplateId = 'glass'): Site {
    const document = createSiteDocument(name, templateId);
    this.commit([...this.storedDocuments(), document], false, true);
    return this.projectionFor(document).site;
  }

  /**
   * Alta desde la biblioteca de plantillas.
   *
   * La fabrica se invoca aqui y no al listar la galeria: treinta y seis fichas
   * en pantalla no deben construir treinta y seis arboles para ensenar un
   * titulo y un numero de paginas.
   */
  createFromTemplate(name: string, manifest: TemplateManifest): Site {
    const document = instantiateTemplate(manifest, name, newId(), new Date().toISOString());
    this.commit([...this.storedDocuments(), document], false, true);
    return this.projectionFor(document).site;
  }

  byId(siteId: string): Site | undefined {
    return this.projectionOf(siteId)?.site;
  }

  documentById(siteId: string): SiteDocumentV3 | undefined {
    return this.storedDocuments().find((document) => document.id === siteId);
  }

  renameSite(siteId: string, name: string): void {
    const nextName = name.trim();
    if (!nextName || nextName === this.documentById(siteId)?.name) return;
    this.mutate(siteId, (document) => updateDocument(document, { name: nextName }));
  }

  // ── Páginas ──────────────────────────────────────────────────────────────

  /**
   * Alta de página. Un preset materializa sus secciones como nodos reales; sin
   * preset la página nace vacía, que es lo que quiere quien va a componerla a
   * mano.
   */
  addPage(siteId: string, name = 'Nueva página', presetId?: PagePresetId): string {
    const preset = presetId ? pagePreset(presetId) : undefined;
    const title = name.trim() || preset?.name || 'Nueva página';
    const pageId = newId();
    this.mutate(siteId, (document) => insertPage(document, {
      id: pageId,
      title,
      slug: this.uniqueSlug(document, this.slug(preset && title === preset.name ? preset.slug : title)),
      home: false,
      order: document.pages.length,
      navigation: {
        visible: preset?.navigation ?? true,
        label: title,
        order: document.pages.length,
      },
      sections: (preset?.sections ?? []).map((seed) => createSection(seed)),
    }));
    return pageId;
  }

  /** Dirección de la página, validada contra el resto del sitio. */
  setPageSlug(siteId: string, pageId: string, slug: string): NodeOpError | undefined {
    let error: NodeOpError | undefined;
    this.mutate(siteId, (document) => {
      const result = setPageSlug(document, pageId, slug);
      if (!result.ok) error = result.error;
      return result;
    });
    return error;
  }

  /**
   * Dónde se está usando un medio, en todos los sitios del navegador.
   *
   * Es lo que separa borrar de romper: sin esta lista, eliminar un asset deja
   * huecos silenciosos en páginas que el usuario no tenía abiertas. Se recorre el
   * árbol entero en vez de mantener un contador porque un contador se
   * desincroniza en cuanto una operación falla a medias.
   */
  usesOfAsset(assetId: string): readonly AssetUsage[] {
    const uses: AssetUsage[] = [];
    const walk = (nodes: readonly SiteNode[], document: SiteDocumentV3, pageId: string, pageTitle: string): void => {
      for (const node of nodes) {
        const asset = (node as { assetId?: string | null }).assetId;
        if (asset === assetId) {
          uses.push({ siteId: document.id, siteName: document.name, pageId, pageTitle, nodeId: node.id });
        }
        const children = nodeChildren(node);
        if (children.length) walk(children, document, pageId, pageTitle);
      }
    };
    for (const document of this.storedDocuments()) {
      for (const page of document.pages) walk(page.sections, document, page.id, page.title);
      for (const piece of [document.shell?.banner, document.shell?.header, document.shell?.footer]) {
        if (piece) walk([piece], document, '', 'Cabecera y pie');
      }
    }
    return uses;
  }

  // ── Pestañas y acordeón ───────────────────────────────────────────────────

  addTab(siteId: string, tabsId: string, tab: SiteNode, index?: number): boolean {
    return this.mutate(siteId, (document) => addTab(document, tabsId, tab, index));
  }

  addAccordionItem(siteId: string, accordionId: string, item: SiteNode, index?: number): boolean {
    return this.mutate(siteId, (document) => addAccordionItem(document, accordionId, item, index));
  }

  /** Renombrar una pestaña o un ítem: cambia su etiqueta, no su contenido. */
  renamePanel(siteId: string, panelId: string, label: string): boolean {
    return this.mutate(siteId, (document) => renamePanel(document, panelId, label));
  }

  /** El modelo rechaza quitar el último panel y el editor cuenta el motivo. */
  removePanel(siteId: string, panelId: string): boolean {
    return this.mutate(siteId, (document) => removePanel(document, panelId));
  }

  movePanel(siteId: string, panelId: string, toIndex: number): boolean {
    return this.mutate(siteId, (document) => movePanel(document, panelId, toIndex));
  }

  duplicatePanel(siteId: string, panelId: string): boolean {
    return this.mutate(siteId, (document) => duplicateNode(document, panelId, newId));
  }

  updateTabs(siteId: string, tabsId: string, patch: TabsPatch): void {
    this.mutate(siteId, (document) => updateTabs(document, tabsId, patch));
  }

  updateAccordion(siteId: string, accordionId: string, patch: AccordionPatch): void {
    this.mutate(siteId, (document) => updateAccordion(document, accordionId, patch));
  }

  setTabDisabled(siteId: string, tabId: string, disabled: boolean): void {
    this.mutate(siteId, (document) => setTabDisabled(document, tabId, disabled));
  }

  // ── Tarjetas y colecciones ────────────────────────────────────────────────

  /**
   * Inserta un nodo ya construido dentro de otro.
   *
   * Lo usan las colecciones y las tarjetas, que nacen armadas de su preset: no
   * hay un tipo de bloque del catálogo anterior que las describa, así que llegan
   * como árbol y no como semilla.
   */
  insertNode(siteId: string, parentId: string, node: SiteNode, index?: number): boolean {
    return this.mutate(siteId, (document) => insertChild(document, parentId, node, index));
  }

  /** Reparto del conjunto: lista, rejilla, fila, destacado o carrusel. */
  updateCollection(siteId: string, collectionId: string, patch: CollectionPatch): void {
    this.mutate(siteId, (document) => updateCollection(document, collectionId, patch));
  }

  addCollectionItem(siteId: string, collectionId: string, item: SiteNode, index?: number): boolean {
    return this.mutate(siteId, (document) => insertCollectionItem(document, collectionId, item, index));
  }

  duplicateCollectionItem(siteId: string, itemId: string): boolean {
    return this.mutate(siteId, (document) => duplicateCollectionItem(document, itemId, newId));
  }

  /** No deja la colección vacía: el error explica por qué, y el editor lo cuenta. */
  removeCollectionItem(siteId: string, itemId: string): boolean {
    return this.mutate(siteId, (document) => removeCollectionItem(document, itemId));
  }

  moveCollectionItem(siteId: string, itemId: string, toIndex: number): boolean {
    return this.mutate(siteId, (document) => moveCollectionItem(document, itemId, toIndex));
  }

  // ── Grupos para filtrar ───────────────────────────────────────────────────
  //
  // El identificador lo pone el editor y el usuario nunca lo ve ni lo escribe:
  // él pone el nombre. Renombrar no rompe nada porque las piezas referencian el
  // identificador, no la etiqueta.

  addCollectionCategory(siteId: string, collectionId: string, label: string): boolean {
    return this.mutate(siteId, (document) => addCollectionCategory(document, collectionId, label, newId()));
  }

  renameCollectionCategory(siteId: string, collectionId: string, categoryId: string, label: string): boolean {
    return this.mutate(siteId, (document) => renameCollectionCategory(document, collectionId, categoryId, label));
  }

  /** Borrar un grupo lo quita también de las piezas que lo llevaban. */
  removeCollectionCategory(siteId: string, collectionId: string, categoryId: string): boolean {
    return this.mutate(siteId, (document) => removeCollectionCategory(document, collectionId, categoryId));
  }

  moveCollectionCategory(siteId: string, collectionId: string, from: number, to: number): boolean {
    return this.mutate(siteId, (document) => moveCollectionCategory(document, collectionId, from, to));
  }

  setCardCategories(siteId: string, cardId: string, categoryIds: readonly string[]): boolean {
    return this.mutate(siteId, (document) => setCardCategories(document, cardId, categoryIds));
  }

  updateCollectionFilters(siteId: string, collectionId: string, patch: CollectionFiltersPatch): boolean {
    return this.mutate(siteId, (document) => updateCollectionFilters(document, collectionId, patch));
  }

  /**
   * Propiedades de una imagen que el modelo anterior nunca tuvo.
   *
   * No viajan por el puente del canvas —pie de foto, decorativa, opacidad, alto
   * controlado y foco continuo no existen en su vocabulario—: van directas al
   * nodo, y la proyección se rehace sola como con cualquier otra mutación.
   */
  updateImage(siteId: string, nodeId: string, patch: ImageNodePatch): void {
    this.mutate(siteId, (document) => updateImageNode(document, nodeId, patch));
  }

  /** Cabecera, banner y pie compartidos, ya proyectados. */
  shellOf(siteId: string) {
    return this.projectionOf(siteId)?.shell ?? {};
  }

  /** Menú del sitio, derivado de las páginas visibles y su orden. */
  navigation(siteId: string): readonly NavigationEntry[] {
    const document = this.documentById(siteId);
    return document ? siteNavigation(document) : [];
  }

  /**
   * Enlaces internos que no llevan a ninguna parte. Se recalcula al vuelo: un
   * aviso guardado quedaría obsoleto en cuanto se renombra un slug.
   */
  brokenLinks(siteId: string): readonly BrokenLink[] {
    const document = this.documentById(siteId);
    return document ? brokenLinks(document) : [];
  }

  /** Entra o sale del menú del sitio sin dejar de existir. */
  setPageInNavigation(siteId: string, pageId: string, visible: boolean): void {
    this.mutate(siteId, (document) => setPageNavigation(document, pageId, { visible }));
  }

  renamePage(siteId: string, pageId: string, name: string): void {
    const title = name.trim();
    if (!title) return;
    this.mutate(siteId, (document) => {
      const page = document.pages.find((item) => item.id === pageId);
      if (!page) return undefined;
      return updatePage(document, pageId, {
        title,
        navigation: { ...page.navigation, label: title },
        ...(page.home ? {} : { slug: this.uniqueSlug(document, this.slug(title), pageId) }),
      });
    });
  }

  duplicatePage(siteId: string, pageId: string): string | undefined {
    const document = this.documentById(siteId);
    const source = document?.pages.find((page) => page.id === pageId);
    if (!document || !source) return undefined;
    const title = `${source.title} copia`;
    const copy: PageDocument = {
      ...structuredClone(source),
      id: newId(),
      title,
      slug: this.uniqueSlug(document, this.slug(title)),
      home: false,
      order: source.order + 1,
      navigation: { ...source.navigation, label: title },
      sections: source.sections.map((section) => cloneWithNewIds(section, newId) as StructuralNode),
    };
    return this.mutate(siteId, (current) => insertPage(current, copy, current.pages.indexOf(source) + 1))
      ? copy.id
      : undefined;
  }

  deletePage(siteId: string, pageId: string): boolean {
    return this.mutate(siteId, (document) => deletePage(document, pageId));
  }

  reorderPage(siteId: string, from: number, to: number): void {
    this.mutate(siteId, (document) => (from === to ? undefined : reorderPages(document, from, to)));
  }

  setHomePage(siteId: string, pageId: string): void {
    this.mutate(siteId, (document) => {
      const next = document.pages.find((page) => page.id === pageId);
      if (!next || next.home) return undefined;
      const previous = document.pages.find((page) => page.home);
      let result = setHomePage(document, pageId);
      if (result.ok && previous) {
        const slug = this.uniqueSlug(result.value, this.slug(previous.title), previous.id);
        result = updatePage(result.value, previous.id, { slug });
      }
      return result.ok ? updatePage(result.value, pageId, { slug: '/' }) : result;
    });
  }

  moveSectionToPage(siteId: string, sectionId: string, pageId: string, index?: number): void {
    this.mutate(siteId, (document) => moveSectionToPage(document, sectionId, pageId, index));
  }

  // ── Secciones ────────────────────────────────────────────────────────────

  addSection(siteId: string, type: SectionType, index?: number, pageId?: string): string {
    const section = createSection(type);
    this.mutate(siteId, (document) => {
      const page = this.findPage(document, pageId);
      if (!page) return undefined;
      return insertSection(document, page.id, section, this.clamp(index, page.sections.length));
    });
    return section.id;
  }

  deleteSection(siteId: string, sectionId: string): void {
    this.mutate(siteId, (document) => deleteNode(document, sectionId));
  }

  duplicateSection(siteId: string, sectionId: string): string | undefined {
    const document = this.documentById(siteId);
    const location = document ? findNodeById(document, sectionId) : undefined;
    if (!location?.page) return undefined;
    const copy = cloneWithNewIds(location.node, newId) as StructuralNode;
    return this.mutate(siteId, (current) => insertSection(current, location.page!.id, copy, location.index + 1))
      ? copy.id
      : undefined;
  }

  reorderSection(siteId: string, from: number, to: number, pageId?: string): void {
    this.mutate(siteId, (document) => {
      const page = this.findPage(document, pageId);
      const section = page?.sections[from];
      if (!page || !section || from === to || to < 0 || to >= page.sections.length) return undefined;
      return moveSection(document, section.id, to);
    });
  }

  moveSection(siteId: string, sectionId: string, direction: -1 | 1): void {
    this.mutate(siteId, (document) => {
      const location = findNodeById(document, sectionId);
      if (!location?.page) return undefined;
      const to = location.index + direction;
      if (to < 0 || to >= location.page.sections.length) return undefined;
      return moveSection(document, sectionId, to);
    });
  }

  /**
   * Cambia la composición de una sección. Los adornos elegidos se descartan
   * porque sus ranuras pertenecían a la variante anterior; la nueva aporta las
   * suyas de fábrica.
   */
  setSectionVariant(siteId: string, sectionId: string, variant: SectionVariant | null): void {
    this.mutate(siteId, (document) => updateNodeContent(document, sectionId, {
      variant: variant ?? undefined,
      decor: undefined,
    }));
  }

  /** Fija el adorno de una ranura. `none` la deja vacía sin borrar las demás. */
  setSectionDecor(siteId: string, sectionId: string, decor: SectionDecor): void {
    this.mutate(siteId, (document) => {
      const section = findNodeById(document, sectionId)?.node;
      const variant = section?.variant as SectionVariant | undefined;
      if (!variant) return undefined;
      const slots = variantContract(variant)?.decorSlots ?? [];
      if (!slots.includes(decor.slot)) return undefined;
      const current = (section as { decor?: SectionDecor[] }).decor?.length
        ? (section as { decor: SectionDecor[] }).decor
        : (variantContract(variant)?.defaultDecor ?? []).map((entry) => ({ ...entry }));
      const next = slots.map((slot) => {
        if (slot === decor.slot) return { ...decor };
        const existing = current.find((entry) => entry.slot === slot);
        return existing ? { ...existing } : { slot, kind: 'none' as const, intensity: 'subtle' as const };
      });
      return updateNodeContent(document, sectionId, { decor: next });
    });
  }

  // ── Bloques ──────────────────────────────────────────────────────────────

  addBlock(siteId: string, sectionId: string, type: BlockType, index?: number): string {
    return this.addBlockTo(siteId, { sectionId }, type, index);
  }

  addBlockTo(siteId: string, target: BlockDropTarget, type: BlockType, index?: number): string {
    const node = createBlockNode({ type, content: defaultContent(type) });
    this.mutate(siteId, (document, projection) => this.insertInto(document, projection, target, node, index));
    return node.id;
  }

  insertBlockCopy(siteId: string, target: BlockDropTarget, source: ContentBlock, index?: number): string {
    const document = this.documentById(siteId);
    const original = document ? findNodeById(document, source.id)?.node : undefined;
    const copy = original
      ? cloneWithNewIds(original, newId)
      : createBlockNode({ type: source.type, content: source.content, style: source.style });
    this.mutate(siteId, (current, projection) => this.insertInto(current, projection, target, copy, index));
    return copy.id;
  }

  /**
   * Punto único por el que el canvas escribe contenido. Localiza el binding del
   * bloque y ejecuta sobre v3 lo que ese binding declara; un campo sin binding
   * simplemente no se escribe, que es lo que lo vuelve de sólo lectura.
   */
  updateBlock(siteId: string, blockId: string, patch: BlockPatch): void {
    this.mutate(siteId, (document, projection) => {
      const binding = projection.blocks.get(blockId);
      if (!binding) return undefined;
      return applyLegacyBlockPatch(document, binding, patch, newId);
    });
  }

  deleteBlock(siteId: string, blockId: string): void {
    this.mutate(siteId, (document) => deleteNode(document, blockId));
  }

  duplicateBlock(siteId: string, blockId: string): string | undefined {
    const document = this.documentById(siteId);
    const original = document ? findNodeById(document, blockId)?.node : undefined;
    if (!original) return undefined;
    const copy = cloneWithNewIds(original, newId);
    return this.mutate(siteId, (current) => insertAfter(current, blockId, copy)) ? copy.id : undefined;
  }

  reorderBlock(siteId: string, sectionId: string, from: number, to: number): void {
    this.mutate(siteId, (document, projection) => {
      const parentId = projection.sections.get(sectionId)?.contentNodeId;
      const parent = parentId ? findNodeById(document, parentId)?.node : undefined;
      const children = parent ? nodeChildren(parent) : [];
      const moving = children[from];
      if (!parentId || !moving || from === to || to < 0 || to >= children.length) return undefined;
      return moveNode(document, moving.id, parentId, this.destinationIndex(from, to));
    });
  }

  relocateBlock(siteId: string, blockId: string, target: BlockDropTarget, to: number): void {
    this.mutate(siteId, (document, projection) => {
      const parentId = this.targetNodeId(projection, target);
      const location = findNodeById(document, blockId);
      const parent = parentId ? findNodeById(document, parentId)?.node : undefined;
      if (!parentId || !location || !parent) return undefined;
      const capacity = nodeChildren(parent).length;
      const sameParent = location.parent?.id === parentId;
      const clamped = Math.max(0, Math.min(to, sameParent ? capacity - 1 : capacity));
      if (sameParent && clamped === location.index) return undefined;
      return moveNode(document, blockId, parentId, sameParent ? this.destinationIndex(location.index, clamped) : clamped);
    });
  }

  moveBlock(siteId: string, _sectionId: string, blockId: string, direction: -1 | 1): void {
    this.mutate(siteId, (document) => {
      const location = findNodeById(document, blockId);
      if (!location?.parent) return undefined;
      const to = location.index + direction;
      if (to < 0 || to >= location.parent.children.length) return undefined;
      return moveNode(document, blockId, location.parent.id, this.destinationIndex(location.index, to));
    });
  }

  // ── Sitio ────────────────────────────────────────────────────────────────

  updateTheme(siteId: string, theme: SiteTheme, templateId?: TemplateId): void {
    this.mutate(siteId, (document) => {
      const result = updateTheme(document, theme);
      if (!result.ok || templateId === undefined) return result;
      return updateDocument(result.value, { templateId });
    });
  }

  undo(): void {
    const previous = this.past.pop();
    if (!previous) return;
    this.future.push(structuredClone(this.storedDocuments()));
    this.commit(previous, false, false);
    this.refreshHistoryState();
  }

  redo(): void {
    const next = this.future.pop();
    if (!next) return;
    this.past.push(structuredClone(this.storedDocuments()));
    this.commit(next, false, false);
    this.refreshHistoryState();
  }

  saveNow(): void {
    this.commit(structuredClone(this.storedDocuments()), true, false);
  }

  async syncNow(): Promise<void> {
    if (!this.remote) {
      this.storedSyncState.set('local');
      return;
    }
    if (this.syncInFlight) return this.syncInFlight;
    this.syncInFlight = this.pushAllToRemote().finally(() => { this.syncInFlight = null; });
    return this.syncInFlight;
  }

  // ── Interno ──────────────────────────────────────────────────────────────

  private projectionFor(document: SiteDocumentV3): LegacyCanvasProjection {
    const cached = this.projectionCache.get(document);
    if (cached) return cached;
    const projection = projectLegacyCanvas(document);
    this.projectionCache.set(document, projection);
    return projection;
  }

  private projectionOf(siteId: string): LegacyCanvasProjection | undefined {
    return this.projections().find((projection) => projection.site.id === siteId);
  }

  private findPage(document: SiteDocumentV3, pageId?: string): PageDocument | undefined {
    return (pageId ? document.pages.find((page) => page.id === pageId) : undefined) ?? document.pages[0];
  }

  /** Nodo v3 que recibe los hijos de una zona del canvas. */
  private targetNodeId(projection: LegacyCanvasProjection, target: BlockDropTarget): string | undefined {
    if (target.parentBlockId) {
      return projection.slots.get(slotKey(target.parentBlockId, target.slotIndex ?? 0))?.containerNodeId;
    }
    return projection.sections.get(target.sectionId)?.contentNodeId;
  }

  private insertInto(
    document: SiteDocumentV3,
    projection: LegacyCanvasProjection,
    target: BlockDropTarget,
    node: SiteNode,
    index?: number,
  ): NodeOpResult<SiteDocumentV3> | undefined {
    const parentId = this.targetNodeId(projection, target);
    const parent = parentId ? findNodeById(document, parentId)?.node : undefined;
    if (!parentId || !parent) return undefined;
    return insertChild(document, parentId, node, this.clamp(index, nodeChildren(parent).length));
  }

  /**
   * El canvas y el CDK expresan un movimiento como «quitar de `from` e insertar
   * en `to`». `moveNode` recibe la posición referida a la lista original, así que
   * un desplazamiento hacia abajo necesita un índice más.
   */
  private destinationIndex(from: number, to: number): number {
    return to > from ? to + 1 : to;
  }

  private clamp(index: number | undefined, length: number): number {
    if (index === undefined) return length;
    return Math.max(0, Math.min(index, length));
  }

  /**
   * Nombre o direcci\u00f3n a slug can\u00f3nico. Delega en el modelo: dos generadores de
   * slug acaban discrepando, y el que valida es el del modelo.
   */
  private slug(nameOrSlug: string): string {
    const value = normalizeSlug(nameOrSlug);
    return value === '/' ? '/pagina' : value;
  }

  private uniqueSlug(document: SiteDocumentV3, requested: string, ignoredPageId?: string): string {
    return uniquePageSlug(document, requested, ignoredPageId);
  }

  /**
   * Ejecuta una operación sobre el documento de un sitio. Devuelve si se aplicó.
   * El documento de entrada nunca se altera: `node-ops` devuelve uno nuevo, de
   * modo que una operación rechazada deja el estado exactamente como estaba.
   */
  private mutate(
    siteId: string,
    change: (document: SiteDocumentV3, projection: LegacyCanvasProjection) => NodeOpResult<SiteDocumentV3> | undefined,
  ): boolean {
    const documents = this.storedDocuments();
    const index = documents.findIndex((document) => document.id === siteId);
    const projection = this.projections()[index];
    if (index < 0 || !projection) return false;

    const result = change(documents[index]!, projection);
    if (!result) return false;
    if (!result.ok) {
      this.storedLastError.set(result.error);
      return false;
    }
    this.storedLastError.set(null);
    const next = [...documents];
    next[index] = { ...result.value, updatedAt: new Date().toISOString() };
    this.commit(next, false, true);
    return true;
  }

  private commit(documents: SiteDocumentV3[], immediate = false, track = false, scheduleRemote = true): void {
    clearTimeout(this.savedTimer);
    this.savedTimer = undefined;
    if (track) {
      this.past.push(structuredClone(this.storedDocuments()));
      if (this.past.length > HISTORY_LIMIT) this.past.shift();
      this.future.length = 0;
      this.refreshHistoryState();
    }
    this.storedSaveState.set('saving');
    this.storedDocuments.set(documents);
    try {
      saveDocuments(documents);
      if (immediate || typeof localStorage === 'undefined') {
        this.storedSaveState.set('saved');
      } else {
        this.savedTimer = setTimeout(() => {
          this.savedTimer = undefined;
          this.storedSaveState.set('saved');
        }, 280);
      }
      if (scheduleRemote) this.scheduleRemoteSync(immediate ? 0 : 700);
    } catch {
      this.storedSaveState.set('error');
    }
  }

  private scheduleRemoteSync(delay: number): void {
    if (!this.remote) {
      this.storedSyncState.set('local');
      return;
    }
    if (this.syncTimer !== undefined) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => void this.syncNow(), delay);
  }

  /** Un registro remoto puede venir del modelo anterior; se migra al leerlo. */
  private documentFromRemote(raw: unknown): SiteDocumentV3 | null {
    try {
      const { document } = migrateToSiteDocument(raw as SiteDocumentV3);
      return validateSiteDocument(document).valid ? document : null;
    } catch {
      return null;
    }
  }

  private async hydrateFromRemote(): Promise<void> {
    if (!this.remote) return;
    this.storedSyncState.set('syncing');
    try {
      const records = await this.remote.list();
      const merged = new Map(this.storedDocuments().map((document) => [document.id, document] as const));
      for (const record of records) {
        this.remoteVersions.set(record.id, record.version);
        const remoteDocument = this.documentFromRemote(record.document);
        if (!remoteDocument) continue;
        const local = merged.get(record.id);
        if (!local || Date.parse(remoteDocument.updatedAt) > Date.parse(local.updatedAt)) merged.set(record.id, remoteDocument);
      }
      const documents = [...merged.values()].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
      this.commit(documents, true, false, false);
      this.storedSyncState.set('synced');
      if (documents.some((document) => !this.remoteVersions.has(document.id))) this.scheduleRemoteSync(0);
    } catch {
      this.storedSyncState.set('offline');
    }
  }

  private async pushAllToRemote(): Promise<void> {
    if (!this.remote) return;
    this.storedSyncState.set('syncing');
    try {
      for (const local of this.storedDocuments()) {
        try {
          const saved = await this.remote.upsert(local, this.remoteVersions.get(local.id));
          this.remoteVersions.set(local.id, saved.version);
        } catch (error) {
          if (!(error instanceof SiteRemoteConflictError)) throw error;
          const current = error.current;
          if (!current) {
            const created = await this.remote.upsert(local);
            this.remoteVersions.set(local.id, created.version);
            continue;
          }
          const remoteDocument = this.documentFromRemote(current.document);
          if (remoteDocument && Date.parse(remoteDocument.updatedAt) > Date.parse(local.updatedAt)) {
            const documents = this.storedDocuments().map((document) => document.id === local.id ? remoteDocument : document);
            this.remoteVersions.set(local.id, current.version);
            this.commit(documents, true, false, false);
            this.storedSyncState.set('conflict');
            return;
          }
          const saved = await this.remote.upsert(local, current.version);
          this.remoteVersions.set(local.id, saved.version);
        }
      }
      this.storedSyncState.set('synced');
    } catch {
      this.storedSyncState.set('offline');
    }
  }

  private refreshHistoryState(): void {
    this.storedCanUndo.set(this.past.length > 0);
    this.storedCanRedo.set(this.future.length > 0);
  }

  /**
   * Una imagen guardada como URL por versiones antiguas entra a la biblioteca y
   * se escribe en su nodo. Es la única escritura que arrastra el formato
   * anterior, y termina igualmente en v3.
   */
  private async importLegacyMedia(): Promise<void> {
    for (const pending of this.pendingLegacyMedia.splice(0)) {
      try {
        const asset = await this.media.addFromUrl(pending.source);
        const documents = this.storedDocuments().map((document) => {
          const node = findNodeById(document, pending.nodeId)?.node;
          if (node?.type !== 'image' || node.assetId) return document;
          const result = updateNodeContent(document, pending.nodeId, {
            assetId: asset.id,
            ...(node.alt ? {} : { alt: pending.alt }),
          });
          if (!result.ok) return document;
          const withAsset = updateDocument(result.value, {
            assets: result.value.assets.some((item) => item.id === asset.id)
              ? result.value.assets
              : [...result.value.assets, { id: asset.id, kind: 'image' as const, width: asset.width, height: asset.height }],
          });
          return withAsset.ok ? withAsset.value : result.value;
        });
        this.commit(documents, true, false);
        this.media.release(asset.id);
      } catch {
        // Una imagen anterior queda como el vacío explícito si ya no se puede
        // descargar o descodificar.
      }
    }
  }
}
