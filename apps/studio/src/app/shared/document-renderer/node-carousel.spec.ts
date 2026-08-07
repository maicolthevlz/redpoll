import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NodeCarousel } from './node-carousel';

@Component({
  imports: [NodeCarousel],
  template: `
    <app-node-carousel label="Servicios" [slidesPerView]="3">
      @for (item of items; track item) { <article>{{ item }}</article> }
    </app-node-carousel>
  `,
})
class Host {
  items = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis'];
}

/**
 * El carrusel se apoya en el desplazamiento nativo, así que jsdom no puede
 * medirlo: `clientWidth` y `scrollWidth` son cero. Se falsean esas tres medidas
 * —las únicas del DOM de las que depende— para poder comprobar la lógica de
 * páginas, índice y estado sin navegador.
 */
function fakeMetrics(track: HTMLElement, clientWidth: number, scrollWidth: number): void {
  Object.defineProperty(track, 'clientWidth', { value: clientWidth, configurable: true });
  Object.defineProperty(track, 'scrollWidth', { value: scrollWidth, configurable: true });
  track.scrollTo = ((options: ScrollToOptions) => {
    Object.defineProperty(track, 'scrollLeft', { value: options.left ?? 0, configurable: true, writable: true });
  }) as HTMLElement['scrollTo'];
}

describe('Carrusel de una colección', () => {
  it('dibuja una pista desplazable con anclaje y anuncia su etiqueta', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const track = element.querySelector('.carousel-track')!;
    expect(track).toBeTruthy();
    expect(track.getAttribute('aria-label')).toBe('Servicios');
    expect(element.querySelectorAll('.carousel-track > article').length).toBe(6);
    expect(element.querySelector('.carousel')?.getAttribute('data-slides')).toBe('3');
  });

  it('deduce páginas e índice del desplazamiento, no de un estado paralelo', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.carousel-track')!;

    // Seis piezas de tres en tres: dos páginas.
    fakeMetrics(track, 900, 1800);
    track.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(element.querySelectorAll('.carousel-dots button').length).toBe(2);
    expect(element.querySelector('.carousel-status')?.textContent?.trim()).toBe('1 de 2');
    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.prev')!.disabled).toBe(true);
    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.next')!.disabled).toBe(false);
  });

  it('las flechas y los puntos mueven la pista, y el final desactiva el avance', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.carousel-track')!;
    fakeMetrics(track, 900, 1800);
    track.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('.carousel-arrow.next')!.click();
    fixture.detectChanges();

    expect(track.scrollLeft).toBe(900);
    expect(element.querySelector('.carousel-status')?.textContent?.trim()).toBe('2 de 2');
    expect(element.querySelector<HTMLButtonElement>('.carousel-arrow.next')!.disabled).toBe(true);

    element.querySelectorAll<HTMLButtonElement>('.carousel-dots button')[0]!.click();
    fixture.detectChanges();
    expect(track.scrollLeft).toBe(0);
  });

  it('el teclado navega el carrusel sin depender del ratón', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.carousel-track')!;
    fakeMetrics(track, 900, 1800);
    track.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    track.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(track.scrollLeft).toBe(900);
    track.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(track.scrollLeft).toBe(0);
  });

  it('los puntos son botones reales: sin teclado un carrusel deja gente fuera', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.carousel-track')!;
    fakeMetrics(track, 900, 1800);
    track.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    const dots = element.querySelectorAll<HTMLButtonElement>('.carousel-dots button');
    expect(dots.length).toBeGreaterThan(0);
    expect([...dots].every((dot) => dot.tagName === 'BUTTON')).toBe(true);
    expect(dots[0]!.getAttribute('aria-selected')).toBe('true');
    expect(dots[0]!.getAttribute('aria-label')).toBe('Ir a la posición 1');
    // El estado se anuncia con `aria-live` para quien no ve los puntos.
    expect(element.querySelector('.carousel-status')?.getAttribute('aria-live')).toBe('polite');
  });

  it('con una sola página no se enseñan controles que no llevan a ninguna parte', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.items = ['Uno', 'Dos'];
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.carousel-track')!;
    fakeMetrics(track, 900, 900);
    track.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(element.querySelector('.carousel-arrow')).toBeNull();
    expect(element.querySelector('.carousel-dots')).toBeNull();
  });
});
