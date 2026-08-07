import type { PageDocument, SiteDocumentV3 } from './site-document.js';
import type { NodeLink, SiteNode } from './nodes.js';

/**
 * Rutas, navegación y enlaces de un sitio multipágina.
 *
 * Vive aparte de `node-ops` porque no muta el árbol: responde preguntas sobre el
 * documento —qué slug es válido, qué entra en la navegación, qué enlace no lleva
 * a ninguna parte— y esas respuestas las necesitan tanto el editor como el
 * renderer, que no deberían inventarse cada uno las suyas.
 */

/** Reservados por el propio producto: un slug así chocaría con sus rutas. */
export const RESERVED_SLUGS: readonly string[] = ['editor', 'preview', 'api', 'assets'];

const SLUG_BODY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Texto libre a slug. Se separan los diacríticos antes de descartar lo que no
 * sea alfanumérico, porque «Sección» sin ese paso daría `secci-n` en vez de
 * `seccion`.
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** La home es `/`; el resto, `/algo` o `/algo/mas`, en minúsculas y sin acentos. */
export function isValidSlug(slug: string): boolean {
  if (slug === '/') return true;
  if (!slug.startsWith('/')) return false;
  const segments = slug.slice(1).split('/');
  if (!segments.length || segments.some((segment) => !SLUG_BODY.test(segment))) return false;
  return !RESERVED_SLUGS.includes(segments[0] ?? '');
}

/** Deja un slug en forma canónica sin juzgar si es válido. */
export function normalizeSlug(slug: string): string {
  const trimmed = slug.trim().toLowerCase();
  if (!trimmed || trimmed === '/') return '/';
  const segments = trimmed.split('/').map((segment) => slugify(segment)).filter(Boolean);
  return segments.length ? `/${segments.join('/')}` : '/';
}

