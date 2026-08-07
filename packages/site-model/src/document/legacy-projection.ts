import type {
  BlockRole, BlockType, ContentBlock, GalleryColumns, SectionType, SectionVariant,
  Site, SitePage, SiteSection,
} from '../index.js';
import { blockStyleFromNode } from './legacy-style.js';
import { sectionContainerId } from './migrate.js';
import { isInteractiveNode, isStructuralNode, type SiteNode, type StructuralNode } from './nodes.js';
import type { PageDocument, SiteDocumentV3, SiteShell } from './site-document.js';

/**
 * Proyección del documento v3 a la vista que el canvas actual sabe dibujar.
 *
 * **No es una segunda fuente de verdad.** Es una lectura: se deriva del
 * documento, no se guarda, no se edita y se rehace entera después de cada
 * mutación. El canvas la consume como si fuera el modelo anterior, pero cada
 * campo que muestra viene acompañado de un *binding* que dice exactamente en qué
 * nodo y en qué propiedad de v3 vive. Editar significa recorrer ese binding y
 * ejecutar una operación del árbol; nunca modificar la proyección y volver a
 * migrar.
 *
 * Los identificadores no se inventan: el id de un bloque proyectado **es** el id
 * del nodo que lo ancla. Eso cierra el problema que dejó abierto la proyección
 * anterior, donde `b3--title` no tenía destino escribible.
 */

/** Campos que el canvas puede editar en un bloque. */
export const LEGACY_EDITABLE_FIELDS = [
  'content', 'style', 'link', 'alt', 'eyebrow', 'body',
  'secondaryContent', 'secondaryLink', 'assetId', 'assetIds', 'columns',
] as const;

export type LegacyEditableField = (typeof LEGACY_EDITABLE_FIELDS)[number];

/** Tipo de nodo que hay que crear cuando el destino todavía no existe. */
export interface LegacyTextCreation {
  type: 'heading' | 'paragraph' | 'badge' | 'button';
  role?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  emphasis?: 'primary' | 'secondary';
}

/** Nodo y propiedad concretos donde se escribe un texto del canvas. */
export interface LegacyTextTarget {
  /** Vacío cuando el nodo todavía no existe y hay que crearlo al escribir. */
  nodeId: string;
  field: 'text' | 'label' | 'icon' | 'items';
  create?: LegacyTextCreation;
  /** Contenedor donde se crea el nodo que falta. */
  parentId?: string;
  index?: number;
}

export interface LegacyNodeTarget {
  nodeId: string;
}

/**
 * Mapa de un bloque del canvas a las propiedades de v3 que lo alimentan.
 * Lo que no aparece aquí no tiene destino seguro y es de sólo lectura.
 */
export interface LegacyBlockBinding {
  /** Nodo ancla: el que el bloque representa. Su id es el id del bloque. */
  nodeId: string;
  legacyType: BlockType;
  content?: LegacyTextTarget;
  eyebrow?: LegacyTextTarget;
  body?: LegacyTextTarget;
  /** Acciones de un grupo de botones, cada una con su texto y su enlace. */
  primaryAction?: LegacyTextTarget;
  secondaryAction?: LegacyTextTarget;
  /** Nodo cuyo `link` escribe `style.link`. */
  link?: LegacyNodeTarget;
  /** Nodo cuyo `link` escribe el enlace de la acción secundaria. */
  secondaryLink?: LegacyNodeTarget;
  /** Nodo cuyo `alt` escribe `style.alt`. */
  alt?: LegacyNodeTarget;
  /** Nodo `image` cuyo `assetId` escribe la biblioteca de medios. */
  asset?: LegacyNodeTarget;
  /** Nodo `gallery` cuyos hijos son la selección de medios. */
  assets?: LegacyNodeTarget;
  /** Nodo cuyo `style.layout.columns` reparte la galería. */
  columns?: LegacyNodeTarget;
  /** El estilo del bloque escribe el estilo de este nodo. */
  style?: LegacyNodeTarget;
  /** Campos que el canvas muestra y no puede guardar. */
  readonlyFields: readonly LegacyEditableField[];
}

export interface LegacySectionBinding {
  sectionNodeId: string;
  /** Nodo del que cuelgan los bloques de la sección. */
  contentNodeId: string;
  pageId: string;
}

/** Ranura de un bloque contenedor: dónde insertar dentro de él. */
export interface LegacySlotBinding {
  blockId: string;
  slotIndex: number;
  /** Nodo v3 que recibe los hijos de esa ranura. */
  containerNodeId: string;
}

/** Cabecera, banner y pie compartidos, ya proyectados una sola vez. */
export interface LegacyShellProjection {
  banner?: SiteSection;
  header?: SiteSection;
  footer?: SiteSection;
}

