import { SITE_DOCUMENT_VERSION, createNode, createSectionNode } from '@redpoll/site-model';
import type {
  BlockStyle, NodeSeed, PageDocument, SectionSeed, SectionType, SiteAsset, SiteDocumentV3,
  SiteNode, StructuralNode, TemplateId,
} from '@redpoll/site-model';

import {
  DEFAULT_BLOCK_STYLE, type TemplateBlockSeed, type TemplateSectionSeed, sectionByType, templateById,
} from './editor-catalog';
import { defaultContent, newId } from './site-factory';

/**
 * Creación directa de documentos v3.
 *
 * Un sitio nuevo nace ya como documento v3. No se construye un sitio del modelo
 * anterior para migrarlo acto seguido: ese atajo volvería a poner el formato
 * antiguo en el camino de escritura, que es justo lo que este bloque cierra, y
 * además haría que la plantilla pasara por dos traducciones antes de llegar al
 * disco.
 *
 * Las plantillas no se rediseñan: se leen las mismas semillas del catálogo y se
 * emiten como nodos.
 */

function styleOf(partial: Partial<BlockStyle> | undefined): BlockStyle {
  return { ...structuredClone(DEFAULT_BLOCK_STYLE), ...(partial ?? {}) };
}

function seedFromTemplateBlock(block: TemplateBlockSeed): NodeSeed {
  return {
    type: block.type,
    content: block.content,
    style: styleOf(block.style),
    ...(block.role ? { role: block.role } : {}),
    ...(block.assetId !== undefined ? { assetId: block.assetId } : {}),
    ...(block.eyebrow !== undefined ? { eyebrow: block.eyebrow } : {}),
    ...(block.body !== undefined ? { body: block.body } : {}),
  };
}

/** Semilla de sección a partir del catálogo, con o sin composición explícita. */
export function sectionSeedFrom(seedOrType: TemplateSectionSeed | SectionType): SectionSeed {
  const type = typeof seedOrType === 'string' ? seedOrType : seedOrType.type;
  const definition = sectionByType(type);
  if (typeof seedOrType === 'string') {
    return {
      type,
      name: definition.name,
      blocks: definition.blocks.map((blockType) => ({ type: blockType, content: defaultContent(blockType), style: styleOf(undefined) })),
    };
  }
  const blocks: NodeSeed[] = seedOrType.blocks
    ? seedOrType.blocks.map(seedFromTemplateBlock)
    : definition.blocks.map((blockType, index) => ({
      type: blockType,
      content: seedOrType.content[index] ?? defaultContent(blockType),
      style: styleOf(undefined),
    }));
  return {
    type,
    name: definition.name,
    ...(seedOrType.variant ? { variant: seedOrType.variant } : {}),
    blocks,
  };
}

export function createSection(seedOrType: TemplateSectionSeed | SectionType): StructuralNode {
  return createSectionNode(sectionSeedFrom(seedOrType), newId);
}

export function createBlockNode(seed: NodeSeed): SiteNode {
  return createNode({ ...seed, style: seed.style ?? styleOf(undefined) }, newId);
}

/** Los medios de una plantilla entran ya en el catálogo del documento. */
function assetsFromTemplate(sections: readonly TemplateSectionSeed[]): SiteAsset[] {
  const assets = new Map<string, SiteAsset>();
  for (const section of sections) {
    for (const block of section.blocks ?? []) {
      if (block.type !== 'image' || !block.assetId) continue;
      assets.set(block.assetId, {
        id: block.assetId,
        kind: 'image',
        ...(block.content ? { alt: block.content } : {}),
        ...(block.assetWidth ? { width: block.assetWidth } : {}),
        ...(block.assetHeight ? { height: block.assetHeight } : {}),
      });
    }
  }
  return [...assets.values()];
}

export function createPageDocument(name: string, slug: string, order: number, home: boolean): PageDocument {
  return {
    id: newId(),
    title: name,
    slug,
    home,
    order,
    navigation: { visible: true, label: name, order },
    sections: [],
  };
}

/**
 * Cabecera y pie de la plantilla salen de la página y entran al shell.
 *
 * Es lo que convierte el sitio en multipágina de verdad: una página nueva nace
 * con navegación y cierre sin copiarlos, y editar la navbar una vez la cambia en
 * todas. Mientras vivieron como secciones de la portada, cualquier página creada
 * después aparecía descabezada.
 */
function splitShell(sections: readonly StructuralNode[]): { shell: SiteDocumentV3['shell']; content: StructuralNode[] } {
  const shell: SiteDocumentV3['shell'] = {};
  const content: StructuralNode[] = [];
  for (const section of sections) {
    const kind = section.role;
    if (kind === 'header' && !shell.header) shell.header = section;
    else if (kind === 'footer' && !shell.footer) shell.footer = section;
    else content.push(section);
  }
  return { shell, content };
}

export function createSiteDocument(name: string, templateId: TemplateId): SiteDocumentV3 {
  const template = templateById(templateId);
  const now = new Date().toISOString();
  const { shell, content } = splitShell(template.starterSections.map((seed) => createSection(seed)));
  const home: PageDocument = {
    ...createPageDocument('Inicio', '/', 0, true),
    sections: content,
  };
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: newId(),
    name: name.trim(),
    slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sitio',
    templateId,
    createdAt: now,
    updatedAt: now,
    theme: structuredClone(template.theme),
    shell,
    pages: [home],
    assets: assetsFromTemplate(template.starterSections),
    settings: { locale: 'es', navigationFromPages: true },
  };
}
