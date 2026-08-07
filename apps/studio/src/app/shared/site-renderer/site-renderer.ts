import { Component, computed, input } from '@angular/core';
import { fontStack, resolvedDecor } from '@redpoll/site-model';
import type { LegacyShellProjection, PreviewDevice, SectionDecor, SiteFont, SitePage, SiteSection, SiteTheme, TemplateId } from '@redpoll/site-model';

import { SiteBlock } from './site-block';

/**
 * Renderer único del sitio, sin herramientas de edición.
 *
 * Emite exactamente el mismo contrato de DOM que el lienzo del editor —
 * `.site-page`, `.site-section[data-variant]`, `.section-blocks`,
 * `.rendered-block[data-role]` — para que la capa de composición
 * (`_site-compositions.scss`) los vista igual. El editor añade encima sus
 * adornos; aquí no hay ninguno.
 */
@Component({
  selector: 'app-site-renderer',
  imports: [SiteBlock],
  templateUrl: './site-renderer.html',
  styleUrl: './site-renderer.scss',
})
export class SiteRenderer {
  readonly page = input.required<SitePage>();
  readonly theme = input.required<SiteTheme>();
  readonly templateId = input.required<TemplateId>();
  readonly device = input<PreviewDevice>('desktop');
  /**
   * Cabecera y pie compartidos del documento. Se dibujan alrededor de la página
   * porque no le pertenecen: viven una vez y se ven en todas.
   */
  readonly shell = input<LegacyShellProjection>({});

  protected readonly sections = computed(() => this.page().sections);
  protected readonly fonts = computed(() => fontStack(this.theme().font as SiteFont));

  protected decorOf(section: SiteSection): readonly SectionDecor[] {
    return resolvedDecor(section.variant, section.decor);
  }

  /** El primer viewport carga sus medios con prioridad; el resto queda diferido. */
  protected isPriority(sectionIndex: number): boolean {
    return sectionIndex <= 1;
  }
}