export interface LegacyCanvasProjection {
  /** Vista de sólo lectura. Mutarla no cambia nada: el documento manda. */
  site: Site;
  /** Se dibuja alrededor de cualquier página, no dentro de sus secciones. */
  shell: LegacyShellProjection;
  blocks: ReadonlyMap<string, LegacyBlockBinding>;
  sections: ReadonlyMap<string, LegacySectionBinding>;
  slots: ReadonlyMap<string, LegacySlotBinding>;
}

export function slotKey(blockId: string, slotIndex: number): string {
  return `${blockId}:${slotIndex}`;
}

interface Collector {
  document: SiteDocumentV3;
  blocks: Map<string, LegacyBlockBinding>;
  sections: Map<string, LegacySectionBinding>;
  slots: Map<string, LegacySlotBinding>;
}

function readonlyExcept(...bound: LegacyEditableField[]): LegacyEditableField[] {
  const kept = new Set<LegacyEditableField>(bound);
  return LEGACY_EDITABLE_FIELDS.filter((field) => !kept.has(field));
}

function childrenOf(node: SiteNode): readonly SiteNode[] {
  return isStructuralNode(node) || isInteractiveNode(node) ? node.children : [];
}

function childByRole(node: SiteNode, role: string, type: string): SiteNode | undefined {
  const children = childrenOf(node);
  return children.find((child) => child.role === role) ?? children.find((child) => child.type === type);
}

function textOf(node: SiteNode | undefined): string {
  if (!node) return '';
  const candidate = node as { text?: string; label?: string; icon?: string };
  return candidate.text ?? candidate.label ?? candidate.icon ?? '';
}

function baseBlock(node: SiteNode, type: BlockType, content: string): ContentBlock {
  return {
    id: node.id,
    type,
    content,
    style: blockStyleFromNode(node),
    ...(node.role ? { role: node.role as BlockRole } : {}),
  } as unknown as ContentBlock;
}

/**
 * Un `group` vacío es lo que la migración emite para separador y espaciador; el
 * nombre del nodo conserva cuál de los dos era. Sin esa pista los dos volverían
 * como el mismo bloque y el usuario vería cambiar su página al recargar.
 */
function legacyTypeOfGroup(node: SiteNode): BlockType {
  if (node.name === 'spacer') return 'spacer';
  if (node.name === 'divider') return 'divider';
  return 'container';
}

function projectContainer(
  node: SiteNode,
  slots: (readonly SiteNode[])[],
  containerIds: string[],
  type: BlockType,
  collector: Collector,
): ContentBlock {
  collector.blocks.set(node.id, {
    nodeId: node.id,
    legacyType: type,
    style: { nodeId: node.id },
    readonlyFields: readonlyExcept('style'),
  });
  const projected = slots.map((children, index) => {
    collector.slots.set(slotKey(node.id, index), {
      blockId: node.id,
      slotIndex: index,
      containerNodeId: containerIds[index] ?? node.id,
    });
    return children
      .map((child) => projectBlock(child, collector))
      .filter((child): child is ContentBlock => child !== null);
  });
  return { ...baseBlock(node, type, node.name), slots: projected } as ContentBlock;
}

