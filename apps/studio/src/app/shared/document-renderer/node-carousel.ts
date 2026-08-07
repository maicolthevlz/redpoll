import { Component, DestroyRef, ElementRef, computed, inject, input, signal } from '@angular/core';

import { SlideBehaviourDirective } from './slide-behaviour';

/**
 * Carrusel de una colección.
 *
 * **Se apoya en el desplazamiento nativo con `scroll-snap`, no en una librería.**
 * Eso da gratis el deslizamiento táctil, el momento del sistema, la rueda del
 * ratón y el desplazamiento por teclado, y se comporta como el usuario espera en
 * cada plataforma. Un carrusel escrito a mano con `transform` tiene que
 * reimplementar las cuatro cosas y acaba peor en todas.
 *
 * Lo que sí se añade encima: flechas, puntos, estado accesible y el índice
 * visible, que el desplazamiento nativo no da.
 */
@Component({
  selector: 'app-node-carousel',
  template: `
    <div class="carousel" [attr.data-slides]="slidesPerView()">
      <div class="carousel-track" #track role="group" tabindex="0" aria-roledescription="carousel"
        [attr.aria-label]="label()" (scroll)="syncFromScroll()" (keydown)="onKeydown($event)">
        <ng-content />
      </div>

      @if (pages() > 1) {
        <button class="carousel-arrow prev" type="button" [disabled]="!canGoBack()"
          aria-label="Anterior" (click)="go(-1)">‹</button>
        <button class="carousel-arrow next" type="button" [disabled]="!canGoForward()"
          aria-label="Siguiente" (click)="go(1)">›</button>

        <!-- Los puntos son botones de verdad: un carrusel que sólo responde al
             dedo deja fuera a quien navega con teclado. -->
        <div class="carousel-dots" role="tablist" [attr.aria-label]="label()">
          @for (dot of dots(); track dot) {
            <button type="button" role="tab" [class.active]="dot === index()"
              [attr.aria-selected]="dot === index()" [attr.aria-label]="'Ir a la posición ' + (dot + 1)"
              (click)="goTo(dot)"></button>
          }
        </div>
        <output class="carousel-status" aria-live="polite">{{ index() + 1 }} de {{ pages() }}</output>
      }
    </div>
  `,
  hostDirectives: [{
    directive: SlideBehaviourDirective,
    inputs: ['interval', 'autoplay', 'loop', 'editing'],
  }],
  styleUrl: './node-carousel.scss',
})
export class NodeCarousel {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly label = input('Carrusel');
  /** Comportamiento compartido: arrastre, reproducción y sus pausas. */
  protected readonly behaviour = inject(SlideBehaviourDirective, { self: true });
  readonly slidesPerView = input(3);

  protected readonly index = signal(0);
  protected readonly pages = signal(1);
  protected readonly dots = computed(() => Array.from({ length: this.pages() }, (_, position) => position));
  protected readonly canGoBack = computed(() => this.loop() || this.index() > 0);
  protected readonly canGoForward = computed(() => this.behaviour.loop() || this.index() < this.pages() - 1);
  protected readonly loop = computed(() => this.behaviour.loop() === true);

  constructor() {
    // El arrastre y la reproducción piden avanzar; mover la pista es cosa nuestra.
    const subscription = this.behaviour.advance.subscribe((direction) => this.go(direction));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  private track(): HTMLElement | null {
    return this.host.nativeElement.querySelector('.carousel-track');
  }

  /**
   * El desplazamiento manda: el índice se deduce de dónde está la pista, no al
   * revés. Así el dedo, la rueda y las flechas comparten una sola verdad y no
   * hay dos estados que sincronizar.
   */
  protected syncFromScroll(): void {
    const track = this.track();
    if (!track) return;
    const step = Math.max(track.clientWidth, 1);
    this.pages.set(Math.max(1, Math.round(track.scrollWidth / step)));
    this.index.set(Math.min(this.pages() - 1, Math.round(track.scrollLeft / step)));
  }

  protected go(direction: -1 | 1): void {
    const total = this.pages();
    const next = this.index() + direction;
    const target = this.loop()
      ? (next % total + total) % total
      : Math.min(Math.max(next, 0), total - 1);
    this.goTo(target);
  }

  protected goTo(position: number): void {
    const track = this.track();
    if (!track) return;
    const target = Math.min(Math.max(position, 0), this.pages() - 1);
    // `smooth` respeta `prefers-reduced-motion` en el navegador; no hace falta
    // comprobarlo aquí y el sistema ya sabe qué prefiere el usuario.
    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
    this.index.set(target);
  }

  protected onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        this.go(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        this.go(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.goTo(0);
        break;
      case 'End':
        event.preventDefault();
        this.goTo(this.pages() - 1);
        break;
      default:
        break;
    }
  }
}
