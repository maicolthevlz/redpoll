import type { NodeLink } from '@redpoll/site-model';

/**
 * `editor` añade identificadores y ganchos de selección; `preview` produce
 * exactamente el HTML del sitio publicado. El árbol de nodos es el mismo en
 * ambos: la diferencia son atributos, nunca estructura.
 */
export type RenderMode = 'editor' | 'preview';

/** Esquemas que jamás se emiten en un `href`. */
const UNSAFE_SCHEME = /^\s*(javascript|data|vbscript|file):/i;

/**
 * Resuelve un enlace a un `href` seguro, o `null` si no debe haber enlace.
 *
 * Devolver `null` es significativo: el renderer usa `<button>` cuando no hay
 * destino y `<a>` cuando lo hay, en vez de emitir enlaces sin `href`.
 */
export function safeHref(link: NodeLink | undefined, slugById: ReadonlyMap<string, string>): string | null {
  if (!link) return null;
  switch (link.kind) {
    case 'page': {
      const slug = link.pageId ? slugById.get(link.pageId) : undefined;
      return slug ?? null;
    }
    case 'anchor':
      return link.anchor ? `#${link.anchor.replace(/^#/, '')}` : null;
    case 'external': {
      const href = (link.href ?? '').trim();
      if (!href || UNSAFE_SCHEME.test(href)) return null;
      return href;
    }
    default:
      return null;
  }
}

/** `rel` obligatorio cuando el enlace abre en otra pestaña. */
export function linkRel(link: NodeLink | undefined): string | null {
  return link?.newTab ? 'noopener noreferrer' : null;
}

export function linkTarget(link: NodeLink | undefined): string | null {
  return link?.newTab ? '_blank' : null;
}
