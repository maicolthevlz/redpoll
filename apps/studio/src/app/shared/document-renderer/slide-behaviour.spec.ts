import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SlideBehaviourDirective } from './slide-behaviour';

@Component({
  imports: [SlideBehaviourDirective],
  template: `
    <div appSlideBehaviour [interval]="interval()" [autoplay]="autoplay()" [editing]="editing()"
      (advance)="movimientos.push($event)"></div>
  `,
})
class Host {
  readonly interval = signal(0);
  readonly autoplay = signal(false);
  readonly editing = signal(false);
  movimientos: number[] = [];
}

/** Un puntero de ratón, que es lo que el arrastre atiende. */
function pointer(type: string, x: number, y: number, pointerType = 'mouse'): PointerEvent {
  return new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, pointerType, bubbles: true });
}

function montar() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[appSlideBehaviour]')!;
  return { fixture, element, host: fixture.componentInstance };
}

describe('Comportamiento compartido de lo que desliza', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('arrastrar hacia la izquierda avanza y hacia la derecha retrocede', () => {
    const { element, host } = montar();

    element.dispatchEvent(pointer('pointerdown', 300, 100));
    element.dispatchEvent(pointer('pointerup', 200, 100));
    expect(host.movimientos).toEqual([1]);

    element.dispatchEvent(pointer('pointerdown', 200, 100));
    element.dispatchEvent(pointer('pointerup', 300, 100));
    expect(host.movimientos).toEqual([1, -1]);
  });

  it('un movimiento pequeño es un clic, no un swipe', () => {
    const { element, host } = montar();

    element.dispatchEvent(pointer('pointerdown', 300, 100));
    element.dispatchEvent(pointer('pointerup', 300 - (SlideBehaviourDirective.threshold - 1), 100));

    expect(host.movimientos).toEqual([]);
  });

  it('un gesto más vertical que horizontal es scroll, y no cambia de diapositiva', () => {
    const { element, host } = montar();

    element.dispatchEvent(pointer('pointerdown', 300, 100));
    // Recorre lo suficiente en horizontal, pero mucho más en vertical.
    element.dispatchEvent(pointer('pointerup', 240, 400));

    expect(host.movimientos).toEqual([]);
  });

  it('un gesto cancelado no mueve nada', () => {
    const { element, host } = montar();

    element.dispatchEvent(pointer('pointerdown', 300, 100));
    element.dispatchEvent(pointer('pointercancel', 200, 100));
    element.dispatchEvent(pointer('pointerup', 200, 100));

    expect(host.movimientos).toEqual([]);
  });

  it('el dedo no pasa por aquí: lo lleva el desplazamiento nativo', () => {
    const { element, host } = montar();

    element.dispatchEvent(pointer('pointerdown', 300, 100, 'touch'));
    element.dispatchEvent(pointer('pointerup', 100, 100, 'touch'));

    // Sin esto habría dos implementaciones del mismo gesto compitiendo.
    expect(host.movimientos).toEqual([]);
  });

  it('la reproducción avanza con su intervalo y usa un único temporizador', () => {
    const { fixture, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(9000);

    expect(host.movimientos).toEqual([1, 1, 1]);
  });

  it('no se reproduce mientras se edita', () => {
    const { fixture, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    host.editing.set(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(9000);

    // Perseguir una diapositiva que se mueve sola impide editarla.
    expect(host.movimientos).toEqual([]);
  });

  it('se pausa al interactuar y se reanuda al soltar', () => {
    const { fixture, element, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    fixture.detectChanges();

    element.dispatchEvent(pointer('pointerdown', 300, 100));
    fixture.detectChanges();
    vi.advanceTimersByTime(9000);
    expect(host.movimientos.filter((step) => step === 1).length).toBe(0);

    element.dispatchEvent(pointer('pointerup', 300, 100));
    fixture.detectChanges();
    vi.advanceTimersByTime(3000);
    expect(host.movimientos).toContain(1);
  });

  it('se pausa cuando la pestaña deja de estar visible', () => {
    const { fixture, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    fixture.detectChanges();

    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    vi.advanceTimersByTime(9000);

    expect(host.movimientos).toEqual([]);
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  });

  it('con movimiento reducido no se reproduce sola', () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query, addEventListener() {}, removeEventListener() {},
      addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    const { fixture, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    fixture.detectChanges();
    vi.advanceTimersByTime(9000);

    // Quien pide menos movimiento no quiere que la página se mueva sola.
    expect(host.movimientos).toEqual([]);
    window.matchMedia = original;
  });

  it('al destruirse no queda ningún temporizador vivo', () => {
    const { fixture, host } = montar();
    host.interval.set(3000);
    host.autoplay.set(true);
    fixture.detectChanges();

    fixture.destroy();
    vi.advanceTimersByTime(30000);

    expect(host.movimientos).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });
});
