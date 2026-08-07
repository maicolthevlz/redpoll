import {
  CONTENT_NODE_TYPES, INTERACTIVE_NODE_TYPES, MAX_NODE_DEPTH, isInteractiveNode, isStructuralNode, nodeChildren,
  type AccordionNode, type CarouselImage, type CollectionFilters, type CollectionNode, type ImageCarouselNode, type ImageNode, type SlideBehaviour, type SliderNode, type SiteNode, type StructuralNode, type StructuralNodeType,
} from './nodes.js';
import type { NodeStyle } from './node-style.js';
import { isValidSlug, normalizeSlug } from './page-routing.js';
import type { PageDocument, SiteDocumentV3, SiteShell } from './site-document.js';
import type { SiteTheme } from '../index.js';

/**
 * Operaciones puras sobre el árbol del documento V3.
 *
 * Sin Angular, sin DOM y sin CDK: son funciones de documento a documento. Cada
 * mutación devuelve un documento nuevo y **jamás toca el original**, de modo que
 * un fallo a mitad de operación no puede dejar el estado a medias.
 *
 * Todas devuelven `NodeOpResult`: el error es un valor tipado, no una excepción,
 * porque el editor tiene que poder explicar por qué una operación no procede sin
 * romperse.
 */

export const NODE_OP_ERROR_CODES = [
  'not-found',
  'duplicate-id',
  'cycle',
  'depth-exceeded',
  'invalid-child',
  'invalid-index',
  'invalid-target',
  /** El nodo es el que toca y el valor que se le quiere poner no vale. */
  'invalid-value',
] as const;

export type NodeOpErrorCode = (typeof NODE_OP_ERROR_CODES)[number];

export interface NodeOpError {
  code: NodeOpErrorCode;
  message: string;
  nodeId?: string;
}

export type NodeOpResult<T> = { ok: true; value: T } | { ok: false; error: NodeOpError };

const ok = <T>(value: T): NodeOpResult<T> => ({ ok: true, value });
const fail = <T>(code: NodeOpErrorCode, message: string, nodeId?: string): NodeOpResult<T> =>
  ({ ok: false, error: { code, message, ...(nodeId ? { nodeId } : {}) } });

/** Ubicación de un nodo dentro del documento. */
export interface NodeLocation {
  node: SiteNode;
  /** `undefined` cuando el nodo es la raíz de una sección o una pieza del shell. */
  parent: StructuralNode | undefined;
  index: number;
  page: PageDocument | undefined;
  shellSlot: keyof SiteShell | undefined;
  /** Identificadores desde la raíz hasta el nodo, ambos incluidos. */
  path: string[];
  depth: number;
}

// ── Consulta ────────────────────────────────────────────────────────────────

function walk(
  node: SiteNode,
  parent: StructuralNode | undefined,
  index: number,
  path: string[],
  depth: number,
  visit: (location: Omit<NodeLocation, 'page' | 'shellSlot'>) => boolean,
): boolean {
  const here = [...path, node.id];
  if (visit({ node, parent, index, path: here, depth })) return true;
  const children = nodeChildren(node);
  for (let position = 0; position < children.length; position += 1) {
    if (walk(children[position]!, node as StructuralNode, position, here, depth + 1, visit)) return true;
  }
  return false;
}

export function findNodeById(document: SiteDocumentV3, nodeId: string): NodeLocation | undefined {
  let found: NodeLocation | undefined;

  for (const page of document.pages) {
    for (let index = 0; index < page.sections.length; index += 1) {
      walk(page.sections[index]!, undefined, index, [], 1, (location) => {
        if (location.node.id !== nodeId) return false;
        found = { ...location, page, shellSlot: undefined };
        return true;
      });
      if (found) return found;
    }
  }

  for (const slot of ['banner', 'header', 'footer'] as const) {
    const root = document.shell[slot];
    if (!root) continue;
    walk(root, undefined, 0, [], 1, (location) => {
      if (location.node.id !== nodeId) return false;
      found = { ...location, page: undefined, shellSlot: slot };
      return true;
    });
    if (found) return found;
  }

  return undefined;
}

export function findParent(document: SiteDocumentV3, nodeId: string): StructuralNode | undefined {
  return findNodeById(document, nodeId)?.parent;
}

export function findPageContainingNode(document: SiteDocumentV3, nodeId: string): PageDocument | undefined {
  return findNodeById(document, nodeId)?.page;
}

export function getNodePath(document: SiteDocumentV3, nodeId: string): string[] | undefined {
  return findNodeById(document, nodeId)?.path;
}

export function getNodeDepth(document: SiteDocumentV3, nodeId: string): number | undefined {
  return findNodeById(document, nodeId)?.depth;
}

/**
 * Reglas de contención. Un nodo de contenido es hoja por contrato; `section` sólo
 * vive en la raíz de una página, y `column` sólo dentro de `columns`.
 */
/**
 * Tabla de anidamiento. Cada contenedor declara qué admite; lo que no aparece se
 * rechaza. Es una lista blanca a propósito: una regla por omisión deja pasar
 * combinaciones que luego no se pueden dibujar.
 */
const LAYOUT_CONTAINERS = ['container', 'stack', 'row', 'grid', 'columns'] as const;
const CONTENT_AND_CARD = [...CONTENT_NODE_TYPES, 'card', 'group'] as const;

