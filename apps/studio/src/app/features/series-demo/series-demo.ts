import { Component, signal } from '@angular/core';
import { SITE_DOCUMENT_VERSION } from '@redpoll/site-model';
import type { PreviewDevice, SectionNode, SiteDocumentV3 } from '@redpoll/site-model';

import { COLLECTION_EXAMPLES, createExampleCollection } from '../../core/collection-examples';
import { SiteDocumentRenderer } from '../../shared/document-renderer/site-document-renderer';
import type { RenderMode } from '../../shared/document-renderer/render-mode';

/**
 * Las siete series repetibles, dibujadas por el renderer real.
 *
 * Vive aparte del demo general porque aquel tiene su propio contrato —es la
 * prueba de que editor y preview coinciden— y meterle siete secciones más lo
 * convertiría en otra cosa. Aquí el asunto es uno solo: que una serie con datos
 * de verdad se compone bien y que sus filtros funcionan.
 *
 * Los identificadores se numeran en vez de sortearse para que dos cargas den el
 * mismo documento y las capturas se puedan comparar entre sí.
 */
function seriesDocument(): SiteDocumentV3 {
  let counter = 0;
  const sections = COLLECTION_EXAMPLES.map((example) => ({
    id: `serie-${example.id}`,
    type: 'section',
    name: example.name,
    anchor: `serie-${example.id}`,
    children: [
      { id: `serie-${example.id}-title`, type: 'heading', name: 'Título', text: example.name, level: 2, role: 'title' },
      { id: `serie-${example.id}-sub`, type: 'paragraph', name: 'Bajada', text: example.description, role: 'body' },
      createExampleCollection(example, () => `ex${(counter += 1)}`),
    ],
  } as SectionNode));

  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'series-doc',
    name: 'Series repetibles',
    slug: 'series',
    templateId: 'minimal',
    createdAt: '2026-08-05T00:00:00.000Z',
    updatedAt: '2026-08-05T00:00:00.000Z',
    theme: {
      primary: '#1f6f5c', secondary: '#c8763a', background: '#fbfaf7', text: '#22201d',
      font: 'Inter', radius: 12, buttonStyle: 'rounded', shadow: 'soft', spacing: 'comfortable',
    },
    shell: {},
    pages: [{
      id: 'page-series',
      title: 'Series repetibles',
      slug: '/',
      home: true,
      order: 0,
      navigation: { visible: true, label: 'Series', order: 0 },
      sections,
    }],
    assets: [],
    settings: { locale: 'es', navigationFromPages: true },
  };
}

@Component({
  selector: 'app-series-demo',
  imports: [SiteDocumentRenderer],
  template: `
    <header class="series-demo-bar">
      <h1>Series repetibles</h1>
      <p>Siete composiciones con contenido real. Las que llevan grupos se pueden filtrar.</p>
      <div class="series-demo-controls">
        <label>Ancho<select [value]="device()" (change)="device.set($any($event.target).value)">
          <option value="mobile">Móvil</option><option value="tablet">Tablet</option><option value="desktop">Escritorio</option>
        </select></label>
        <label>Modo<select [value]="mode()" (change)="mode.set($any($event.target).value)">
          <option value="preview">Vista previa</option><option value="editor">Editor</option>
        </select></label>
      </div>
    </header>
    <app-site-document-renderer [document]="document" [mode]="mode()" [device]="device()" />
  `,
  styles: `
    .series-demo-bar { padding: 1.5rem clamp(1rem, 4vw, 3rem); border-block-end: 1px solid #0000001a; }
    .series-demo-bar h1 { margin: 0 0 .25rem; font-size: 1.25rem; }
    .series-demo-bar p { margin: 0 0 1rem; opacity: .7; font-size: .9375rem; }
    .series-demo-controls { display: flex; flex-wrap: wrap; gap: 1rem; }
    .series-demo-controls label { display: inline-flex; align-items: center; gap: .5rem; font-size: .875rem; }
    .series-demo-controls select { min-block-size: 2.75rem; padding-inline: .75rem; }
  `,
})
export class SeriesDemo {
  protected readonly document = seriesDocument();
  protected readonly mode = signal<RenderMode>('preview');
  protected readonly device = signal<PreviewDevice>('desktop');
}
