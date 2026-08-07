import type { ContentBlock, Site, SiteSection, TemplateId } from '../index.js';
import { imageFieldsFromBlockStyle, nodeLinkFromLegacy, nodeStyleFromBlockStyle } from './legacy-style.js';
import type { ContentNode, SiteNode, StructuralNode } from './nodes.js';
import { SITE_DOCUMENT_VERSION, isSiteDocumentV3, type PageDocument, type SiteDocumentV3 } from './site-document.js';

/**
 * Migración al documento v3.
 *
 * Es determinista e idempotente: un documento ya migrado se devuelve tal cual,
 * y una misma entrada produce siempre la misma salida, incluidos los
 * identificadores. Nada se descarta en silencio — lo que no tiene equivalente
 * se reporta como advertencia con su ruta.
 */

export interface MigrationWarning {
  path: string;
  message: string;
}

export interface MigrationResult {
  document: SiteDocumentV3;
  warnings: MigrationWarning[];
  /** `false` cuando la entrada ya era v3 y no se tocó. */
  migrated: boolean;
}

/** Los identificadores derivan del original para que la migración sea reproducible. */
function derivedId(base: string, suffix: string): string {
  return `${base}--${suffix}`;
}

/**
 * Contenedor de contenido de una sección. La convención se exporta porque la
 * proyección al canvas y la fábrica de documentos tienen que reconocer ese
 * contenedor exactamente igual que lo nombra la migración; si divergieran, los
 * bloques se insertarían un nivel por encima de donde el usuario los ve.
 */
export function sectionContainerId(sectionId: string): string {
  return derivedId(sectionId, 'container');
}

function contentNodeFrom(block: ContentBlock, path: string, warnings: MigrationWarning[]): SiteNode {
  const base = {
    id: block.id,
    name: block.type,
    style: nodeStyleFromBlockStyle(block.style),
    ...(block.role ? { role: block.role } : {}),
  };

  switch (block.type) {
    case 'heading':
      return { ...base, type: 'heading', text: block.content, level: 1 } satisfies ContentNode;
    case 'subheading':
      return { ...base, type: 'heading', text: block.content, level: 2 } satisfies ContentNode;
    case 'text':
      return { ...base, type: 'paragraph', text: block.content } satisfies ContentNode;
    case 'image':
      return {
        ...base,
        type: 'image',
        assetId: block.assetId,
        alt: block.style.alt || block.content,
        ...imageFieldsFromBlockStyle(block.style),
      } satisfies ContentNode;
    case 'button':
      return {
        ...base,
        type: 'button',
        label: block.content,
        emphasis: 'primary',
        link: nodeLinkFromLegacy(block.style.link ?? ''),
      } satisfies ContentNode;
    case 'button-group': {
      // Un grupo era una sola cadena con separador; pasa a ser una fila con dos botones.
      // El único enlace que guardaba el bloque pertenece a la acción principal.
      const [primary = '', secondary = ''] = block.content.split('·').map((part) => part.trim());
      const children: SiteNode[] = [
        {
          id: derivedId(block.id, 'primary'), type: 'button', name: 'button', label: primary,
          emphasis: 'primary', link: nodeLinkFromLegacy(block.style.link ?? ''),
        },
      ];
      if (secondary) {
        children.push({ id: derivedId(block.id, 'secondary'), type: 'button', name: 'button', label: secondary, emphasis: 'secondary', link: { kind: 'none' } });
      }
      return { ...base, type: 'row', children } satisfies StructuralNode;
    }
    case 'card': {
      const children: SiteNode[] = [];
      if (block.eyebrow) children.push({ id: derivedId(block.id, 'eyebrow'), type: 'badge', name: 'badge', text: block.eyebrow, role: 'eyebrow' });
      children.push({ id: derivedId(block.id, 'title'), type: 'heading', name: 'heading', text: block.content, level: 3, role: 'title' });
      if (block.body) children.push({ id: derivedId(block.id, 'body'), type: 'paragraph', name: 'paragraph', text: block.body, role: 'body' });
      return { ...base, type: 'card', children } satisfies StructuralNode;
    }
    case 'icon':
      return { ...base, type: 'icon', icon: block.content } satisfies ContentNode;
    case 'badge':
      return { ...base, type: 'badge', text: block.content } satisfies ContentNode;
    case 'list':
      return { ...base, type: 'list', items: block.content.split('\n').filter(Boolean) } satisfies ContentNode;
    case 'divider':
      return { ...base, type: 'group', children: [] } satisfies StructuralNode;
    case 'spacer':
      return { ...base, type: 'group', children: [] } satisfies StructuralNode;
    case 'container':
      return {
        ...base,
        type: 'container',
        children: (block.slots?.[0] ?? []).map((child, index) => contentNodeFrom(child, `${path}.slots[0][${index}]`, warnings)),
      } satisfies StructuralNode;
    case 'columns':
      return {
        ...base,
        type: 'columns',
        children: (block.slots ?? []).map((slot, slotIndex) => ({
          id: derivedId(block.id, `col${slotIndex}`),
          type: 'column' as const,
          name: 'column',
          children: slot.map((child, index) => contentNodeFrom(child, `${path}.slots[${slotIndex}][${index}]`, warnings)),
        })),
      } satisfies StructuralNode;
    case 'gallery':
      return {
        ...base,
        // El número de columnas es una decisión de reparto, así que vive en el
        // layout del estilo y no en un campo propio del nodo interactivo.
        style: { ...base.style, layout: { columns: block.columns } },
        type: 'gallery',
        children: block.assetIds.map((assetId, index) => ({
          id: derivedId(block.id, `img${index}`),
          type: 'image' as const,
          name: 'image',
          assetId,
          alt: '',
        })),
      };
    default: {
      warnings.push({ path, message: `El bloque "${(block as ContentBlock).type}" no tiene equivalente en el modelo v3 y se conservó como grupo vacío.` });
      return { ...base, type: 'group', children: [] } satisfies StructuralNode;
    }
  }
}