const ALLOWED_CHILDREN: Readonly<Record<StructuralNodeType, readonly string[]>> = {

  // Una sección admite también los interactivos: unas pestañas o un acordeón
  // sueltos en una sección es exactamente lo que el usuario va a montar, y sin
  // esto había que envolverlos en un contenedor sin motivo.
  section: ['container', 'stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  container: [...LAYOUT_CONTAINERS.filter((type) => type !== 'container'), 'container', 'collection', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  stack: ['grid', 'columns', 'stack', 'row', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  row: ['grid', 'columns', 'stack', 'row', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  // Una rejilla reparte piezas equivalentes; anidar otra rejilla dentro rompe el ritmo.
  grid: [...CONTENT_AND_CARD, 'stack'],
  columns: ['column'],
  column: ['stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  // Una tarjeta anida: puede llevar dentro otra tarjeta o una colección corta.
  card: [...CONTENT_NODE_TYPES, 'stack', 'row', 'group', 'card', 'collection'],
  // Una colección sólo contiene piezas equivalentes; mezclar rompe la serie.
  collection: ['card'],
  // Una pestaña y un ítem de acordeón admiten lo mismo que un contenedor: dentro
  // cabe cualquier cosa del sitio, que es lo que los hace útiles.
  tab: ['container', 'stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD],
  accordionItem: ['container', 'stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD],
  timelineItem: ['container', 'stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD, ...INTERACTIVE_NODE_TYPES],
  // Una diapositiva de contenido es una composición completa, no una imagen con
  // texto encima: admite lo mismo que un contenedor.
  slide: ['container', 'stack', 'row', 'grid', 'columns', 'collection', ...CONTENT_AND_CARD],
  group: [...CONTENT_AND_CARD, 'stack', 'row'],
};

export function canContain(parent: SiteNode, child: SiteNode): boolean {
  if (child.type === 'section') return false;
  if (isInteractiveNode(parent)) return child.type !== 'column';
  if (!isStructuralNode(parent)) return false;
  return (ALLOWED_CHILDREN[parent.type] ?? []).includes(child.type);
}

/** Los tipos que un contenedor admite, para que el editor ofrezca sólo lo válido. */
export function allowedChildTypes(parent: SiteNode): readonly string[] {
  if (!isStructuralNode(parent)) return [];
  return ALLOWED_CHILDREN[parent.type] ?? [];
}

function subtreeHeight(node: SiteNode): number {
  const children = nodeChildren(node);
  return children.length ? 1 + Math.max(...children.map(subtreeHeight)) : 1;
}

function collectIds(node: SiteNode, into: Set<string>): void {
  into.add(node.id);
  for (const child of nodeChildren(node)) collectIds(child, into);
}

export function canMove(document: SiteDocumentV3, nodeId: string, targetParentId: string, index: number): NodeOpResult<true> {
  const source = findNodeById(document, nodeId);
  if (!source) return fail('not-found', `No existe el elemento ${nodeId}.`, nodeId);
  const target = findNodeById(document, targetParentId);
  if (!target) return fail('not-found', `No existe el destino ${targetParentId}.`, targetParentId);

  if (!canContain(target.node, source.node)) {
    return fail('invalid-child', `Un elemento de tipo "${target.node.type}" no admite "${source.node.type}" dentro.`, nodeId);
  }
  // Mover un nodo dentro de sí mismo crearía un ciclo.
  const inside = new Set<string>();
  collectIds(source.node, inside);
  if (inside.has(targetParentId)) {
    return fail('cycle', 'No puedes mover un elemento dentro de sí mismo.', nodeId);
  }
  if (target.depth + subtreeHeight(source.node) > MAX_NODE_DEPTH) {
    return fail('depth-exceeded', `El movimiento superaría los ${MAX_NODE_DEPTH} niveles de anidamiento.`, nodeId);
  }
  const capacity = nodeChildren(target.node).length;
  if (index < 0 || index > capacity) return fail('invalid-index', `La posición ${index} está fuera de rango.`, nodeId);
  return ok(true);
}

// ── Mutación ────────────────────────────────────────────────────────────────

/** Trabaja siempre sobre una copia: el documento de entrada nunca se altera. */
function draft(document: SiteDocumentV3): SiteDocumentV3 {
  return structuredClone(document);
}

function stamped(document: SiteDocumentV3): SiteDocumentV3 {
  return document;
}

function allIds(document: SiteDocumentV3): Set<string> {
  const ids = new Set<string>();
  for (const page of document.pages) for (const section of page.sections) collectIds(section, ids);
  for (const slot of ['banner', 'header', 'footer'] as const) {
    const root = document.shell[slot];
    if (root) collectIds(root, ids);
  }
  return ids;
}

function mutateNode(
  document: SiteDocumentV3,
  nodeId: string,
  change: (node: SiteNode) => void,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const location = findNodeById(next, nodeId);
  if (!location) return fail('not-found', `No existe el elemento ${nodeId}.`, nodeId);
  change(location.node);
  return ok(stamped(next));
}

/** Actualiza los campos propios del nodo sin tocar su tipo, id ni hijos. */
export function updateNodeContent(
  document: SiteDocumentV3,
  nodeId: string,
  patch: Record<string, unknown>,
): NodeOpResult<SiteDocumentV3> {
  return mutateNode(document, nodeId, (node) => {
    for (const [key, value] of Object.entries(patch)) {
      if (key === 'id' || key === 'type' || key === 'children') continue;
      (node as unknown as Record<string, unknown>)[key] = value;
    }
  });
}

export function updateNodeStyle(document: SiteDocumentV3, nodeId: string, style: NodeStyle): NodeOpResult<SiteDocumentV3> {
  return mutateNode(document, nodeId, (node) => { node.style = structuredClone(style); });
}

export function insertChild(
  document: SiteDocumentV3,
  parentId: string,
  node: SiteNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const target = findNodeById(next, parentId);
  if (!target) return fail('not-found', `No existe el destino ${parentId}.`, parentId);
  if (!canContain(target.node, node)) {
    return fail('invalid-child', `Un elemento de tipo "${target.node.type}" no admite "${node.type}" dentro.`, node.id);
  }

  const existing = allIds(next);
  const incoming = new Set<string>();
  collectIds(node, incoming);
  for (const id of incoming) {
    if (existing.has(id)) return fail('duplicate-id', `El identificador "${id}" ya está en uso.`, id);
  }
  if (target.depth + subtreeHeight(node) > MAX_NODE_DEPTH) {
    return fail('depth-exceeded', `La inserción superaría los ${MAX_NODE_DEPTH} niveles de anidamiento.`, node.id);
  }

  const children = (target.node as StructuralNode).children;
  const at = index ?? children.length;
  if (at < 0 || at > children.length) return fail('invalid-index', `La posición ${at} está fuera de rango.`, node.id);
  children.splice(at, 0, structuredClone(node));
  return ok(stamped(next));
}

function insertRelative(
  document: SiteDocumentV3,
  siblingId: string,
  node: SiteNode,
  offset: 0 | 1,
): NodeOpResult<SiteDocumentV3> {
  const sibling = findNodeById(document, siblingId);
  if (!sibling) return fail('not-found', `No existe el elemento ${siblingId}.`, siblingId);
  if (!sibling.parent) return fail('invalid-target', 'Ese elemento no tiene un contenedor donde insertar al lado.', siblingId);
  return insertChild(document, sibling.parent.id, node, sibling.index + offset);
}

export function insertBefore(document: SiteDocumentV3, siblingId: string, node: SiteNode): NodeOpResult<SiteDocumentV3> {
  return insertRelative(document, siblingId, node, 0);
}

export function insertAfter(document: SiteDocumentV3, siblingId: string, node: SiteNode): NodeOpResult<SiteDocumentV3> {
  return insertRelative(document, siblingId, node, 1);
}

export function deleteNode(document: SiteDocumentV3, nodeId: string): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const location = findNodeById(next, nodeId);
  if (!location) return fail('not-found', `No existe el elemento ${nodeId}.`, nodeId);

  if (location.parent) {
    location.parent.children.splice(location.index, 1);
    return ok(stamped(next));
  }
  if (location.page) {
    location.page.sections.splice(location.index, 1);
    return ok(stamped(next));
  }
  if (location.shellSlot) {
    delete next.shell[location.shellSlot];
    return ok(stamped(next));
  }
  return fail('invalid-target', 'Ese elemento no puede eliminarse desde aquí.', nodeId);
}

export function moveNode(
  document: SiteDocumentV3,
  nodeId: string,
  targetParentId: string,
  index: number,
): NodeOpResult<SiteDocumentV3> {
  const allowed = canMove(document, nodeId, targetParentId, index);
  if (!allowed.ok) return allowed;

  const next = draft(document);
  const source = findNodeById(next, nodeId)!;
  const moving = structuredClone(source.node);
  const sameParent = source.parent?.id === targetParentId;

  if (source.parent) source.parent.children.splice(source.index, 1);
  else if (source.page) source.page.sections.splice(source.index, 1);
  else return fail('invalid-target', 'Ese elemento no puede moverse.', nodeId);

  const target = findNodeById(next, targetParentId);
  if (!target) return fail('not-found', `No existe el destino ${targetParentId}.`, targetParentId);
  const children = (target.node as StructuralNode).children;
  // Al quitar el nodo de su propio padre, las posiciones posteriores se corren.
  const at = sameParent && index > source.index ? index - 1 : index;
  children.splice(Math.min(Math.max(at, 0), children.length), 0, moving);
  return ok(stamped(next));
}

/**
 * Copia un subárbol con identificadores nuevos, sin insertarlo.
 *
 * Separado de `duplicateNode` porque pegar y duplicar no son lo mismo: al pegar,
 * quien llama necesita el identificador de la copia **antes** de decidir dónde
 * va, para poder seleccionarla después.
 */
export function cloneWithNewIds(node: SiteNode, newId: () => string): SiteNode {
  const copy = structuredClone(node);
  copy.id = newId();
  if (isStructuralNode(copy) || isInteractiveNode(copy)) copy.children = copy.children.map((child) => cloneWithNewIds(child, newId));
  return copy;
}

/** Duplica un subárbol asignando identificadores nuevos a todos sus nodos. */
export function duplicateNode(
  document: SiteDocumentV3,
  nodeId: string,
  newId: () => string,
): NodeOpResult<SiteDocumentV3> {
  const location = findNodeById(document, nodeId);
  if (!location) return fail('not-found', `No existe el elemento ${nodeId}.`, nodeId);

  const clone = cloneWithNewIds(location.node, newId);

  if (location.parent) return insertChild(document, location.parent.id, clone, location.index + 1);
  if (location.page) {
    const next = draft(document);
    const page = next.pages.find((item) => item.id === location.page!.id)!;
    page.sections.splice(location.index + 1, 0, clone as StructuralNode);
    return ok(stamped(next));
  }
  return fail('invalid-target', 'Una pieza del shell no se duplica.', nodeId);
}

export function replaceNode(document: SiteDocumentV3, nodeId: string, node: SiteNode): NodeOpResult<SiteDocumentV3> {
  const location = findNodeById(document, nodeId);
  if (!location) return fail('not-found', `No existe el elemento ${nodeId}.`, nodeId);
  const removed = deleteNode(document, nodeId);
  if (!removed.ok) return removed;

  if (location.parent) return insertChild(removed.value, location.parent.id, node, location.index);
  if (location.page) {
    if (node.type !== 'section') return fail('invalid-child', 'La raíz de una página sólo admite secciones.', node.id);
    const next = draft(removed.value);
    const page = next.pages.find((item) => item.id === location.page!.id)!;
    page.sections.splice(location.index, 0, structuredClone(node) as StructuralNode);
    return ok(stamped(next));
  }
  if (location.shellSlot) {
    const next = draft(removed.value);
    next.shell[location.shellSlot] = structuredClone(node) as StructuralNode;
    return ok(stamped(next));
  }
  return fail('invalid-target', 'Ese elemento no puede reemplazarse.', nodeId);
}

export function updatePage(
  document: SiteDocumentV3,
  pageId: string,
  patch: Partial<Omit<PageDocument, 'id' | 'sections'>>,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const page = next.pages.find((item) => item.id === pageId);
  if (!page) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  Object.assign(page, structuredClone(patch));
  return ok(stamped(next));
}

export function updateShell(
  document: SiteDocumentV3,
  slot: keyof SiteShell,
  node: StructuralNode | undefined,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  if (node) next.shell[slot] = structuredClone(node);
  else delete next.shell[slot];
  return ok(stamped(next));
}

export function updateTheme(document: SiteDocumentV3, theme: SiteTheme): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  next.theme = structuredClone(theme);
  return ok(stamped(next));
}

/** Campos propios del documento; ni las páginas ni el árbol se tocan desde aquí. */
export function updateDocument(
  document: SiteDocumentV3,
  patch: Partial<Pick<SiteDocumentV3, 'name' | 'slug' | 'templateId' | 'updatedAt' | 'seo' | 'settings' | 'assets'>>,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  Object.assign(next, structuredClone(patch));
  return ok(stamped(next));
}

// ── Raíz de página ──────────────────────────────────────────────────────────
//
// Las secciones no cuelgan de un nodo padre, sino de `page.sections`. Sin estas
// operaciones el editor tendría que manipular el array a mano, que es justo el
// segundo estado mutable que este bloque elimina.

export function insertSection(
  document: SiteDocumentV3,
  pageId: string,
  section: StructuralNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  if (section.type !== 'section') return fail('invalid-child', 'La raíz de una página sólo admite secciones.', section.id);
  const next = draft(document);
  const page = next.pages.find((item) => item.id === pageId);
  if (!page) return fail('not-found', `No existe la página ${pageId}.`, pageId);

  const existing = allIds(next);
  const incoming = new Set<string>();
  collectIds(section, incoming);
  for (const id of incoming) {
    if (existing.has(id)) return fail('duplicate-id', `El identificador "${id}" ya está en uso.`, id);
  }
  if (subtreeHeight(section) > MAX_NODE_DEPTH) {
    return fail('depth-exceeded', `La sección supera los ${MAX_NODE_DEPTH} niveles de anidamiento.`, section.id);
  }

  const at = index ?? page.sections.length;
  if (at < 0 || at > page.sections.length) return fail('invalid-index', `La posición ${at} está fuera de rango.`, section.id);
  page.sections.splice(at, 0, structuredClone(section));
  return ok(stamped(next));
}

/** Reordena una sección dentro de su propia página. */
export function moveSection(document: SiteDocumentV3, sectionId: string, index: number): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const location = findNodeById(next, sectionId);
  if (!location?.page) return fail('not-found', `No existe la sección ${sectionId}.`, sectionId);
  const sections = location.page.sections;
  if (index < 0 || index >= sections.length) return fail('invalid-index', `La posición ${index} está fuera de rango.`, sectionId);
  const [moving] = sections.splice(location.index, 1);
  if (moving) sections.splice(index, 0, moving);
  return ok(stamped(next));
}

export function moveSectionToPage(
  document: SiteDocumentV3,
  sectionId: string,
  pageId: string,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const location = findNodeById(next, sectionId);
  if (!location?.page) return fail('not-found', `No existe la sección ${sectionId}.`, sectionId);
  const target = next.pages.find((item) => item.id === pageId);
  if (!target) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  const [moving] = location.page.sections.splice(location.index, 1);
  if (!moving) return fail('not-found', `No existe la sección ${sectionId}.`, sectionId);
  const at = index ?? target.sections.length;
  target.sections.splice(Math.min(Math.max(at, 0), target.sections.length), 0, moving);
  return ok(stamped(next));
}

export function insertPage(document: SiteDocumentV3, page: PageDocument, index?: number): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  if (next.pages.some((item) => item.id === page.id)) {
    return fail('duplicate-id', `El identificador "${page.id}" ya está en uso.`, page.id);
  }
  const at = index ?? next.pages.length;
  next.pages.splice(Math.min(Math.max(at, 0), next.pages.length), 0, structuredClone(page));
  return ok(stamped(next));
}

/** No deja el sitio sin páginas ni sin inicio: un documento así no se puede abrir. */
export function deletePage(document: SiteDocumentV3, pageId: string): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const index = next.pages.findIndex((item) => item.id === pageId);
  if (index < 0) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  if (next.pages.length <= 1) return fail('invalid-target', 'Un sitio necesita al menos una página.', pageId);
  const [removed] = next.pages.splice(index, 1);
  if (removed?.home && next.pages[0]) {
    next.pages[0].home = true;
    next.pages[0].slug = '/';
  }
  return ok(stamped(next));
}

