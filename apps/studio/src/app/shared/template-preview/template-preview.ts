import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, HostListener, computed, input, output, signal } from '@angular/core';
import type { PreviewDevice, TemplateId } from '@redpoll/site-model';

import type { TemplateDefinition } from '../../core/editor-catalog';
import { createStarterPage } from '../../core/site-factory';
import { SiteRenderer } from '../site-renderer/site-renderer';

@Component({
  selector: 'app-template-preview',
  imports: [CdkTrapFocus, SiteRenderer],
  templateUrl: './template-preview.html',
  styleUrl: './template-preview.scss',
})
export class TemplatePreview {
  readonly template = input.required<TemplateDefinition>();
  readonly closed = output<void>();
  readonly chosen = output<TemplateId>();
  protected readonly device = signal<PreviewDevice>('desktop');

  /**
   * La misma página que produciría crear el sitio. No es una maqueta: el ejemplo
   * y el resultado salen de la misma fábrica y del mismo renderer.
   */
  protected readonly previewPage = computed(() => createStarterPage(this.template()));

  @HostListener('document:keydown.escape')
  protected closeFromKeyboard(): void {
    this.closed.emit();
  }
}
