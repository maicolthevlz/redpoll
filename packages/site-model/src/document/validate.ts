import { MAX_NODE_DEPTH, isInteractiveNode, isNodeType, isStructuralNode, nodeChildren, type SiteNode } from './nodes.js';
import { SITE_DOCUMENT_VERSION, type PageDocument, type SiteDocumentV3 } from './site-document.js';

/**
 * Validación del documento.
 *
 * Devuelve una lista de hallazgos en vez de lanzar, y distingue `error` de
 * `warning` a propósito: el editor debe poder abrir un documento con problemas
 * recuperables y enseñárselos al usuario, no quedarse en blanco. Sólo los
 * `error` impiden considerar el documento utilizable.
 */

export const VALIDATION_CODES = [
  'unknown-version',
  'page-without-id',
  'duplicate-page-id',
  'duplicate-slug',
  'duplicate-home',
  'missing-home',
  'unknown-node-type',
  'node-without-id',
  'duplicate-node-id',
  'depth-exceeded',
  'invalid-child',
  'broken-internal-link',
  'incompatible-data',
] as const;

export type ValidationCode = (typeof VALIDATION_CODES)[number];

export interface ValidationIssue {
  code: ValidationCode;
  severity: 'error' | 'warning';
  /** Ruta legible dentro del documento, p. ej. `pages[1].sections[0]`. */
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

function issue(code: ValidationCode, severity: 'error' | 'warning', path: string, message: string): ValidationIssue {
  return { code, severity, path, message };
}

function validateNode(
  node: SiteNode,
  path: string,
  depth: number,
  seenIds: Set<string>,
  pageIds: Set<string>,
  issues: ValidationIssue[],
): void {
  if (!node.id) {
    issues.push(issue('node-without-id', 'error', path, 'Un elemento no tiene identificador y no puede referenciarse ni guardarse.'));
  } else if (seenIds.has(node.id)) {
    issues.push(issue('duplicate-node-id', 'error', path, `El identificador "${node.id}" se repite en el documento.`));
  } else {
    seenIds.add(node.id);
  }

  if (!isNodeType(node.type)) {
    issues.push(issue('unknown-node-type', 'error', path, `El tipo de elemento "${String(node.type)}" no existe en este modelo.`));
    return;
  }

  if (depth > MAX_NODE_DEPTH) {
    issues.push(issue(
      'depth-exceeded',
      'error',
      path,
      `El anidamiento supera el máximo de ${MAX_NODE_DEPTH} niveles; simplifica la estructura de esta sección.`,
    ));
    return;
  }

  const children = nodeChildren(node);
  if (children.length && !isStructuralNode(node) && !isInteractiveNode(node)) {
    issues.push(issue('invalid-child', 'error', path, `Un elemento de tipo "${node.type}" no admite elementos dentro.`));
  }

  if ((node as { link?: { kind?: string; pageId?: string } }).link) {
    const link = (node as { link: { kind?: string; pageId?: string } }).link;
    if (link.kind === 'page' && (!link.pageId || !pageIds.has(link.pageId))) {
      issues.push(issue('broken-internal-link', 'warning', path, 'El enlace apunta a una página que ya no existe.'));
    }
  }

  children.forEach((child, index) => validateNode(child, `${path}.children[${index}]`, depth + 1, seenIds, pageIds, issues));
}

function validatePage(page: PageDocument, index: number, pageIds: Set<string>, issues: ValidationIssue[]): void {
  const path = `pages[${index}]`;
  if (!page.id) issues.push(issue('page-without-id', 'error', path, 'Una página no tiene identificador.'));

  const nodeIds = new Set<string>();
  if (!Array.isArray(page.sections)) {
    issues.push(issue('incompatible-data', 'error', path, 'Las secciones de la página no son una lista.'));
    return;
  }
  page.sections.forEach((section, sectionIndex) => {
    const sectionPath = `${path}.sections[${sectionIndex}]`;
    if (section.type !== 'section') {
      issues.push(issue('invalid-child', 'error', sectionPath, 'La raíz de una página sólo admite secciones.'));
    }
    validateNode(section, sectionPath, 1, nodeIds, pageIds, issues);
  });
}

export function validateSiteDocument(document: SiteDocumentV3): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (document?.schemaVersion !== SITE_DOCUMENT_VERSION) {
    issues.push(issue(
      'unknown-version',
      'error',
      'schemaVersion',
      `El documento declara la versión ${String(document?.schemaVersion)} y este editor entiende la ${SITE_DOCUMENT_VERSION}.`,
    ));
    return { valid: false, issues };
  }

  if (!Array.isArray(document.pages) || document.pages.length === 0) {
    issues.push(issue('incompatible-data', 'error', 'pages', 'El sitio no tiene ninguna página.'));
    return { valid: false, issues };
  }

  const pageIds = new Set(document.pages.map((page) => page.id).filter(Boolean));
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  let homes = 0;

  document.pages.forEach((page, index) => {
    const path = `pages[${index}]`;
    if (page.id) {
      if (seenIds.has(page.id)) issues.push(issue('duplicate-page-id', 'error', path, `El identificador de página "${page.id}" está repetido.`));
      seenIds.add(page.id);
    }
    const slug = (page.slug ?? '').trim().toLowerCase();
    if (seenSlugs.has(slug)) {
      issues.push(issue('duplicate-slug', 'error', `${path}.slug`, `La dirección "${page.slug}" ya la usa otra página.`));
    }
    seenSlugs.add(slug);
    if (page.home) homes += 1;
    validatePage(page, index, pageIds, issues);
  });

  if (homes > 1) issues.push(issue('duplicate-home', 'error', 'pages', 'Hay más de una página marcada como inicio.'));
  if (homes === 0) issues.push(issue('missing-home', 'error', 'pages', 'Ninguna página está marcada como inicio.'));

  for (const [slot, node] of Object.entries(document.shell ?? {})) {
    if (node) validateNode(node as SiteNode, `shell.${slot}`, 1, new Set<string>(), pageIds, issues);
  }

  return { valid: !issues.some((item) => item.severity === 'error'), issues };
}

/** Mensajes de error listos para mostrar, sin los avisos recuperables. */
export function validationErrors(result: ValidationResult): string[] {
  return result.issues.filter((item) => item.severity === 'error').map((item) => `${item.path}: ${item.message}`);
}