export function reorderPages(document: SiteDocumentV3, from: number, to: number): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  if (from < 0 || to < 0 || from >= next.pages.length || to >= next.pages.length) {
    return fail('invalid-index', `No se puede mover de ${from} a ${to}.`);
  }
  const [moving] = next.pages.splice(from, 1);
  if (moving) next.pages.splice(to, 0, moving);
  next.pages.forEach((page, index) => { page.order = index; });
  return ok(stamped(next));
}

// ── Carruseles y slider ─────────────────────────────────────────────────────

/**
 * Operaciones sobre lo que desliza.
 *
 * Un carrusel de imágenes guarda su serie en `images` y no como nodos: son
 * piezas de la serie, no elementos que se puedan arrastrar a otra parte del
 * árbol. El slider sí guarda nodos, porque cada diapositiva es una composición
 * completa y editable.
 *
 * Reglas comunes: **nunca se quedan sin diapositivas**, los identificadores son
 * únicos, y al quitar la diapositiva inicial se elige otra válida en vez de
 * dejar una referencia a algo que ya no está.
 */

function imageCarouselAt(document: SiteDocumentV3, nodeId: string): ImageCarouselNode | undefined {
  const found = findNodeById(document, nodeId);
  return found?.node.type === 'imageCarousel' ? found.node : undefined;
}