/** Un nodo del documento visto como bloque del canvas, o `null` si no lo es. */
function projectBlock(node: SiteNode, collector: Collector): ContentBlock | null {
  switch (node.type) {
    case 'heading': {
      const type: BlockType = node.level >= 2 ? 'subheading' : 'heading';
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: type,
        content: { nodeId: node.id, field: 'text' },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style'),
      });
      return baseBlock(node, type, node.text);
    }
    case 'paragraph':
    case 'quote': {
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'text',
        content: { nodeId: node.id, field: 'text' },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style'),
      });
      return baseBlock(node, 'text', node.text);
    }
    case 'badge': {
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'badge',
        content: { nodeId: node.id, field: 'text' },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style'),
      });
      return baseBlock(node, 'badge', node.text);
    }
    case 'icon': {
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'icon',
        content: { nodeId: node.id, field: 'icon' },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style'),
      });
      return baseBlock(node, 'icon', node.icon);
    }
    case 'list': {
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'list',
        content: { nodeId: node.id, field: 'items' },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style'),
      });
      return baseBlock(node, 'list', node.items.join('\n'));
    }
    case 'button':
    case 'link': {
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'button',
        content: { nodeId: node.id, field: 'label' },
        link: { nodeId: node.id },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style', 'link'),
      });
      return baseBlock(node, 'button', node.label);
    }
    case 'image': {
      // `content` y `alt` son el mismo texto: la migración los unificó en `alt`,
      // así que sólo uno de los dos puede ser la vía de escritura.
      const size = assetSizeOf(collector.document, node.assetId);
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'image',
        alt: { nodeId: node.id },
        asset: { nodeId: node.id },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('style', 'alt', 'assetId'),
      });
      return {
        ...baseBlock(node, 'image', node.alt),
        type: 'image',
        assetId: node.assetId,
        assetWidth: size.width,
        assetHeight: size.height,
      } as ContentBlock;
    }
    case 'card': {
      const title = childByRole(node, 'title', 'heading');
      const eyebrow = childByRole(node, 'eyebrow', 'badge');
      const body = childByRole(node, 'body', 'paragraph');
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'card',
        content: title
          ? { nodeId: title.id, field: 'text' }
          : { nodeId: '', field: 'text', create: { type: 'heading', role: 'title', level: 3 }, parentId: node.id, index: 0 },
        eyebrow: eyebrow
          ? { nodeId: eyebrow.id, field: 'text' }
          : { nodeId: '', field: 'text', create: { type: 'badge', role: 'eyebrow' }, parentId: node.id, index: 0 },
        body: body
          ? { nodeId: body.id, field: 'text' }
          : { nodeId: '', field: 'text', create: { type: 'paragraph', role: 'body' }, parentId: node.id },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style', 'eyebrow', 'body'),
      });
      return {
        ...baseBlock(node, 'card', textOf(title)),
        type: 'card',
        eyebrow: textOf(eyebrow),
        body: textOf(body),
      } as ContentBlock;
    }
    case 'row':
    case 'stack': {
      const children = childrenOf(node);
      const buttons = children.filter((child) => child.type === 'button');
      const isActionGroup = node.name === 'button-group' || (buttons.length > 0 && buttons.length === children.length);
      if (!isActionGroup) return projectContainer(node, [children], [node.id], 'container', collector);

      const [primary, secondary] = buttons;
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'button-group',
        content: primary
          ? { nodeId: primary.id, field: 'label' }
          : { nodeId: '', field: 'label', create: { type: 'button', emphasis: 'primary' }, parentId: node.id },
        primaryAction: primary
          ? { nodeId: primary.id, field: 'label' }
          : { nodeId: '', field: 'label', create: { type: 'button', emphasis: 'primary' }, parentId: node.id },
        secondaryAction: secondary
          ? { nodeId: secondary.id, field: 'label' }
          : { nodeId: '', field: 'label', create: { type: 'button', emphasis: 'secondary' }, parentId: node.id },
        ...(primary ? { link: { nodeId: primary.id } } : {}),
        ...(secondary ? { secondaryLink: { nodeId: secondary.id } } : {}),
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('content', 'style', 'link', 'secondaryContent', 'secondaryLink'),
      });
      return baseBlock(node, 'button-group', buttons.map(textOf).join(' · '));
    }
    case 'container':
    case 'grid':
    // Una colección se proyecta como contenedor para que el canvas dibuje y deje
    // editar sus piezas. Sin esto caería al caso por omisión y aparecería como un
    // texto de sólo lectura, con las tarjetas invisibles.
    case 'collection':
    // Una pestaña y un ítem de acordeón son contenedores para el canvas: así se
    // dibujan y se editan sus hijos en vez de aparecer como texto muerto.
    case 'tab':
    case 'accordionItem':
      return projectContainer(node, [childrenOf(node)], [node.id], 'container', collector);
    case 'group': {
      const type = legacyTypeOfGroup(node);
      if (type === 'container') return projectContainer(node, [childrenOf(node)], [node.id], 'container', collector);
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: type,
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('style'),
      });
      return baseBlock(node, type, '');
    }
    case 'columns': {
      const columns = childrenOf(node).filter((child) => child.type === 'column');
      return projectContainer(
        node,
        columns.map((column) => childrenOf(column)),
        columns.map((column) => column.id),
        'columns',
        collector,
      );
    }
    case 'gallery': {
      const assetIds = childrenOf(node)
        .filter((child) => child.type === 'image')
        .map((child) => (child as { assetId: string | null }).assetId)
        .filter((id): id is string => Boolean(id));
      const columns = node.style?.layout?.columns;
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'gallery',
        assets: { nodeId: node.id },
        columns: { nodeId: node.id },
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('style', 'assetIds', 'columns'),
      });
      return {
        ...baseBlock(node, 'gallery', node.name),
        type: 'gallery',
        assetIds,
        columns: (columns === 2 || columns === 4 ? columns : 3) as GalleryColumns,
      } as ContentBlock;
    }
    case 'carousel':
    case 'tabs':
    case 'accordion':
    case 'modal':
      return projectContainer(node, [childrenOf(node)], [node.id], 'container', collector);
    case 'section':
    case 'column':
      // Una sección es una sección y una columna es una ranura de su `columns`:
      // ninguna de las dos es un bloque del canvas.
      return null;
    default: {
      // `richText`, `stat`, `socialLinks`, `video` y `form` no tienen bloque
      // equivalente: se muestran como texto y no se pueden guardar desde aquí.
      collector.blocks.set(node.id, {
        nodeId: node.id, legacyType: 'text',
        style: { nodeId: node.id },
        readonlyFields: readonlyExcept('style'),
      });
      return baseBlock(node, 'text', node.name);
    }
  }
}

