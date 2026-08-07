import { TestBed } from '@angular/core/testing';
import type { ImageCarouselNode } from '@redpoll/site-model';

import { NodeImageCarousel } from './node-image-carousel';

const image = (id: string, extra: Record<string, unknown> = {}) => ({
  id, assetId: `asset-${id}`, alt: `Descripción de ${id}`, ...extra,
});

function carousel(extra: Partial<ImageCarouselNode> = {}): ImageCarouselNode {
  return {
    id: 'car1', type: 'imageCarousel', name: 'Galería del taller',
    images: [image('i1'), image('i2'), image('i3')],
    behaviour: { arrows: true, indicators: true },
    children: [],
    ...extra,
  } as ImageCarouselNode;
}

function render(node: ImageCarouselNode, editing = false) {
  const fixture = TestBed.createComponent(NodeImageCarousel);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('editing', editing);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const track = element.querySelector<HTMLElement>('.carousel-track')!;
  // jsdom no desplaza: se falsean las tres medidas de las que depende.
  Object.defineProperty(track, 'clientWidth', { value: 600, configurable: true });
  Object.defineProperty(track, 'scrollWidth', { value: 1800, configurable: true });
  track.scrollTo = ((options: ScrollToOptions) => {
    Object.defineProperty(track, 'scrollLeft', { value: options.left ?? 0, configurable: true, writable: true });
  }) as HTMLElement['scrollTo'];
  track.dispatchEvent(new Event('scroll'));
  fixture.detectChanges();
  return { fixture, element, track };
}

describe('Carrusel de imágenes', () => {
  it('dibuja una imagen real por diapositiva, con su descripción', () => {
    const { element } = render(carousel());

    expect(element.querySelectorAll('.carousel-slide').length).toBe(3);
    expect(element.querySelectorAll('app-media-image').length).toBe(3);
    expect(element.querySelector('.carousel-track')!.getAttribute('aria-label')).toBe('Galería del taller');
  });

  it('el pie de foto va en figcaption dentro de su figure', () => {
    const { element } = render(carousel({
      images: [image('i1', { caption: 'Brasa de encina' }), image('i2')],
    } as Partial<ImageCarouselNode>));

    const figure = element.querySelector('.carousel-slide')!;
    expect(figure.tagName).toBe('FIGURE');
    expect(figure.querySelector('figcaption')!.textContent).toContain('Brasa de encina');
    // La segunda no tiene pie: no se inventa uno vacío.
    expect(element.querySelectorAll('figcaption').length).toBe(1);
  });

  it('una imagen oculta se conserva y no se dibuja', () => {
    const { element } = render(carousel({
      images: [image('i1'), image('i2', { hidden: true }), image('i3')],
    } as Partial<ImageCarouselNode>));

    expect(element.querySelectorAll('.carousel-slide').length).toBe(2);
  });

  it('las flechas y los indicadores se pueden apagar desde el documento', () => {
    const conControles = render(carousel());
    expect(conControles.element.querySelector('.carousel-arrow')).toBeTruthy();
    expect(conControles.element.querySelector('.carousel-dots')).toBeTruthy();

    const sinControles = render(carousel({ behaviour: { arrows: false, indicators: false } }));
    expect(sinControles.element.querySelector('.carousel-arrow')).toBeNull();
    expect(sinControles.element.querySelector('.carousel-dots')).toBeNull();
  });

  it('sin loop las flechas se detienen en los bordes', () => {
    const { fixture, element } = render(carousel());

    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.prev')!.disabled).toBe(true);
    element.querySelector<HTMLButtonElement>('.carousel-arrow.next')!.click();
    fixture.detectChanges();
    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.prev')!.disabled).toBe(false);
  });

  it('con loop nunca se llega a un extremo sin salida', () => {
    const { element } = render(carousel({ behaviour: { arrows: true, indicators: true, loop: true } }));

    // Desde la primera imagen, «anterior» sigue disponible: da la vuelta.
    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.prev')!.disabled).toBe(false);
  });

  it('anuncia la posición y ofrece los indicadores como botones', () => {
    const { element } = render(carousel());

    expect(element.querySelector('.carousel-status')!.textContent).toContain('Imagen 1 de 3');
    expect(element.querySelector('.carousel-status')!.getAttribute('aria-live')).toBe('polite');
    const dots = element.querySelectorAll<HTMLButtonElement>('.carousel-dots button');
    expect([...dots].every((dot) => dot.tagName === 'BUTTON')).toBe(true);
    expect(dots[0]!.getAttribute('aria-label')).toBe('Ir a la imagen 1');
  });

  it('un enlace envuelve la imagen y en edición no navega', () => {
    const conEnlace = carousel({
      images: [image('i1', { link: { kind: 'external', href: 'https://ejemplo.com' } })],
    } as Partial<ImageCarouselNode>);

    const preview = render(conEnlace);
    const anchor = preview.element.querySelector<HTMLAnchorElement>('.carousel-slide a')!;
    expect(anchor.getAttribute('href')).toBe('https://ejemplo.com');

    const editor = render(conEnlace, true);
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    editor.element.querySelector('.carousel-slide a')!.dispatchEvent(event);
    // En edición el clic es para seleccionar, no para irse del sitio.
    expect(event.defaultPrevented).toBe(true);
  });

  it('el botón de ampliar sólo aparece si el lightbox está activado y no se edita', () => {
    const sinLightbox = render(carousel());
    expect(sinLightbox.element.querySelector('.carousel-zoom')).toBeNull();

    const conLightbox = render(carousel({ lightbox: true }));
    expect(conLightbox.element.querySelectorAll('.carousel-zoom').length).toBe(3);

    // En edición no se abre por accidente al tocar la imagen.
    const editando = render(carousel({ lightbox: true }), true);
    expect(editando.element.querySelector('.carousel-zoom')).toBeNull();
  });

  it('ampliar pide la imagen concreta, y el lightbox lo resuelve fuera', () => {
    const { fixture, element } = render(carousel({ lightbox: true }));
    const pedidas: string[] = [];
    fixture.componentInstance.expand.subscribe((id) => pedidas.push(id));

    element.querySelectorAll<HTMLButtonElement>('.carousel-zoom')[1]!.click();

    expect(pedidas).toEqual(['i2']);
  });
});