/** Reencaja la diapositiva inicial cuando la serie cambia de tamaño. */
function clampInitialSlide(behaviour: SlideBehaviour | undefined, total: number): SlideBehaviour | undefined {
  if (!behaviour || behaviour.initialSlide === undefined) return behaviour;
  return { ...behaviour, initialSlide: Math.max(0, Math.min(behaviour.initialSlide, Math.max(total - 1, 0))) };
}

export function addCarouselImage(
  document: SiteDocumentV3,
  carouselId: string,
  image: CarouselImage,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const carousel = imageCarouselAt(next, carouselId);
  if (!carousel) return fail('invalid-target', `El nodo ${carouselId} no es un carrusel de imágenes.`, carouselId);
  if (carousel.images.some((item) => item.id === image.id)) {
    return fail('duplicate-id', `El identificador "${image.id}" ya está en la serie.`, image.id);
  }
  const at = index ?? carousel.images.length;
  if (index !== undefined && (index < 0 || index > carousel.images.length)) {
    return fail('invalid-index', `No se puede insertar en la posición ${index}.`, carouselId);
  }
  carousel.images.splice(at, 0, structuredClone(image));
  return ok(stamped(next));
}

export function duplicateCarouselImage(
  document: SiteDocumentV3,
  carouselId: string,
  imageId: string,
  newId: () => string,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const carousel = imageCarouselAt(next, carouselId);
  if (!carousel) return fail('invalid-target', `El nodo ${carouselId} no es un carrusel de imágenes.`, carouselId);
  const index = carousel.images.findIndex((item) => item.id === imageId);
  if (index < 0) return fail('not-found', `No existe la imagen ${imageId}.`, imageId);
  // La copia va detrás del original y estrena identificador.
  carousel.images.splice(index + 1, 0, { ...structuredClone(carousel.images[index]!), id: newId() });
  return ok(stamped(next));
}

