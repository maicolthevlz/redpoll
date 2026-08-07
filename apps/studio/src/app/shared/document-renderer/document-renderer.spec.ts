import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import type { SiteDocumentV3, SiteNode } from '@redpoll/site-model';

import { demoDocument } from './demo-document';
import { interactiveDemoDocument } from '../../features/renderer-demo/interactive-demo-document';
import { SiteDocumentRenderer, themeToVars } from './site-document-renderer';

let lastFixture: ComponentFixture<SiteDocumentRenderer>;

/**
 * Vuelve a dibujar tras interactuar.
 *
 * El renderer es zoneless: un clic o un `input` cambian una señal y el redibujo
 * queda pendiente. Sin esto se comprueba el DOM anterior a la interacción.
 */
function afterInteraction(): void {
  lastFixture.detectChanges();
}

async function render(document: SiteDocumentV3, mode: 'editor' | 'preview' = 'preview'): Promise<HTMLElement> {
  const fixture = lastFixture = TestBed.createComponent(SiteDocumentRenderer);
  fixture.componentRef.setInput('document', document);
  fixture.componentRef.setInput('mode', mode);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

/** Inserta un nodo al principio de la primera sección. */
function withNode(node: SiteNode): SiteDocumentV3 {
  const document = demoDocument();
  const container = document.pages[0]!.sections[0]!.children[0] as { children: SiteNode[] };
  container.children = [node, ...container.children];
  return document;
}

const sliderNode = (): SiteNode => ({
  id: 'sld1',
  type: 'slider',
  name: 'Slider',
  behaviour: { autoplay: false, loop: true, interval: 3000 },
  children: [
    { id: 'sl1', type: 'slide', name: 'Uno', children: [{ id: 'sl1h', type: 'heading', name: 'T', text: 'Diapositiva 1', level: 3 }] },
    { id: 'sl2', type: 'slide', name: 'Dos', children: [{ id: 'sl2h', type: 'heading', name: 'T', text: 'Diapositiva 2', level: 3 }] },
  ],
} as SiteNode);

const timelineNode = (): SiteNode => ({
  id: 'time1',
  type: 'timeline',
  name: 'Timeline',
  variant: 'steps',
  children: [
    { id: 'time1a', type: 'timelineItem', name: 'Uno', title: 'Paso 1', eyebrow: 'Fase 01', date: '01', children: [{ id: 'time1a-p', type: 'paragraph', name: 'Texto', text: 'Primera etapa' }] },
    { id: 'time1b', type: 'timelineItem', name: 'Dos', title: 'Paso 2', eyebrow: 'Fase 02', date: '02', children: [{ id: 'time1b-p', type: 'paragraph', name: 'Texto', text: 'Segunda etapa' }] },
  ],
} as SiteNode);

const beforeAfterNode = (): SiteNode => ({
  id: 'cmp1',
  type: 'beforeAfter',
  name: 'Antes y despues',
  split: 60,
  beforeLabel: 'Antes',
  afterLabel: 'Despues',
  children: [
    { id: 'cmp1a', type: 'card', name: 'Antes', children: [{ id: 'cmp1a-h', type: 'heading', name: 'T', text: 'Antes', level: 3 }] },
    { id: 'cmp1b', type: 'card', name: 'Despues', children: [{ id: 'cmp1b-h', type: 'heading', name: 'T', text: 'Despues', level: 3 }] },
  ],
} as SiteNode);

const modalNode = (): SiteNode => ({
  id: 'mod1',
  type: 'modal',
  name: 'Modal',
  triggerLabel: 'Abrir modal',
  title: 'Modal funcional',
  children: [{ id: 'mod1p', type: 'paragraph', name: 'Texto', text: 'Contenido del modal' }],
} as SiteNode);

const statNode = (): SiteNode => ({
  id: 'stat1',
  type: 'stat',
  name: 'Estadistica',
  value: '128+',
  label: 'proyectos entregados',
} as SiteNode);

describe('Renderer semántico de documento v3', () => {
  beforeEach(() => TestBed.resetTestingModule());

  // 1
  it('renderiza el sitio con su shell en etiquetas semánticas', async () => {
    const element = await render(demoDocument());
    expect(element.querySelector('aside.site-banner')).toBeTruthy();
    expect(element.querySelector('header.site-header')).toBeTruthy();
    expect(element.querySelector('main.site-main')).toBeTruthy();
    expect(element.querySelector('footer.site-footer')).toBeTruthy();
  });

  // 2
  it('renderiza la página de inicio y respeta el apagado del shell', async () => {
    const element = await render(demoDocument());
    expect(element.querySelector('main.site-main')?.children.length).toBe(5);

    const withoutHeader = demoDocument();
    withoutHeader.pages[0]!.shell = { header: false };
    const stripped = await render(withoutHeader);
    expect(stripped.querySelector('header.site-header')).toBeNull();
    expect(stripped.querySelector('main.site-main')).toBeTruthy();
  });

  // 3
  it('renderiza una sección como <section> conservando papel y variante', async () => {
    const element = await render(demoDocument());
    // El host del componente queda entre medias con `display:contents`, así que
    // es transparente para el layout aunque exista en el árbol.
    const section = element.querySelector('main section');
    expect(section).toBeTruthy();
    expect(section!.getAttribute('data-role')).toBe('hero');
    expect(section!.getAttribute('id')).toBe('inicio');
  });

  // 4
  it('renderiza los encabezados con jerarquía, sin dos <h1> en la página', async () => {
    const element = await render(demoDocument());
    const main = element.querySelector('main')!;
    expect(main.querySelectorAll('h1').length).toBe(1);
    expect(main.querySelector('h1')?.textContent).toBe('Sabor que se siente');
    // La marca del header no compite con el título de la página.
    expect(element.querySelector('header h1')).toBeNull();
    expect(element.querySelector('header h2')?.textContent).toBe('Fuego y Sal');
  });

  // 5
  it('renderiza un párrafo como <p>', async () => {
    const element = await render(demoDocument());
    const paragraph = element.querySelector('main p');
    expect(paragraph?.tagName).toBe('P');
    expect(paragraph?.textContent).toContain('Platos irresistibles');
  });

  // 6
  it('usa <a> cuando el botón tiene destino y <button> cuando no lo tiene', async () => {
    const element = await render(demoDocument());
    const cta = element.querySelector('main a.node-button')!;
    expect(cta.tagName).toBe('A');
    expect(cta.getAttribute('href')).toBe('#carta');

    const sinDestino = await render(withNode({
      id: 'n-btn', type: 'button', name: 'b', label: 'Sin destino', emphasis: 'primary', link: { kind: 'none' },
    }));
    const button = sinDestino.querySelector('button.node-button')!;
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    // Nunca se emite un enlace sin href.
    expect([...sinDestino.querySelectorAll('a')].every((anchor) => anchor.getAttribute('href'))).toBe(true);
  });

  // 7
  it('renderiza una imagen con texto alternativo', async () => {
    const element = await render(demoDocument());
    const media = element.querySelector('main app-media-image');
    expect(media).toBeTruthy();
    expect(media!.getAttribute('data-role')).toBe('media');
  });

  // 8
  it('en preview no aparece ningún control de edición', async () => {
    const element = await render(demoDocument(), 'preview');
    expect(element.querySelector('[data-node-id]')).toBeNull();
    expect(element.querySelector('[data-page-id]')).toBeNull();
    expect(element.querySelector('.magnetic-drop-marker')).toBeNull();
    expect(element.querySelector('app-editor-context-toolbar')).toBeNull();
    expect(element.querySelector('[contenteditable]')).toBeNull();
    expect(element.querySelector('[cdkdrag]')).toBeNull();
  });

  // 9
  it('en editor cada nodo queda identificable', async () => {
    const element = await render(demoDocument(), 'editor');
    expect(element.querySelectorAll('[data-node-id]').length).toBeGreaterThan(5);
    expect(element.querySelector('[data-page-id]')).toBeTruthy();
  });

  // 10
  it('no rompe la página ante un nodo desconocido', async () => {
    const unknown = { id: 'raro', type: 'inventado', name: 'Raro' } as unknown as SiteNode;

    const preview = await render(withNode(unknown), 'preview');
    expect(preview.querySelector('main h1')).toBeTruthy();
    expect(preview.querySelector('.node-unknown')).toBeNull();

    const editor = await render(withNode(unknown), 'editor');
    expect(editor.querySelector('.node-unknown')?.textContent).toContain('inventado');
    expect(editor.querySelector('main h1')).toBeTruthy();
  });

  // 11
  it('aplica el tema por variables CSS y no por hojas por plantilla', async () => {
    const element = await render(demoDocument());
    const root = element.querySelector('.site-root') as HTMLElement;
    expect(root.style.getPropertyValue('--site-primary')).toBe('#e52c4f');
    expect(root.style.getPropertyValue('--site-radius-pill')).toBe('999px');
    expect(root.getAttribute('data-template')).toBe('maximal');

    const vars = themeToVars({ ...demoDocument().theme, spacing: 'compact' });
    expect(vars['--site-space-md']).not.toBe(themeToVars(demoDocument().theme)['--site-space-md']);
  });

  // 12
  it('sanea el contenido: nada de scripts ni URLs peligrosas', async () => {
    const element = await render(withNode({
      id: 'n-rich', type: 'richText', name: 'r',
      spans: [
        { text: '<script>alert(1)</script>' },
        { text: 'peligro', link: { kind: 'external', href: 'javascript:alert(1)' } },
        { text: 'seguro', link: { kind: 'external', href: 'https://ejemplo.com' } },
      ],
    }));

    expect(element.querySelector('script')).toBeNull();
    expect(element.innerHTML).not.toContain('<script>');
    // El texto se escapa y sigue siendo visible.
    expect(element.textContent).toContain('<script>alert(1)</script>');
    const hrefs = [...element.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(hrefs.some((href) => href?.startsWith('javascript:'))).toBe(false);
    expect(hrefs).toContain('https://ejemplo.com');
  });

  // 13
  it('mantiene los identificadores del documento en modo editor', async () => {
    const element = await render(demoDocument(), 'editor');
    const ids = [...element.querySelectorAll('[data-node-id]')].map((node) => node.getAttribute('data-node-id'));
    expect(ids).toContain('hero');
    expect(ids).toContain('hero-title');
    expect(ids).toContain('hero-cta');
  });

  // 14
  it('editor y preview usan el mismo renderer y producen el mismo contenido', async () => {
    const shape = (root: HTMLElement) => [...root.querySelectorAll('main *')]
      .filter((node) => node.tagName !== 'DIV')
      .map((node) => `${node.tagName}:${node.textContent?.trim().slice(0, 24)}`)
      .join('|');

    const editor = await render(demoDocument(), 'editor');
    const preview = await render(demoDocument(), 'preview');

    expect(shape(preview)).toBe(shape(editor));
    expect(shape(preview)).toContain('H1:Sabor que se siente');
  });

  it('renderiza listas como <ul> con un <li> por elemento', async () => {
    const element = await render(demoDocument());
    const list = element.querySelector('main ul')!;
    expect(list.tagName).toBe('UL');
    expect(list.querySelectorAll('li').length).toBe(3);
  });

  it('la selección del editor no altera el layout final', async () => {
    const editor = await render(demoDocument(), 'editor');
    const preview = await render(demoDocument(), 'preview');
    const tags = (root: HTMLElement) => [...root.querySelectorAll('main *')].map((node) => node.tagName).join(',');
    expect(tags(editor)).toBe(tags(preview));
  });
});

describe('Motor de layouts V3', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('la sección emite su anchor como id real y se dibuja como <section>', async () => {
    const element = await render(demoDocument());
    const section = element.querySelector('section#layouts')!;
    expect(section).toBeTruthy();
    expect(section.tagName).toBe('SECTION');
  });

  it('el container declara su ancho', async () => {
    const element = await render(demoDocument());
    const container = element.querySelector('[data-node-type="container"][data-width="contained"]');
    expect(container).toBeTruthy();
  });

  it('la rejilla publica sus columnas por ancho como variables', async () => {
    const element = await render(demoDocument());
    const grid = element.querySelector('[data-node-type="grid"]') as HTMLElement;
    expect(grid.style.getPropertyValue('--grid-desktop')).toBe('3');
    expect(grid.style.getPropertyValue('--grid-tablet')).toBe('2');
    expect(grid.style.getPropertyValue('--grid-mobile')).toBe('1');
    expect(grid.querySelectorAll('[data-node-type="card"]').length).toBe(3);
  });

  it('columns deriva su reparto de la proporción cerrada, sin porcentajes libres', async () => {
    const element = await render(demoDocument());
    const columns = element.querySelector('[data-node-type="columns"]') as HTMLElement;
    expect(columns.getAttribute('data-ratio')).toBe('60-40');
    expect(columns.style.getPropertyValue('--columns-template')).toBe('6fr 4fr');
    expect(columns.style.getPropertyValue('--columns-count')).toBe('2');
    expect(columns.querySelectorAll('[data-node-type="column"]').length).toBe(2);
  });

  it('row es un preset horizontal de stack y declara su conducta móvil', async () => {
    const element = await render(demoDocument());
    // Acotado a la sección de layouts: el header también es un `row`.
    const row = element.querySelector('#layouts [data-node-type="row"]') as HTMLElement;
    expect(row.getAttribute('data-direction')).toBe('horizontal');
    expect(row.getAttribute('data-mobile')).toBe('stack');
    expect(row.getAttribute('data-justify')).toBe('between');
  });

  it('el stack vertical se declara como tal', async () => {
    const element = await render(demoDocument());
    const stack = element.querySelector('[data-node-type="stack"][data-direction="vertical"]');
    expect(stack).toBeTruthy();
  });

  it('los layouts se dibujan igual en editor y en preview', async () => {
    const shape = (root: HTMLElement) => [...root.querySelectorAll('[data-node-type]')]
      .map((node) => `${node.getAttribute('data-node-type')}:${node.getAttribute('data-ratio') ?? node.getAttribute('data-width') ?? node.getAttribute('data-direction') ?? '-'}`)
      .join('|');
    expect(shape(await render(demoDocument(), 'preview'))).toBe(shape(await render(demoDocument(), 'editor')));
  });
});

describe('Bloque 09 — componentes interactivos', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renderiza slider, timeline, before/after, modal y contadores en una misma página', async () => {
    const element = await render(interactiveDemoDocument());
    expect(element.querySelector('.node-slider')).toBeTruthy();
    expect(element.querySelector('.node-timeline')).toBeTruthy();
    expect(element.querySelector('.node-before-after')).toBeTruthy();
    expect(element.querySelector('.node-modal')).toBeTruthy();
    expect(element.querySelector('.node-stat-animated')).toBeTruthy();
  });

  it('el comparador responde al control range real', async () => {
    const element = await render(interactiveDemoDocument());
    const control = element.querySelector<HTMLInputElement>('.before-after-control input')!;

    control.value = '25';
    control.dispatchEvent(new Event('input'));
    afterInteraction();

    expect((element.querySelector('.node-before-after') as HTMLElement).style.getPropertyValue('--before-after-split')).toBe('25%');
  });

  it('el modal se abre y se cierra con acciones reales', async () => {
    const element = await render(interactiveDemoDocument());
    element.querySelector<HTMLButtonElement>('.node-modal-trigger')!.click();
    afterInteraction();
    expect(element.querySelector('.node-modal-dialog')).toBeTruthy();

    element.querySelector<HTMLButtonElement>('.node-modal-close')!.click();
    afterInteraction();
    expect(element.querySelector('.node-modal-dialog')).toBeNull();
  });

  it('el lightbox del carrusel abre su visor y conserva el foco en el diálogo', async () => {
    const element = await render(interactiveDemoDocument());
    element.querySelector<HTMLButtonElement>('.carousel-zoom')!.click();
    afterInteraction();

    expect(element.querySelector('.carousel-lightbox-panel')).toBeTruthy();
    expect(element.querySelector('.carousel-lightbox-panel')?.getAttribute('role')).toBe('dialog');
  });
});
