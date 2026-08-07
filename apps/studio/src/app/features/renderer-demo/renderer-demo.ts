import { Component, signal } from '@angular/core';

import { interactiveDemoDocument } from './interactive-demo-document';
import { SiteDocumentRenderer } from '../../shared/document-renderer/site-document-renderer';
import type { RenderMode } from '../../shared/document-renderer/render-mode';

/**
 * Prueba observable del renderer único.
 *
 * Muestra el mismo documento en modo editor y en modo preview, al ancho elegido.
 * Es la evidencia directa de reutilización: un solo componente, dos modos, y el
 * contenido no cambia entre ellos.
 */
@Component({
  selector: 'app-renderer-demo',
  imports: [SiteDocumentRenderer],
  templateUrl: './renderer-demo.html',
  styleUrl: './renderer-demo.scss',
})
export class RendererDemo {
  protected readonly document = interactiveDemoDocument();
  protected readonly mode = signal<RenderMode>('preview');
  protected readonly panes = [
    { id: 'mobile', label: 'Movil', device: 'mobile' as const },
    { id: 'tablet', label: 'Tablet', device: 'tablet' as const },
    { id: 'desktop', label: 'Escritorio', device: 'desktop' as const },
  ];
}
