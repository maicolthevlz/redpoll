import type { BlockType, ContentBlock, SectionType, SitePage, SiteSection } from '@redpoll/site-model';

import { DEFAULT_BLOCK_STYLE, type TemplateBlockSeed, type TemplateDefinition, type TemplateSectionSeed, sectionByType } from './editor-catalog';

/**
 * Fábrica de secciones del sitio.
 *
 * Vivía dentro de `SiteWorkspaceService`, lo que obligaba al preview de plantilla
 * a inventar su propio HTML para mostrar algo. Al ser una función pura, el sitio
 * creado y el sitio previsualizado nacen de la misma semilla y del mismo árbol de
 * bloques, de modo que el usuario ve antes de crear exactamente lo que obtendrá.
 */

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

export function defaultContent(type: BlockType): string {
  switch (type) {
    case 'heading': return 'Una idea que merece su espacio';
    case 'subheading': return 'Todo lo que necesitas, sin ruido';
    case 'text': return 'Toca este texto para contar una historia clara y memorable.';
    case 'image': return 'Imagen de la marca';
    case 'button': return 'Conocer más';
    case 'button-group': return 'Empezar ahora · Ver detalles';
    case 'card': return 'Una ventaja concreta para tu audiencia';
    case 'icon': return '✦';
    case 'badge': return 'NUEVO';
    case 'list': return 'Primera idea\nSegunda idea\nTercera idea';
    case 'divider': return '';
    case 'spacer': return '';
    case 'container': return 'Contenedor';
    case 'columns': return 'Columnas';
    case 'gallery': return 'Galería de proyectos';
  }
}

export function createBlock(type: BlockType, content: string | undefined, seed?: TemplateBlockSeed): ContentBlock {
  const style = { ...structuredClone(DEFAULT_BLOCK_STYLE), ...(seed?.style ?? {}) };
  const base = {
    id: newId(),
    type,
    content: content ?? defaultContent(type),
    style,
    ...(seed?.role ? { role: seed.role } : {}),
    slots: type === 'container' ? [[]] : type === 'columns' ? [[], []] : undefined,
  };
  if (type === 'image') return {
    ...base,
    type,
    assetId: seed?.assetId ?? null,
    assetWidth: seed?.assetWidth ?? 0,
    assetHeight: seed?.assetHeight ?? 0,
  };
  if (type === 'gallery') return { ...base, type, assetIds: [], columns: 3 };
  if (type === 'card') return {
    ...base,
    type,
    eyebrow: seed?.eyebrow ?? 'DESTACADO',
    body: seed?.body ?? 'Describe aquí lo que hace especial a este elemento.',
  };
  return { ...base, type: type as Exclude<BlockType, 'image' | 'gallery' | 'card'> };
}

export function createSection(seedOrType: TemplateSectionSeed | SectionType): SiteSection {
  const type = typeof seedOrType === 'string' ? seedOrType : seedOrType.type;
  const content = typeof seedOrType === 'string' ? [] : seedOrType.content;
  const blockSeeds = typeof seedOrType === 'string' ? undefined : seedOrType.blocks;
  const definition = sectionByType(type);
  return {
    id: newId(),
    name: definition.name,
    type,
    ...(typeof seedOrType !== 'string' && seedOrType.variant ? { variant: seedOrType.variant } : {}),
    blocks: blockSeeds
      ? blockSeeds.map((block) => createBlock(block.type, block.content, block))
      : definition.blocks.map((blockType, index) => createBlock(blockType, content[index])),
  };
}

/** Página inicial de una plantilla; la usan tanto la creación real como el preview. */
export function createStarterPage(template: TemplateDefinition): SitePage {
  return {
    id: newId(),
    name: 'Inicio',
    slug: '/',
    sections: template.starterSections.map((seed) => createSection(seed)),
  };
}
