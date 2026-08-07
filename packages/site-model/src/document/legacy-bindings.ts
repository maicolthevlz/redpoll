import type { BlockStyle, GalleryColumns } from '../index.js';
import type { LegacyBlockBinding, LegacyTextTarget } from './legacy-projection.js';
import {
  focalFromImagePosition, imageFieldsFromBlockStyle, nodeLinkFromLegacy, nodeStyleFromBlockStyle,
} from './legacy-style.js';
import {
  deleteNode, findNodeById, insertChild, replaceNode, updateDocument, updateNodeContent, updateNodeStyle,
  type NodeOpResult,
} from './node-ops.js';
import type { SiteNode } from './nodes.js';
import type { SiteAsset, SiteDocumentV3 } from './site-document.js';

/**
 * Ejecución de una edición del canvas sobre el documento v3.
 *
 * Este módulo es el único punto por el que una acción expresada en el vocabulario
 * anterior se convierte en operaciones del árbol. El recorrido es siempre el
 * mismo —acción → binding → operación de nodo → documento nuevo— y nunca el
 * inverso: no existe ningún camino que escriba en un sitio del modelo anterior
 * para migrarlo después, porque ese ciclo degradaría los estilos en cada
 * guardado y volvería a partir la verdad en dos.
 *
 * Un campo cuyo binding no existe simplemente no se escribe. Es lo que hace que
 * «sin binding seguro» signifique «de sólo lectura» y no «se pierde en silencio
 * en otro sitio».
 */

export interface LegacyBlockPatch {
  content?: string;
  style?: BlockStyle;
  eyebrow?: string;
  body?: string;
  /** Texto y enlace de la acción secundaria de un grupo de botones. */
  secondaryContent?: string;
  secondaryLink?: string;
  assetId?: string | null;
  assetWidth?: number;
  assetHeight?: number;
  assetIds?: readonly string[];
  columns?: GalleryColumns;
}

/** Separador histórico del grupo de botones: un texto, dos acciones. */
export const ACTION_SEPARATOR = '·';

const ok = (document: SiteDocumentV3): NodeOpResult<SiteDocumentV3> => ({ ok: true, value: document });

function nodeById(document: SiteDocumentV3, nodeId: string): SiteNode | undefined {
  return findNodeById(document, nodeId)?.node;
}

/** Crea el nodo que falta para un texto que el canvas sí puede editar. */
function createTextNode(target: LegacyTextTarget, value: string, newId: () => string): SiteNode | null {
  const create = target.create;
  if (!create) return null;
  const base = { id: newId(), name: create.type, ...(create.role ? { role: create.role } : {}) };
  switch (create.type) {
    case 'heading': return { ...base, type: 'heading', text: value, level: create.level ?? 3 };
    case 'paragraph': return { ...base, type: 'paragraph', text: value };
    case 'badge': return { ...base, type: 'badge', text: value };
    case 'button': return { ...base, type: 'button', label: value, emphasis: create.emphasis ?? 'primary', link: { kind: 'none' } };
  }
}

/**
 * Escribe un texto en su destino. Si el nodo no existía se crea; si el texto
 * queda vacío y el nodo era opcional, se retira en vez de dejar un hueco.
 */
function writeText(
  document: SiteDocumentV3,
  target: LegacyTextTarget | undefined,
  value: string,
  newId: () => string,
  removeWhenEmpty = false,
): NodeOpResult<SiteDocumentV3> {
  if (!target) return ok(document);

  if (!target.nodeId) {
    if (!value.trim() || !target.parentId) return ok(document);
    const node = createTextNode(target, value, newId);
    if (!node) return ok(document);
    return insertChild(document, target.parentId, node, target.index);
  }

  if (removeWhenEmpty && !value.trim()) return deleteNode(document, target.nodeId);

  const patch = target.field === 'items'
    ? { items: value.split('\n').map((line) => line.trim()).filter(Boolean) }
    : { [target.field]: value };
  return updateNodeContent(document, target.nodeId, patch);
}

function writeLink(document: SiteDocumentV3, nodeId: string | undefined, value: string): NodeOpResult<SiteDocumentV3> {
  if (!nodeId) return ok(document);
  return updateNodeContent(document, nodeId, { link: nodeLinkFromLegacy(value) });
}

/**
 * El estilo se reemplaza entero, pero el reparto (`layout`) sobrevive: no viene
 * del `BlockStyle` del canvas y borrarlo dejaría la galería en una sola columna.
 */
function writeStyle(document: SiteDocumentV3, nodeId: string, style: BlockStyle): NodeOpResult<SiteDocumentV3> {
  const existing = nodeById(document, nodeId);
  const layout = existing?.style?.layout;
  const next = nodeStyleFromBlockStyle(style);
  return updateNodeStyle(document, nodeId, layout ? { ...next, layout } : next);
}

/** Campos del nodo imagen que el canvas guarda dentro de `BlockStyle`. */
function writeImageFields(document: SiteDocumentV3, nodeId: string, style: BlockStyle): NodeOpResult<SiteDocumentV3> {
  const focal = focalFromImagePosition(style.imagePosition);
  const explicit = imageFieldsFromBlockStyle(style);
  return updateNodeContent(document, nodeId, {
    fit: explicit.fit,
    ratio: explicit.ratio,
    focalX: style.imagePosition === 'center' ? undefined : focal.focalX,
    focalY: style.imagePosition === 'center' ? undefined : focal.focalY,
  });
}

/** Alta o actualización del medio en el catálogo del documento. */
function upsertAsset(document: SiteDocumentV3, asset: SiteAsset): NodeOpResult<SiteDocumentV3> {
  const assets = document.assets.some((item) => item.id === asset.id)
    ? document.assets.map((item) => (item.id === asset.id ? { ...item, ...asset } : item))
    : [...document.assets, asset];
  return updateDocument(document, { assets });
}

