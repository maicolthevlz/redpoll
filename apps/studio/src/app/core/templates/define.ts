import type { SiteDocumentV3 } from '@redpoll/site-model';

import { buildDocument, type TemplateBuildSpec } from './builders';
import type {
  TemplateCategory, TemplateInteractionTag, TemplateManifest, TemplateStyleTag,
} from '../template-manifest';
import type { ThemePresetId } from '../theme-presets';

/**
 * Ficha de galería y documento de una plantilla, declarados juntos.
 *
 * El resumen que ve el usuario y el árbol que recibe al elegirla salen de la
 * misma declaración: el número de páginas, sus títulos y su propósito se leen de
 * las páginas reales, no se escriben a mano en la ficha. Sin esto, una plantilla
 * podría prometer cinco páginas en la galería y abrir con tres, y nadie se
 * enteraría hasta que un usuario lo viera.
 */
export interface TemplateMeta {
  category: TemplateCategory;
  industry: string[];
  styleTags: TemplateStyleTag[];
  interactionTags: TemplateInteractionTag[];
  description: string;
  shortDescription: string;
  colorMode: TemplateManifest['colorMode'];
  complexity: TemplateManifest['complexity'];
  interactionLevel: TemplateManifest['interactionLevel'];
  featured?: boolean;
  isNew?: boolean;
  /** Familia visual de la que parte la dirección de arte de la plantilla. */
  themePresetId: ThemePresetId;
}

/**
 * Convierte una plantilla en el sitio de un usuario.
 *
 * Lo único que cambia son la identidad y las fechas: el árbol se conserva tal
 * cual. Los identificadores de nodo y de página **no** se regeneran a propósito
 * —son únicos dentro del documento, que es lo que exige el modelo— porque
 * cambiarlos obligaría a reescribir todos los enlaces internos que la plantilla
 * ya trae resueltos, y ahí es donde se rompería la navegación.
 */
export function instantiateTemplate(
  manifest: TemplateManifest,
  name: string,
  id: string,
  now: string,
): SiteDocumentV3 {
  const document = manifest.factory();
  const trimmed = name.trim();
  return {
    ...document,
    id,
    name: trimmed || document.name,
    slug: trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || document.slug,
    createdAt: now,
    updatedAt: now,
  };
}

export function defineTemplate(spec: TemplateBuildSpec, meta: TemplateMeta): TemplateManifest {
  return {
    id: spec.id,
    version: 1,
    name: spec.name,
    category: meta.category,
    industry: meta.industry,
    styleTags: meta.styleTags,
    interactionTags: meta.interactionTags,
    description: meta.description,
    shortDescription: meta.shortDescription,
    pages: spec.pages.map((page) => ({ title: page.title, slug: page.slug, purpose: page.purpose })),
    colorMode: meta.colorMode,
    complexity: meta.complexity,
    interactionLevel: meta.interactionLevel,
    featured: meta.featured ?? false,
    isNew: meta.isNew ?? false,
    themePresetId: meta.themePresetId,
    factory: (): SiteDocumentV3 => buildDocument(spec),
  };
}