export function removeCarouselImage(
  document: SiteDocumentV3,
  carouselId: string,
  imageId: string,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const carousel = imageCarouselAt(next, carouselId);
  if (!carousel) return fail('invalid-target', `El nodo ${carouselId} no es un carrusel de imágenes.`, carouselId);
  if (carousel.images.length <= 1) return fail('invalid-target', 'Un carrusel necesita al menos una diapositiva.', imageId);
  const index = carousel.images.findIndex((item) => item.id === imageId);
  if (index < 0) return fail('not-found', `No existe la imagen ${imageId}.`, imageId);
  carousel.images.splice(index, 1);
  const ajustado = clampInitialSlide(carousel.behaviour, carousel.images.length);
  if (ajustado) carousel.behaviour = ajustado;
  return ok(stamped(next));
}

export function moveCarouselImage(
  document: SiteDocumentV3,
  carouselId: string,
  imageId: string,
  toIndex: number,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const carousel = imageCarouselAt(next, carouselId);
  if (!carousel) return fail('invalid-target', `El nodo ${carouselId} no es un carrusel de imágenes.`, carouselId);
  const from = carousel.images.findIndex((item) => item.id === imageId);
  if (from < 0) return fail('not-found', `No existe la imagen ${imageId}.`, imageId);
  if (toIndex < 0 || toIndex >= carousel.images.length) {
    return fail('invalid-index', `No se puede mover a la posición ${toIndex}.`, imageId);
  }
  const [moving] = carousel.images.splice(from, 1);
  if (moving) carousel.images.splice(toIndex, 0, moving);
  return ok(stamped(next));
}

export type CarouselImagePatch = Partial<Omit<CarouselImage, 'id'>>;

/** Imagen, texto alternativo, pie y enlace de una diapositiva concreta. */
export function updateCarouselImage(
  document: SiteDocumentV3,
  carouselId: string,
  imageId: string,
  patch: CarouselImagePatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const carousel = imageCarouselAt(next, carouselId);
  if (!carousel) return fail('invalid-target', `El nodo ${carouselId} no es un carrusel de imágenes.`, carouselId);
  const image = carousel.images.find((item) => item.id === imageId);
  if (!image) return fail('not-found', `No existe la imagen ${imageId}.`, imageId);
  const limited = { ...patch };
  if (limited.focalX !== undefined) limited.focalX = clampNumber(limited.focalX, 0, 100);
  if (limited.focalY !== undefined) limited.focalY = clampNumber(limited.focalY, 0, 100);
  Object.assign(image, structuredClone(limited));
  return ok(stamped(next));
}

/** Diapositiva de contenido: es un nodo, así que va por las operaciones del árbol. */
export function addSlide(
  document: SiteDocumentV3,
  sliderId: string,
  slide: SiteNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, sliderId);
  if (found?.node.type !== 'slider') return fail('invalid-target', `El nodo ${sliderId} no es un slider.`, sliderId);
  if (slide.type !== 'slide') return fail('invalid-child', 'Un slider sólo contiene diapositivas.', slide.id);
  return insertChild(document, sliderId, slide, index);
}

export function removeSlide(document: SiteDocumentV3, slideId: string): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, slideId);
  if (!found) return fail('not-found', `No existe la diapositiva ${slideId}.`, slideId);
  const parent = found.parent as SiteNode | undefined;
  if (parent?.type === 'slider') {
    if (nodeChildren(parent).length <= 1) {
      return fail('invalid-target', 'Un slider necesita al menos una diapositiva.', slideId);
    }
    const removed = deleteNode(document, slideId);
    if (!removed.ok) return removed;
    // La inicial puede haberse quedado fuera de rango al quitar una.
    const slider = findNodeById(removed.value, parent.id)?.node as SliderNode | undefined;
    const ajustado = slider ? clampInitialSlide(slider.behaviour, nodeChildren(slider).length) : undefined;
    if (slider && ajustado) slider.behaviour = ajustado;
    return ok(removed.value);
  }
  return deleteNode(document, slideId);
}

export type SlideBehaviourPatch = Partial<SlideBehaviour>;

/**
 * Configuración de lo que desliza. El intervalo se acota: por debajo de dos
 * segundos nadie llega a leer una diapositiva, y por encima de treinta el
 * carrusel parece roto.
 */
export function updateSlideBehaviour(
  document: SiteDocumentV3,
  nodeId: string,
  patch: SlideBehaviourPatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, nodeId);
  const node = found?.node;
  if (node?.type !== 'imageCarousel' && node?.type !== 'slider') {
    return fail('invalid-target', `El nodo ${nodeId} no desliza.`, nodeId);
  }
  const total = node.type === 'imageCarousel' ? node.images.length : nodeChildren(node).length;
  const limited: SlideBehaviour = { ...node.behaviour, ...structuredClone(patch) };
  if (limited.interval !== undefined) limited.interval = clampNumber(limited.interval, 2000, 30000);
  if (limited.initialSlide !== undefined) {
    limited.initialSlide = Math.max(0, Math.min(limited.initialSlide, Math.max(total - 1, 0)));
  }
  node.behaviour = limited;
  return ok(stamped(next));
}

// ── Pestañas y acordeón ─────────────────────────────────────────────────────

/**
 * Operaciones sobre los dos componentes que agrupan contenido en paneles.
 *
 * Comparten reglas: **nunca se quedan sin paneles** —unas pestañas vacías son un
 * hueco sin sentido— y **lo abierto no se guarda**. La pestaña que el visitante
 * mira, o el ítem que despliega, son estado de quien mira, no del documento; lo
 * único que persiste es cuál abre por omisión.
 */