/** Slug libre dentro del documento, añadiendo sufijo sólo si hace falta. */
export function uniquePageSlug(document: SiteDocumentV3, requested: string, ignoredPageId?: string): string {
  const taken = new Set(
    document.pages.filter((page) => page.id !== ignoredPageId).map((page) => page.slug),
  );
  const base = normalizeSlug(requested);
  if (base !== '/' && !taken.has(base)) return base;
  const stem = base === '/' ? '/pagina' : base;
  for (let suffix = 2; suffix < 500; suffix += 1) {
    const candidate = `${stem}-${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${stem}-${Date.now()}`;
}

export interface NavigationEntry {
  pageId: string;
  label: string;
  slug: string;
  home: boolean;
}

/**
 * Navegación del sitio, derivada de las páginas.
 *
 * Se ordena por `navigation.order` y se cae al orden de la página cuando no lo
 * declara, de modo que reordenar páginas reordene el menú sin tocar nada más.
 * Una página oculta sigue existiendo y siendo alcanzable por enlace directo:
 * ocultar no es despublicar.
 */
export function siteNavigation(document: SiteDocumentV3): readonly NavigationEntry[] {
  return document.pages
    .filter((page) => page.navigation.visible)
    .slice()
    .sort((left, right) => (left.navigation.order ?? left.order) - (right.navigation.order ?? right.order))
    .map((page) => ({
      pageId: page.id,
      label: page.navigation.label?.trim() || page.title,
      slug: page.slug,
      home: page.home,
    }));
}

export function pageBySlug(document: SiteDocumentV3, slug: string): PageDocument | undefined {
  const normalized = normalizeSlug(slug);
  return document.pages.find((page) => page.slug === normalized);
}

/**
 * Un `href` suelto —el que traía el modelo anterior— clasificado.
 *
 * `nodeLinkFromLegacy` sólo sabía distinguir ancla de externo, así que un
 * `/servicios` escrito a mano llegaba al documento marcado como externo. Aquí se
 * reconoce como interno para que el aviso de enlaces rotos pueda juzgarlo.
 */
export function hrefKind(href: string): 'internal' | 'anchor' | 'external' | 'empty' {
  const value = href.trim();
  if (!value || value === '#') return 'empty';
  if (value.startsWith('#')) return 'anchor';
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return 'external';
  return value.startsWith('/') ? 'internal' : 'external';
}

export interface SiteLink {
  /** Página que lo contiene; vacío si vive en el shell, que se dibuja en todas. */
  pageId: string;
  nodeId: string;
  link: NodeLink;
}

function anchorsOf(nodes: readonly SiteNode[], into: Set<string>): void {
  for (const node of nodes) {
    if (node.type === 'section' && node.anchor) into.add(node.anchor);
    into.add(node.id);
    const children = (node as { children?: readonly SiteNode[] }).children;
    if (children?.length) anchorsOf(children, into);
  }
}

function linksOf(nodes: readonly SiteNode[], pageId: string, into: SiteLink[]): void {
  for (const node of nodes) {
    const link = (node as { link?: NodeLink }).link;
    if (link) into.push({ pageId, nodeId: node.id, link });
    const children = (node as { children?: readonly SiteNode[] }).children;
    if (children?.length) linksOf(children, pageId, into);
  }
}

/** Todos los enlaces del documento, con su clase resuelta. */
export function siteLinks(document: SiteDocumentV3): readonly SiteLink[] {
  const links: SiteLink[] = [];
  for (const page of document.pages) linksOf(page.sections, page.id, links);
  for (const piece of [document.shell?.banner, document.shell?.header, document.shell?.footer]) {
    if (piece) linksOf([piece], '', links);
  }
  return links;
}

export interface BrokenLink extends SiteLink {
  reason: 'no-page' | 'no-anchor';
  /** Lo que el usuario escribió, para poder nombrarlo en el aviso. */
  target: string;
}

/**
 * Enlaces que no llevan a ninguna parte dentro del sitio.
 *
 * Sólo se juzga lo interno: un enlace externo puede estar roto y este documento
 * no tiene forma de saberlo sin salir a la red, y uno sin configurar es un botón
 * que el usuario todavía no ha terminado, no un error.
 */
export function brokenLinks(document: SiteDocumentV3): readonly BrokenLink[] {
  const slugs = new Set(document.pages.map((page) => page.slug));
  const pageIds = new Set(document.pages.map((page) => page.id));
  const anchorsByPage = new Map<string, Set<string>>();
  for (const page of document.pages) {
    const anchors = new Set<string>();
    anchorsOf(page.sections, anchors);
    anchorsByPage.set(page.id, anchors);
  }
  // Un anchor del shell vale si existe en alguna página: el shell se dibuja en
  // todas, así que no se le puede exigir una en concreto.
  const anchorExists = (pageId: string, anchor: string): boolean => (pageId
    ? anchorsByPage.get(pageId)?.has(anchor) === true
    : [...anchorsByPage.values()].some((anchors) => anchors.has(anchor)));

  const broken: BrokenLink[] = [];
  for (const entry of siteLinks(document)) {
    const { link } = entry;
    if (link.kind === 'page') {
      const target = link.pageId ?? '';
      if (!pageIds.has(target)) broken.push({ ...entry, reason: 'no-page', target });
      continue;
    }
    if (link.kind === 'anchor') {
      const anchor = (link.anchor ?? '').replace(/^#/, '');
      if (!anchor || !anchorExists(entry.pageId, anchor)) {
        broken.push({ ...entry, reason: 'no-anchor', target: `#${anchor}` });
      }
      continue;
    }
    if (link.kind !== 'external') continue;
    // Un `/algo` escrito a mano llega marcado como externo desde el modelo
    // anterior; si ninguna página lo sirve, está roto igual.
    const href = link.href ?? '';
    const kind = hrefKind(href);
    if (kind === 'internal' && !slugs.has(normalizeSlug(href))) {
      broken.push({ ...entry, reason: 'no-page', target: href });
    } else if (kind === 'anchor' && !anchorExists(entry.pageId, href.slice(1))) {
      broken.push({ ...entry, reason: 'no-anchor', target: href });
    }
  }
  return broken;
}

/**
 * Destino efectivo de un enlace, ya resuelto contra el documento. Lo usan el
 * preview y el renderer para no repetir cada uno la misma resolución.
 */
export function resolveLink(
  document: SiteDocumentV3,
  link: NodeLink | undefined,
): { kind: 'none' | 'page' | 'anchor' | 'external'; href: string; pageId?: string; newTab: boolean } {
  const newTab = link?.newTab === true;
  if (!link || link.kind === 'none') return { kind: 'none', href: '', newTab };
  if (link.kind === 'page') {
    const page = document.pages.find((item) => item.id === link.pageId);
    return page
      ? { kind: 'page', href: page.slug, pageId: page.id, newTab }
      : { kind: 'none', href: '', newTab };
  }
  if (link.kind === 'anchor') {
    const anchor = (link.anchor ?? '').replace(/^#/, '');
    return { kind: 'anchor', href: anchor ? `#${anchor}` : '', newTab };
  }
  const href = link.href ?? '';
  if (hrefKind(href) === 'internal') {
    const page = pageBySlug(document, href);
    if (page) return { kind: 'page', href: page.slug, pageId: page.id, newTab };
  }
  return { kind: 'external', href, newTab };
}