function sectionNodeFrom(section: SiteSection, path: string, warnings: MigrationWarning[]): StructuralNode {
  // Section → Container → nodos de contenido. El contenedor da a la sección un
  // punto de anidamiento estable para layouts futuros sin recolocar los hijos.
  const container: StructuralNode = {
    id: derivedId(section.id, 'container'),
    type: 'container',
    name: 'Contenido',
    children: section.blocks.map((block, index) => contentNodeFrom(block, `${path}.blocks[${index}]`, warnings)),
  };
  return {
    id: section.id,
    type: 'section',
    name: section.name,
    ...(section.variant ? { variant: section.variant } : {}),
    // Los adornos elegidos viajan con la sección: descartarlos aquí los borraría
    // en el mismo momento en que v3 pasa a ser lo que se guarda.
    ...(section.decor?.length ? { decor: section.decor.map((entry) => ({ ...entry })) } : {}),
    role: section.type,
    children: [container],
  };
}

function collectAssets(pages: readonly PageDocument[]): { id: string; kind: 'image' }[] {
  const ids = new Set<string>();
  const walk = (node: SiteNode): void => {
    if (node.type === 'image' && node.assetId) ids.add(node.assetId);
    for (const child of (node as StructuralNode).children ?? []) walk(child);
  };
  for (const page of pages) for (const section of page.sections) walk(section);
  return [...ids].map((id) => ({ id, kind: 'image' as const }));
}

/**
 * Convierte un sitio del modelo anterior en un documento v3.
 * Aplicarla a un documento que ya es v3 lo devuelve intacto.
 */
export function migrateToSiteDocument(input: Site | SiteDocumentV3): MigrationResult {
  if (isSiteDocumentV3(input)) return { document: input, warnings: [], migrated: false };

  const site = input as Site;
  const warnings: MigrationWarning[] = [];
  const homeId = site.homePageId || site.pages[0]?.id;

  const pages: PageDocument[] = site.pages.map((page, index) => ({
    id: page.id,
    title: page.name,
    slug: page.slug || (index === 0 ? '/' : `/${page.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`),
    home: page.id === homeId,
    order: index,
    navigation: { visible: true, label: page.name, order: index },
    sections: page.sections.map((section, sectionIndex) => sectionNodeFrom(section, `pages[${index}].sections[${sectionIndex}]`, warnings)),
  }));

  if (!pages.some((page) => page.home) && pages[0]) pages[0].home = true;

  const now = site.updatedAt || new Date(0).toISOString();
  return {
    document: {
      schemaVersion: SITE_DOCUMENT_VERSION,
      id: site.id,
      name: site.name,
      slug: site.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || site.id,
      templateId: site.templateId as TemplateId,
      createdAt: now,
      updatedAt: now,
      theme: site.theme,
      // El shell nace vacío: en el modelo anterior header y footer eran secciones
      // de la página, y moverlas aquí cambiaría lo que el editor muestra hoy.
      shell: {},
      pages,
      assets: collectAssets(pages),
      settings: { locale: 'es', navigationFromPages: true },
    },
    warnings,
    migrated: true,
  };
}