export function addTab(
  document: SiteDocumentV3,
  tabsId: string,
  tab: SiteNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, tabsId);
  if (found?.node.type !== 'tabs') return fail('invalid-target', `El nodo ${tabsId} no es un grupo de pestañas.`, tabsId);
  if (tab.type !== 'tab') return fail('invalid-child', 'Un grupo de pestañas sólo contiene pestañas.', tab.id);
  return insertChild(document, tabsId, tab, index);
}

export function addAccordionItem(
  document: SiteDocumentV3,
  accordionId: string,
  item: SiteNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, accordionId);
  if (found?.node.type !== 'accordion') return fail('invalid-target', `El nodo ${accordionId} no es un acordeón.`, accordionId);
  if (item.type !== 'accordionItem') return fail('invalid-child', 'Un acordeón sólo contiene sus ítems.', item.id);
  return insertChild(document, accordionId, item, index);
}

/** Renombrar una pestaña o un ítem: es su etiqueta, no su contenido. */
export function renamePanel(
  document: SiteDocumentV3,
  panelId: string,
  label: string,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, panelId);
  if (!found) return fail('not-found', `No existe el panel ${panelId}.`, panelId);
  const node = found.node;
  const text = label.trim();
  if (!text) return fail('invalid-target', 'Una pestaña sin nombre no se puede pulsar.', panelId);
  if (node.type === 'tab') node.label = text;
  else if (node.type === 'accordionItem') node.title = text;
  else return fail('invalid-target', `El nodo ${panelId} no es una pestaña ni un ítem de acordeón.`, panelId);
  node.name = text;
  return ok(stamped(next));
}

/** Quitar un panel, salvo que sea el último: sin paneles no hay componente. */
export function removePanel(document: SiteDocumentV3, panelId: string): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, panelId);
  if (!found) return fail('not-found', `No existe el panel ${panelId}.`, panelId);
  // `NodeLocation.parent` se declara estructural, pero en el árbol un padre
  // también puede ser interactivo —`tabs` y `accordion` lo son—, así que aquí se
  // lee por su tipo real en vez de estrechar el contrato de la ubicación.
  const parent = found.parent as SiteNode | undefined;
  const isPanelHolder = parent?.type === 'tabs' || parent?.type === 'accordion';
  if (isPanelHolder && nodeChildren(parent).length <= 1) {
    return fail('invalid-target', 'Hace falta al menos un panel.', panelId);
  }
  return deleteNode(document, panelId);
}

export function movePanel(document: SiteDocumentV3, panelId: string, toIndex: number): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, panelId);
  if (!found?.parent) return fail('not-found', `No existe el panel ${panelId}.`, panelId);
  return moveNode(document, panelId, found.parent.id, toIndex);
}

export type TabsPatch = { defaultTab?: number };
export type AccordionPatch = Partial<Pick<AccordionNode, 'multiple' | 'firstOpen' | 'icon'>>;

/** Configuración de las pestañas. `defaultTab` se acota a las que existen. */
export function updateTabs(document: SiteDocumentV3, tabsId: string, patch: TabsPatch): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, tabsId);
  if (found?.node.type !== 'tabs') return fail('invalid-target', `El nodo ${tabsId} no es un grupo de pestañas.`, tabsId);
  const tabs = found.node;
  if (patch.defaultTab !== undefined) {
    tabs.defaultTab = Math.max(0, Math.min(patch.defaultTab, Math.max(tabs.children.length - 1, 0)));
  }
  return ok(stamped(next));
}

export function updateAccordion(
  document: SiteDocumentV3,
  accordionId: string,
  patch: AccordionPatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, accordionId);
  if (found?.node.type !== 'accordion') return fail('invalid-target', `El nodo ${accordionId} no es un acordeón.`, accordionId);
  Object.assign(found.node, structuredClone(patch));
  return ok(stamped(next));
}

/** Marcar o desmarcar una pestaña como deshabilitada. */
export function setTabDisabled(
  document: SiteDocumentV3,
  tabId: string,
  disabled: boolean,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, tabId);
  if (found?.node.type !== 'tab') return fail('invalid-target', `El nodo ${tabId} no es una pestaña.`, tabId);
  found.node.disabled = disabled;
  return ok(stamped(next));
}

// ── Colecciones ─────────────────────────────────────────────────────────────

/**
 * Operaciones sobre el conjunto, no sobre una pieza suelta.
 *
 * Existen aparte de las genéricas del árbol porque una colección tiene una regla
 * que un contenedor cualquiera no tiene: **nunca se queda vacía por accidente**.
 * Quitar la última pieza deja una sección con un hueco que el usuario no sabe
 * interpretar, así que se rechaza y se dice por qué.
 */
export function insertCollectionItem(
  document: SiteDocumentV3,
  collectionId: string,
  item: SiteNode,
  index?: number,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, collectionId);
  if (!found) return fail('not-found', `No existe la colección ${collectionId}.`, collectionId);
  if (found.node.type !== 'collection') {
    return fail('invalid-target', `El nodo ${collectionId} no es una colección.`, collectionId);
  }
  return insertChild(document, collectionId, item, index);
}

export function removeCollectionItem(
  document: SiteDocumentV3,
  itemId: string,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, itemId);
  if (!found) return fail('not-found', `No existe la pieza ${itemId}.`, itemId);
  const parent = found.parent;
  if (parent?.type === 'collection' && parent.children.length <= 1) {
    return fail('invalid-target', 'Una colección necesita al menos una pieza.', itemId);
  }
  return deleteNode(document, itemId);
}

/** Duplicar una pieza la coloca justo detrás, con identificadores nuevos. */
export function duplicateCollectionItem(
  document: SiteDocumentV3,
  itemId: string,
  newId: () => string,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, itemId);
  if (!found) return fail('not-found', `No existe la pieza ${itemId}.`, itemId);
  if (found.parent?.type !== 'collection') {
    return fail('invalid-target', `La pieza ${itemId} no está dentro de una colección.`, itemId);
  }
  return duplicateNode(document, itemId, newId);
}

export function moveCollectionItem(
  document: SiteDocumentV3,
  itemId: string,
  toIndex: number,
): NodeOpResult<SiteDocumentV3> {
  const found = findNodeById(document, itemId);
  if (!found) return fail('not-found', `No existe la pieza ${itemId}.`, itemId);
  const parent = found.parent;
  if (parent?.type !== 'collection') {
    return fail('invalid-target', `La pieza ${itemId} no está dentro de una colección.`, itemId);
  }
  return moveNode(document, itemId, parent.id, toIndex);
}