/**
 * Reconstruye los hijos de una galería a partir de la selección de medios.
 *
 * Va por `replaceNode` y no por `updateNodeContent` porque cambiar hijos no es
 * actualizar un campo: `updateNodeContent` protege `children` a propósito, para
 * que nadie sustituya un subárbol sin pasar por las reglas de contención.
 */
function writeGalleryAssets(document: SiteDocumentV3, nodeId: string, assetIds: readonly string[]): NodeOpResult<SiteDocumentV3> {
  const node = nodeById(document, nodeId);
  if (!node || !('children' in node)) return ok(document);
  const children = assetIds.map((assetId, index) => ({
    id: `${nodeId}--img${index}`,
    type: 'image' as const,
    name: 'image',
    assetId,
    alt: '',
  }));
  return replaceNode(document, nodeId, { ...structuredClone(node), children });
}

function writeColumns(document: SiteDocumentV3, nodeId: string, columns: GalleryColumns): NodeOpResult<SiteDocumentV3> {
  const existing = nodeById(document, nodeId);
  const style = { ...(existing?.style ?? {}), layout: { ...(existing?.style?.layout ?? {}), columns } };
  return updateNodeStyle(document, nodeId, style);
}

type Step = (document: SiteDocumentV3) => NodeOpResult<SiteDocumentV3>;

/**
 * Aplica una edición del canvas. Devuelve un documento nuevo o el primer error
 * tipado que impidió la escritura; el documento de entrada nunca se altera.
 */
export function applyLegacyBlockPatch(
  document: SiteDocumentV3,
  binding: LegacyBlockBinding,
  patch: LegacyBlockPatch,
  newId: () => string,
): NodeOpResult<SiteDocumentV3> {
  const steps: Step[] = [];

  if (patch.style && binding.style) {
    const style = patch.style;
    const styleNodeId = binding.style.nodeId;
    steps.push((current) => writeStyle(current, styleNodeId, style));
    if (binding.link) steps.push((current) => writeLink(current, binding.link?.nodeId, style.link));
    if (binding.alt) steps.push((current) => updateNodeContent(current, binding.alt!.nodeId, { alt: style.alt }));
    if (binding.asset) steps.push((current) => writeImageFields(current, binding.asset!.nodeId, style));
  }

  if (patch.content !== undefined) {
    const content = patch.content;
    if (binding.legacyType === 'button-group') {
      const [primary = '', secondary = ''] = content.split(ACTION_SEPARATOR).map((part) => part.trim());
      steps.push((current) => writeText(current, binding.primaryAction, primary, newId));
      steps.push((current) => {
        const target = reboundAction(current, binding, 'secondaryAction');
        return writeText(current, target, secondary, newId, true);
      });
    } else {
      steps.push((current) => writeText(current, binding.content, content, newId));
    }
  }

  if (patch.secondaryContent !== undefined) {
    const secondary = patch.secondaryContent;
    steps.push((current) => writeText(current, reboundAction(current, binding, 'secondaryAction'), secondary, newId, true));
  }
  if (patch.secondaryLink !== undefined) {
    const link = patch.secondaryLink;
    steps.push((current) => writeLink(current, binding.secondaryLink?.nodeId, link));
  }

  if (patch.eyebrow !== undefined) {
    const eyebrow = patch.eyebrow;
    steps.push((current) => writeText(current, binding.eyebrow, eyebrow, newId));
  }
  if (patch.body !== undefined) {
    const body = patch.body;
    steps.push((current) => writeText(current, binding.body, body, newId));
  }

  if (patch.assetId !== undefined && binding.asset) {
    const assetId = patch.assetId;
    const assetNodeId = binding.asset.nodeId;
    steps.push((current) => updateNodeContent(current, assetNodeId, { assetId }));
    if (assetId) {
      const asset: SiteAsset = {
        id: assetId,
        kind: 'image',
        ...(patch.assetWidth !== undefined ? { width: patch.assetWidth } : {}),
        ...(patch.assetHeight !== undefined ? { height: patch.assetHeight } : {}),
      };
      steps.push((current) => upsertAsset(current, asset));
    }
  }

  if (patch.assetIds !== undefined && binding.assets) {
    const assetIds = patch.assetIds;
    const galleryNodeId = binding.assets.nodeId;
    steps.push((current) => writeGalleryAssets(current, galleryNodeId, assetIds));
  }

  if (patch.columns !== undefined && binding.columns) {
    const columns = patch.columns;
    const columnsNodeId = binding.columns.nodeId;
    steps.push((current) => writeColumns(current, columnsNodeId, columns));
  }

  let result: NodeOpResult<SiteDocumentV3> = ok(document);
  for (const step of steps) {
    if (!result.ok) return result;
    result = step(result.value);
  }
  return result;
}

/**
 * El nodo de la acción secundaria puede haber nacido en un paso anterior de esta
 * misma edición, así que se vuelve a buscar en el documento en curso en vez de
 * confiar en el binding, que describe el estado previo.
 */
function reboundAction(
  document: SiteDocumentV3,
  binding: LegacyBlockBinding,
  key: 'primaryAction' | 'secondaryAction',
): LegacyTextTarget | undefined {
  const target = binding[key];
  if (!target) return undefined;
  if (target.nodeId && nodeById(document, target.nodeId)) return target;

  const row = nodeById(document, binding.nodeId);
  const buttons = row && 'children' in row ? row.children.filter((child) => child.type === 'button') : [];
  const found = key === 'primaryAction' ? buttons[0] : buttons[1];
  return found ? { nodeId: found.id, field: 'label' } : { ...target, nodeId: '' };
}
