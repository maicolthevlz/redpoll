import type { BlockRole, BlockStyle, BlockType, GalleryColumns, SectionType, SectionVariant } from '../index.js';
import { imageFieldsFromBlockStyle, nodeLinkFromLegacy, nodeStyleFromBlockStyle } from './legacy-style.js';
import { sectionContainerId } from './migrate.js';
import type { SiteNode, StructuralNode } from './nodes.js';

/**
 * Fábrica de nodos v3 a partir del vocabulario del catálogo del editor.
 *
 * Existe para que crear un sitio nuevo **no** pase por construir un sitio del
 * modelo anterior y migrarlo acto seguido. Una plantilla describe secciones y
 * piezas; esta fábrica las emite ya como árbol de nodos, con la misma forma que
 * produce la migración para que proyección y bindings no tengan que distinguir
 * el origen de un documento.
 */

export interface NodeSeed {
  type: BlockType;
  content?: string;
  role?: BlockRole;
  style?: BlockStyle;
  eyebrow?: string;
  body?: string;
  assetId?: string | null;
  columns?: GalleryColumns;
}

export interface SectionSeed {
  type: SectionType;
  name: string;
  variant?: SectionVariant;
  blocks: readonly NodeSeed[];
}

function styleOf(seed: NodeSeed): { style?: ReturnType<typeof nodeStyleFromBlockStyle> } {
  return seed.style ? { style: nodeStyleFromBlockStyle(seed.style) } : {};
}

/** Un nodo del documento con la misma forma que produciría la migración. */
export function createNode(seed: NodeSeed, newId: () => string): SiteNode {
  const content = seed.content ?? '';
  const base = {
    id: newId(),
    name: seed.type,
    ...styleOf(seed),
    ...(seed.role ? { role: seed.role } : {}),
  };

  switch (seed.type) {
    case 'heading': return { ...base, type: 'heading', text: content, level: 1 };
    case 'subheading': return { ...base, type: 'heading', text: content, level: 2 };
    case 'text': return { ...base, type: 'paragraph', text: content };
    case 'badge': return { ...base, type: 'badge', text: content };
    case 'icon': return { ...base, type: 'icon', icon: content };
    case 'list': return { ...base, type: 'list', items: content.split('\n').filter(Boolean) };
    case 'button':
      return { ...base, type: 'button', label: content, emphasis: 'primary', link: nodeLinkFromLegacy(seed.style?.link ?? '') };
    case 'image':
      return {
        ...base,
        type: 'image',
        assetId: seed.assetId ?? null,
        alt: seed.style?.alt || content,
        ...(seed.style ? imageFieldsFromBlockStyle(seed.style) : {}),
      };
    case 'button-group': {
      const [primary = '', secondary = ''] = content.split('·').map((part) => part.trim());
      const children: SiteNode[] = [{
        id: newId(), type: 'button', name: 'button', label: primary,
        emphasis: 'primary', link: nodeLinkFromLegacy(seed.style?.link ?? ''),
      }];
      if (secondary) {
        children.push({ id: newId(), type: 'button', name: 'button', label: secondary, emphasis: 'secondary', link: { kind: 'none' } });
      }
      return { ...base, name: 'button-group', type: 'row', children };
    }
    case 'card': {
      const children: SiteNode[] = [];
      if (seed.eyebrow) children.push({ id: newId(), type: 'badge', name: 'badge', text: seed.eyebrow, role: 'eyebrow' });
      children.push({ id: newId(), type: 'heading', name: 'heading', text: content, level: 3, role: 'title' });
      if (seed.body) children.push({ id: newId(), type: 'paragraph', name: 'paragraph', text: seed.body, role: 'body' });
      return { ...base, type: 'card', children };
    }
    case 'divider': return { ...base, name: 'divider', type: 'group', children: [] };
    case 'spacer': return { ...base, name: 'spacer', type: 'group', children: [] };
    case 'container': return { ...base, type: 'container', children: [] };
    case 'columns': {
      const columns: SiteNode[] = [0, 1].map(() => ({ id: newId(), type: 'column' as const, name: 'column', children: [] }));
      return { ...base, type: 'columns', children: columns };
    }
    case 'gallery':
      return {
        ...base,
        style: { ...(base.style ?? {}), layout: { columns: seed.columns ?? 3 } },
        type: 'gallery',
        children: [],
      };
  }
}

/**
 * Sección con su contenedor de contenido. El contenedor usa el identificador
 * derivado que reconoce la proyección: sin él los bloques se insertarían en la
 * raíz de la sección y el canvas los vería un nivel por encima.
 */
export function createSectionNode(seed: SectionSeed, newId: () => string): StructuralNode {
  const id = newId();
  return {
    id,
    type: 'section',
    name: seed.name,
    role: seed.type,
    ...(seed.variant ? { variant: seed.variant } : {}),
    children: [{
      id: sectionContainerId(id),
      type: 'container',
      name: 'Contenido',
      children: seed.blocks.map((block) => createNode(block, newId)),
    }],
  };
}