export type CollectionPatch = Partial<Pick<CollectionNode, 'layout' | 'columns' | 'featuredCount'>>;

/** Reparto del conjunto. Es lo que distingue una colección de tres tarjetas sueltas. */
export function updateCollection(
  document: SiteDocumentV3,
  collectionId: string,
  patch: CollectionPatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, collectionId);
  if (!found) return fail('not-found', `No existe la colección ${collectionId}.`, collectionId);
  if (found.node.type !== 'collection') {
    return fail('invalid-target', `El nodo ${collectionId} no es una colección.`, collectionId);
  }
  const collection = found.node;
  if (patch.layout !== undefined) collection.layout = patch.layout;
  if (patch.columns !== undefined) collection.columns = patch.columns;
  if (patch.featuredCount !== undefined) {
    // Destacar más piezas de las que hay deja el resto vacío; se acota a la serie.
    collection.featuredCount = Math.max(1, Math.min(patch.featuredCount, collection.children.length));
  }
  return ok(stamped(next));
}

// ── Categorías y filtros ────────────────────────────────────────────────────

/**
 * Las categorías viven en la colección y las tarjetas las referencian por id.
 *
 * La alternativa —que cada tarjeta escribiera su categoría como texto libre—
 * produce «Postres», «postres» y «Postre» en la misma carta sin que nada lo
 * impida, y renombrar obliga a repasar pieza por pieza. Con una lista propia,
 * renombrar es un sitio y borrar limpia detrás de sí.
 */
function collectionAt(document: SiteDocumentV3, collectionId: string): NodeOpResult<CollectionNode> {
  const found = findNodeById(document, collectionId);
  if (!found) return fail('not-found', `No existe la colección ${collectionId}.`, collectionId);
  if (found.node.type !== 'collection') {
    return fail('invalid-target', `El nodo ${collectionId} no es una colección.`, collectionId);
  }
  return ok(found.node);
}

/** La configuración de filtros que se crea sola la primera vez que hace falta. */
function ensureFilters(collection: CollectionNode): CollectionFilters {
  collection.filters ??= { mode: 'chips', categories: [] };
  collection.filters.categories ??= [];
  return collection.filters;
}

export function addCollectionCategory(
  document: SiteDocumentV3,
  collectionId: string,
  label: string,
  id: string,
): NodeOpResult<SiteDocumentV3> {
  const clean = label.trim();
  if (!clean) return fail('invalid-value', 'Una categoría necesita nombre.', collectionId);
  const next = draft(document);
  const target = collectionAt(next, collectionId);
  if (!target.ok) return target;
  const filters = ensureFilters(target.value);
  if (filters.categories.some((category) => category.id === id)) {
    return fail('duplicate-id', `Ya hay una categoría ${id}.`, id);
  }
  filters.categories.push({ id, label: clean });
  return ok(stamped(next));
}

export function renameCollectionCategory(
  document: SiteDocumentV3,
  collectionId: string,
  categoryId: string,
  label: string,
): NodeOpResult<SiteDocumentV3> {
  const clean = label.trim();
  if (!clean) return fail('invalid-value', 'Una categoría necesita nombre.', categoryId);
  const next = draft(document);
  const target = collectionAt(next, collectionId);
  if (!target.ok) return target;
  const category = target.value.filters?.categories.find((entry) => entry.id === categoryId);
  if (!category) return fail('not-found', `No existe la categoría ${categoryId}.`, categoryId);
  // Sólo cambia la etiqueta: el id es lo que las tarjetas referencian.
  category.label = clean;
  return ok(stamped(next));
}

/** Al quitar una categoría se quita también de las piezas: no quedan referencias muertas. */
export function removeCollectionCategory(
  document: SiteDocumentV3,
  collectionId: string,
  categoryId: string,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const target = collectionAt(next, collectionId);
  if (!target.ok) return target;
  const collection = target.value;
  const filters = collection.filters;
  const index = filters?.categories.findIndex((entry) => entry.id === categoryId) ?? -1;
  if (!filters || index < 0) return fail('not-found', `No existe la categoría ${categoryId}.`, categoryId);
  filters.categories.splice(index, 1);
  for (const child of collection.children) {
    if (child.type !== 'card' || !child.categories) continue;
    child.categories = child.categories.filter((entry) => entry !== categoryId);
    if (child.categories.length === 0) delete child.categories;
  }
  return ok(stamped(next));
}

export function moveCollectionCategory(
  document: SiteDocumentV3,
  collectionId: string,
  from: number,
  to: number,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const target = collectionAt(next, collectionId);
  if (!target.ok) return target;
  const categories = target.value.filters?.categories;
  if (!categories) return fail('not-found', 'La colección no tiene filtros.', collectionId);
  if (from < 0 || from >= categories.length || to < 0 || to >= categories.length) {
    return fail('invalid-index', `No se puede mover de ${from} a ${to}.`, collectionId);
  }
  const [moved] = categories.splice(from, 1);
  categories.splice(to, 0, moved!);
  return ok(stamped(next));
}

/** Marcar una pieza. Rechaza categorías que su colección no declara. */
export function setCardCategories(
  document: SiteDocumentV3,
  cardId: string,
  categoryIds: readonly string[],
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, cardId);
  if (!found) return fail('not-found', `No existe la pieza ${cardId}.`, cardId);
  if (found.node.type !== 'card') return fail('invalid-target', `El nodo ${cardId} no es una tarjeta.`, cardId);
  if (found.parent?.type !== 'collection') {
    return fail('invalid-target', `La pieza ${cardId} no está dentro de una colección.`, cardId);
  }
  const declared = new Set(found.parent.filters?.categories.map((category) => category.id) ?? []);
  const unknown = categoryIds.find((id) => !declared.has(id));
  if (unknown !== undefined) {
    return fail('invalid-value', `La colección no declara la categoría ${unknown}.`, cardId);
  }
  // Sin duplicados y sin lista vacía guardada: ausente es «sin categoría».
  const unique = [...new Set(categoryIds)];
  if (unique.length === 0) delete found.node.categories;
  else found.node.categories = unique;
  return ok(stamped(next));
}

