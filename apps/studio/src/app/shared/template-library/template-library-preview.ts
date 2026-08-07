import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, HostListener, computed, input, output, signal } from '@angular/core';
import type { PreviewDevice } from '@redpoll/site-model';

import { SiteDocumentRenderer } from '../document-renderer/site-document-renderer';
import { pageCount, type TemplateManifest } from '../../core/template-manifest';

/**
 * Vista previa de una plantilla de la biblioteca.
 *
 * Dibuja **el documento real** con el renderer compartido, no una maqueta ni una
 * captura. Es la única forma de que lo que el usuario ve antes de elegir sea lo
 * que va a recibir: una imagen guardada envejece en cuanto se toca la plantilla
 * y una maqueta propia sería un segundo renderer que mantener.
 *
 * El documento se construye al abrir la vista previa y se descarta al cerrarla,
 * de modo que recorrer la galería no arma treinta y seis árboles.
 */
@Component({
  selector: 'app-template-library-preview',
  imports: [CdkTrapFocus, SiteDocumentRenderer],
  templateUrl: './template-library-preview.html',
  styleUrl: './template-library-preview.scss',
})
export class TemplateLibraryPreview {
  readonly manifest = input.required<TemplateManifest>();
  readonly closed = output<void>();
  readonly chosen = output<TemplateManifest>();

  protected readonly device = signal<PreviewDevice>('desktop');
  protected readonly pageIndex = signal(0);

  /** El árbol se construye una vez por plantilla abierta, no por pulsación. */
  protected readonly document = computed(() => this.manifest().factory());
  protected readonly pages = computed(() => this.document().pages);
  protected readonly currentPage = computed(() => this.pages()[Math.min(this.pageIndex(), this.pages().length - 1)]);
  protected readonly currentPageId = computed<string | null>(() => this.currentPage()?.id ?? null);
  protected readonly total = computed(() => pageCount(this.manifest()));

  protected readonly devices: readonly { id: PreviewDevice; label: string; icon: string }[] = [
    { id: 'mobile', label: 'Móvil', icon: '▯' },
    { id: 'tablet', label: 'Tablet', icon: '▭' },
    { id: 'desktop', label: 'Escritorio', icon: '▬' },
  ];

  @HostListener('document:keydown.escape')
  protected close(): void {
    this.closed.emit();
  }

  protected selectDevice(device: PreviewDevice): void {
    this.device.set(device);
  }

  protected selectPage(index: number): void {
    this.pageIndex.set(index);
  }

  protected choose(): void {
    this.chosen.emit(this.manifest());
  }
}
