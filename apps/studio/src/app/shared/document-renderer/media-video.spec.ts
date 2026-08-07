import { TestBed } from '@angular/core/testing';
import type { SiteDocumentV3, SiteNode } from '@redpoll/site-model';

import { MediaStoreService } from '../../core/media-store.service';
import { demoDocument } from './demo-document';
import { SiteDocumentRenderer } from './site-document-renderer';

class FakeMediaStore {
  readonly released: string[] = [];
  constructor(private readonly known: Record<string, { url: string; alt: string }>) {}
  async get(id: string) {
    const found = this.known[id];
    return found ? { id, url: found.url, thumbUrl: found.url, width: 640, height: 360, alt: found.alt, source: 'upload', createdAt: '', srcSet: '' } : undefined;
  }
  release(...ids: string[]) { this.released.push(...ids); }
}

function documentWithVideo(node: Partial<SiteNode> & { type: 'video' }): SiteDocumentV3 {
  const document = demoDocument();
  const container = document.pages[0]!.sections[0]!.children[0] as { children: SiteNode[] };
  container.children = [{ id: 'v-1', name: 'Video', ...node } as SiteNode];
  return document;
}

async function render(document: SiteDocumentV3, mode: 'editor' | 'preview', store: FakeMediaStore): Promise<HTMLElement> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [{ provide: MediaStoreService, useValue: store }] });
  const fixture = TestBed.createComponent(SiteDocumentRenderer);
  fixture.componentRef.setInput('document', document);
  fixture.componentRef.setInput('mode', mode);
  fixture.detectChanges();
  // El asset se resuelve con una promesa; `whenStable` no la espera por sí solo.
  for (let attempt = 0; attempt < 12; attempt += 1) {
    await fixture.whenStable();
    await new Promise((done) => setTimeout(done, 10));
    fixture.detectChanges();
  }
  return fixture.nativeElement as HTMLElement;
}

describe('Video resuelto desde el sistema de assets', () => {
  const store = () => new FakeMediaStore({
    'asset-video': { url: 'blob:video', alt: 'Cocina al fuego' },
    'asset-poster': { url: 'blob:poster', alt: 'Portada' },
  });

  it('resuelve un asset válido y emite el <video> con su fuente', async () => {
    const element = await render(documentWithVideo({ type: 'video', assetId: 'asset-video' } as never), 'preview', store());
    const video = element.querySelector('video')!;
    expect(video).toBeTruthy();
    expect(video.getAttribute('src')).toBe('blob:video');
    expect(video.hasAttribute('controls')).toBe(true);
  });

  it('usa el poster cuando el nodo lo declara', async () => {
    const element = await render(
      documentWithVideo({ type: 'video', assetId: 'asset-video', posterAssetId: 'asset-poster' } as never), 'preview', store(),
    );
    expect(element.querySelector('video')?.getAttribute('poster')).toBe('blob:poster');
  });

  it('sin asset no emite un <video> con fuente vacía', async () => {
    const element = await render(documentWithVideo({ type: 'video', assetId: null } as never), 'preview', store());
    expect(element.querySelector('video')).toBeNull();
  });

  it('en editor avisa de que falta el archivo; en preview no deja hueco', async () => {
    const editor = await render(documentWithVideo({ type: 'video', assetId: null } as never), 'editor', store());
    expect(editor.querySelector('.video-fallback')?.textContent).toContain('todavía no tiene un archivo');

    const preview = await render(documentWithVideo({ type: 'video', assetId: null } as never), 'preview', store());
    expect(preview.querySelector('.video-fallback')).toBeNull();
  });

  it('un asset que ya no existe se comunica en editor y se omite en preview', async () => {
    const editor = await render(documentWithVideo({ type: 'video', assetId: 'no-existe' } as never), 'editor', store());
    expect(editor.querySelector('.video-fallback')?.textContent).toContain('ya no está disponible');
    expect(editor.querySelector('video')).toBeNull();

    const preview = await render(documentWithVideo({ type: 'video', assetId: 'no-existe' } as never), 'preview', store());
    expect(preview.querySelector('video')).toBeNull();
    expect(preview.querySelector('.video-fallback')).toBeNull();
  });
});