export type CollectionFiltersPatch = Partial<Pick<CollectionFilters, 'mode' | 'search' | 'allLabel'>>;

export function updateCollectionFilters(
  document: SiteDocumentV3,
  collectionId: string,
  patch: CollectionFiltersPatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const target = collectionAt(next, collectionId);
  if (!target.ok) return target;
  const filters = ensureFilters(target.value);
  if (patch.mode !== undefined) filters.mode = patch.mode;
  if (patch.search !== undefined) filters.search = patch.search;
  if (patch.allLabel !== undefined) {
    const clean = patch.allLabel.trim();
    if (clean) filters.allLabel = clean;
    else delete filters.allLabel;
  }
  return ok(stamped(next));
}

/** Campos de imagen que el editor puede escribir, todos opcionales. */
export type ImageNodePatch = Partial<Pick<
  ImageNode,
  'assetId' | 'alt' | 'caption' | 'decorative' | 'fit' | 'ratio' | 'customRatio'
  | 'focalX' | 'focalY' | 'maxWidth' | 'height' | 'opacity' | 'link'
>>;

/**
 * Escribe propiedades de una imagen directamente sobre su nodo.
 *
 * No pasa por el puente con el canvas anterior a propósito: `caption`,
 * `decorative`, `opacity`, el alto controlado y el foco continuo son propiedades
 * de v3 que el modelo anterior nunca tuvo, y ampliar su vocabulario para
 * acomodarlas alargaría la vida de un puente que está para retirarse.
 *
 * Los números se acotan aquí, no en la interfaz: un documento escrito a mano o
 * llegado de otra versión tiene que quedar igual de acotado que uno editado.
 */
export function updateImageNode(
  document: SiteDocumentV3,
  nodeId: string,
  patch: ImageNodePatch,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const found = findNodeById(next, nodeId);
  if (!found) return fail('not-found', `No existe el nodo ${nodeId}.`, nodeId);
  if (found.node.type !== 'image') {
    return fail('invalid-target', `El nodo ${nodeId} no es una imagen.`, nodeId);
  }
  const image = found.node;
  const limited = { ...patch };
  if (limited.focalX !== undefined) limited.focalX = clampNumber(limited.focalX, 0, 100);
  if (limited.focalY !== undefined) limited.focalY = clampNumber(limited.focalY, 0, 100);
  if (limited.opacity !== undefined) limited.opacity = clampNumber(limited.opacity, 0, 1);
  if (limited.maxWidth !== undefined) limited.maxWidth = Math.round(clampNumber(limited.maxWidth, 16, 4096));
  if (limited.height !== undefined) limited.height = Math.round(clampNumber(limited.height, 16, 4096));
  if (limited.customRatio) {
    limited.customRatio = {
      width: clampNumber(limited.customRatio.width, 1, 100),
      height: clampNumber(limited.customRatio.height, 1, 100),
    };
  }
  // Marcar decorativa vacía la descripción: un `alt` guardado que nadie lee
  // volvería a aparecer al desmarcarla y diría algo que ya no es cierto.
  if (limited.decorative === true) limited.alt = '';
  Object.assign(image, structuredClone(limited));
  return ok(stamped(next));
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Sube al shell la cabecera y el pie que un documento anterior guardaba dentro
 * de su portada.
 *
 * Sin esto, un sitio creado antes del bloque multipágina seguiría mostrando la
 * navegación sólo en la primera página: las demás nacerían descabezadas. Se
 * toman de la home porque es la única que los tenía, y sólo si el shell está
 * vacío, de modo que la operación se pueda repetir sin efecto.
 */
export function liftShellFromHome(document: SiteDocumentV3): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const shell = next.shell ?? (next.shell = {});
  if (shell.header || shell.footer) return ok(next);
  const home = next.pages.find((page) => page.home) ?? next.pages[0];
  if (!home) return fail('not-found', 'El documento no tiene páginas.');
  const conserved: StructuralNode[] = [];
  for (const section of home.sections) {
    if (section.role === 'header' && !shell.header) shell.header = section;
    else if (section.role === 'footer' && !shell.footer) shell.footer = section;
    else conserved.push(section);
  }
  if (!shell.header && !shell.footer) return ok(next);
  home.sections = conserved;
  return ok(stamped(next));
}

/**
 * Cambia el slug de una página validándolo contra el resto del sitio.
 *
 * El fallo es un valor y no una excepción para que el editor pueda decir *por
 * qué* no vale: no es lo mismo un slug con forma incorrecta que uno ya ocupado.
 * La home mantiene `/` porque es la raíz, no una ruta más.
 */
export function setPageSlug(document: SiteDocumentV3, pageId: string, slug: string): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const page = next.pages.find((item) => item.id === pageId);
  if (!page) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  if (page.home) return fail('invalid-target', 'La página de inicio siempre vive en «/».', pageId);
  const normalized = normalizeSlug(slug);
  if (normalized === '/') return fail('invalid-target', 'Sólo la página de inicio puede vivir en «/».', pageId);
  if (!isValidSlug(normalized)) {
    return fail('invalid-target', `«${slug}» no es una dirección válida.`, pageId);
  }
  if (next.pages.some((item) => item.id !== pageId && item.slug === normalized)) {
    return fail('duplicate-id', `Ya hay una página en «${normalized}».`, pageId);
  }
  page.slug = normalized;
  return ok(stamped(next));
}

/** Entra o sale del menú del sitio. Ocultar no despublica: el enlace directo sigue valiendo. */
export function setPageNavigation(
  document: SiteDocumentV3,
  pageId: string,
  patch: Partial<PageDocument['navigation']>,
): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  const page = next.pages.find((item) => item.id === pageId);
  if (!page) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  page.navigation = { ...page.navigation, ...structuredClone(patch) };
  return ok(stamped(next));
}

/** Marca la página de inicio y deja el resto sin la marca; sólo puede haber una. */
export function setHomePage(document: SiteDocumentV3, pageId: string): NodeOpResult<SiteDocumentV3> {
  const next = draft(document);
  if (!next.pages.some((item) => item.id === pageId)) return fail('not-found', `No existe la página ${pageId}.`, pageId);
  for (const page of next.pages) page.home = page.id === pageId;
  return ok(stamped(next));
}