/** El contenedor de contenido de una sección, o la sección misma si no lo tiene. */
export function sectionContentNode(section: StructuralNode): StructuralNode {
  const only = section.children.length === 1 ? section.children[0] : undefined;
  return only?.type === 'container' && only.id === sectionContainerId(section.id) ? only : section;
}

function projectSection(section: StructuralNode, page: PageDocument, collector: Collector): SiteSection {
  const content = sectionContentNode(section);
  collector.sections.set(section.id, { sectionNodeId: section.id, contentNodeId: content.id, pageId: page.id });
  const decor = section.type === 'section' ? section.decor : undefined;
  return {
    id: section.id,
    name: section.name,
    type: (section.role ?? 'hero') as SectionType,
    ...(section.variant ? { variant: section.variant as SectionVariant } : {}),
    ...(decor?.length ? { decor: decor.map((entry) => ({ ...entry })) } : {}),
    blocks: content.children
      .map((child) => projectBlock(child, collector))
      .filter((child): child is ContentBlock => child !== null),
  };
}

/**
 * Cabecera y pie viven una sola vez en el documento y se dibujan en todas las
 * páginas. La proyección los coloca alrededor del contenido propio de cada
 * página, que es lo que ve el visitante: sin esto, una página creada después de
 * la portada aparecería sin navegación ni cierre.
 *
 * Una página puede apagar una pieza del shell (`page.shell`), pero no
 * redefinirla: dos cabeceras distintas en el mismo sitio no son una función, son
 * un descuido que se paga al mantenerlas.
 */
function projectPage(page: PageDocument, collector: Collector): SitePage {
  return {
    id: page.id,
    name: page.title,
    slug: page.slug,
    sections: page.sections.map((section) => projectSection(section, page, collector)),
  };
}

/**
 * Cabecera y pie se proyectan **aparte** de las secciones de la página.
 *
 * Meterlos dentro de `page.sections` haría que el índice de una sección en la
 * proyección dejara de ser el mismo que en el documento, y las operaciones que
 * trabajan por índice —insertar, mover— acabarían una posición desplazadas. Sus
 * bloques sí entran en el mismo mapa de bindings, así que se editan como
 * cualquier otro: lo que cambia es dónde se dibujan, no si se pueden tocar.
 */
function projectShell(shell: SiteShell, page: PageDocument | undefined, collector: Collector): LegacyShellProjection {
  if (!page) return {};
  return {
    ...(shell.banner ? { banner: projectSection(shell.banner, page, collector) } : {}),
    ...(shell.header ? { header: projectSection(shell.header, page, collector) } : {}),
    ...(shell.footer ? { footer: projectSection(shell.footer, page, collector) } : {}),
  };
}

/**
 * Proyecta el documento entero. Se rehace después de cada mutación: es barato
 * frente a la alternativa de mantener sincronizados dos estados editables, que
 * es exactamente el fallo que este bloque elimina.
 */
export function projectLegacyCanvas(document: SiteDocumentV3): LegacyCanvasProjection {
  const collector: Collector = { document, blocks: new Map(), sections: new Map(), slots: new Map() };
  const pages = document.pages.map((page) => projectPage(page, collector));
  const home = document.pages.find((page) => page.home) ?? document.pages[0];
  const shell = projectShell(document.shell ?? {}, home, collector);
  const site: Site = {
    id: document.id,
    name: document.name,
    schemaVersion: 6,
    templateId: document.templateId,
    theme: structuredClone(document.theme),
    homePageId: home?.id ?? pages[0]?.id ?? '',
    pages,
    updatedAt: document.updatedAt,
  };
  return { site, shell, blocks: collector.blocks, sections: collector.sections, slots: collector.slots };
}

/** Dimensiones del medio, que en v3 viven en el catálogo de assets del sitio. */
export function assetSizeOf(document: SiteDocumentV3, assetId: string | null): { width: number; height: number } {
  const asset = assetId ? document.assets.find((item) => item.id === assetId) : undefined;
  return { width: asset?.width ?? 0, height: asset?.height ?? 0 };
}
