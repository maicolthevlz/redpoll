import { Component, computed, input } from '@angular/core';
import { nodeChildren } from '@redpoll/site-model';
import type { PageDocument, SiteDocumentV3, SiteNode } from '@redpoll/site-model';

import { NodeRenderer } from './node-renderer';
import type { RenderMode } from './render-mode';

/**
 * Renderer de una página: decide qué piezas del shell se muestran y envuelve el
 * contenido propio en `<main>`. No conoce tipos de nodo — para eso delega.
 */
@Component({
  selector: 'app-page-renderer',
  imports: [NodeRenderer],
  templateUrl: './page-renderer.html',
  styleUrl: './page-renderer.scss',
})
export class PageRenderer {
  readonly document = input.required<SiteDocumentV3>();
  readonly page = input.required<PageDocument>();
  readonly mode = input<RenderMode>('preview');

  protected readonly pageSlugs = computed(
    () => new Map(this.document().pages.map((page) => [page.id, page.slug] as const)),
  );

  /** Una página puede apagar una pieza del shell, nunca redefinirla. */
  protected readonly banner = computed(() => (this.page().shell?.banner === false ? undefined : this.document().shell.banner));
  protected readonly header = computed(() => (this.page().shell?.header === false ? undefined : this.document().shell.header));
  protected readonly footer = computed(() => (this.page().shell?.footer === false ? undefined : this.document().shell.footer));

  /** Páginas visibles en la navegación, en su orden declarado. */
  protected readonly navigation = computed(() => this.document().pages
    .filter((page) => page.navigation?.visible !== false)
    .sort((left, right) => (left.navigation?.order ?? left.order) - (right.navigation?.order ?? right.order)));

  /**
   * La navegación derivada sólo aparece cuando la cabecera no trae la suya.
   *
   * Un shell compuesto —marca, enlaces y una acción— ya resuelve la navegación,
   * y añadirle debajo la lista automática dejaba dos menús con los mismos
   * destinos, uno encima del otro. La lista derivada sigue siendo el respaldo de
   * los documentos cuya cabecera es sólo un logotipo, o que no tienen ninguna.
   */
  protected readonly showDerivedNavigation = computed(() => {
    if (this.navigation().length <= 1) return false;
    const header = this.header();
    return header ? !hasNavigationLinks(header) : true;
  });
}

/** Si el nodo o alguno de sus descendientes es un enlace a otra página. */
function hasNavigationLinks(node: SiteNode): boolean {
  if (node.type === 'link') return true;
  return nodeChildren(node).some(hasNavigationLinks);
}
