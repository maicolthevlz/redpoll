import type { SiteTheme, TemplateId } from '../index.js';
import type { StructuralNode } from './nodes.js';

/**
 * Documento del sitio, tercera generación del modelo.
 *
 * Nota de versionado: el bloque que lo encargó lo llama «schema 3» por ser el
 * tercer modelo estructural, pero `schemaVersion` es un contador de formato de
 * almacenamiento que el repositorio ya tenía en 6. Bajarlo a 3 haría que los
 * sitios guardados se leyeran como más nuevos que el código y la migración no
 * se dispararía nunca. Por eso el documento v3 se almacena como
 * `schemaVersion: 7`, el siguiente de la cadena existente.
 */
export const SITE_DOCUMENT_VERSION = 7;

export interface SiteSeo {
  title?: string;
  description?: string;
  ogAssetId?: string | null;
}

/**
 * Elementos compartidos por todas las páginas. Viven una sola vez en el
 * documento: duplicarlos por página haría que editar el header obligara a
 * repetir el cambio en cada una, y que dos páginas pudieran divergir sin querer.
 */
export interface SiteShell {
  banner?: StructuralNode;
  header?: StructuralNode;
  footer?: StructuralNode;
}

/** Una página puede apagar una pieza del shell, pero no redefinirla. */
export interface PageShellConfig {
  banner?: boolean;
  header?: boolean;
  footer?: boolean;
}

export interface PageNavigation {
  /** Si la página aparece en la navegación del shell. */
  visible: boolean;
  label?: string;
  order?: number;
}

export interface PageDocument {
  id: string;
  title: string;
  slug: string;
  description?: string;
  home: boolean;
  order: number;
  seo?: SiteSeo;
  navigation: PageNavigation;
  shell?: PageShellConfig;
  /** Contenido propio de la página: siempre nodos `section` en la raíz. */
  sections: StructuralNode[];
}

export interface SiteAsset {
  id: string;
  kind: 'image' | 'video' | 'icon';
  alt?: string;
  width?: number;
  height?: number;
}

export interface SiteSettings {
  locale: string;
  /** Navegación derivada del orden de páginas salvo que se fije a mano. */
  navigationFromPages: boolean;
}

export interface SiteDocumentV3 {
  schemaVersion: typeof SITE_DOCUMENT_VERSION;
  id: string;
  name: string;
  slug: string;
  templateId: TemplateId;
  createdAt: string;
  updatedAt: string;
  theme: SiteTheme;
  shell: SiteShell;
  pages: PageDocument[];
  assets: SiteAsset[];
  settings: SiteSettings;
  seo?: SiteSeo;
}

export function isSiteDocumentV3(value: unknown): value is SiteDocumentV3 {
  return Boolean(value)
    && typeof value === 'object'
    && (value as { schemaVersion?: unknown }).schemaVersion === SITE_DOCUMENT_VERSION;
}
