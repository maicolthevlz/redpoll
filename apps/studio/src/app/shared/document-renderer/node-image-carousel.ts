import { NgTemplateOutlet } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, DestroyRef, ElementRef, HostListener, computed, effect, inject, input, output, signal } from '@angular/core';
import { imageObjectFit } from '@redpoll/site-model';
import type { CarouselImage, ImageCarouselNode } from '@redpoll/site-model';

import { MediaImage } from '../media-image/media-image';
import { SlideBehaviourDirective } from './slide-behaviour';

/**
 * Carrusel de imágenes.
 *
 * Comparte con los demás el arrastre y la reproducción —viven en
 * `SlideBehaviourDirective`— y aporta lo suyo: fotografías con su encuadre, pie
 * y enlace. La pista es desplazamiento nativo con anclaje, igual que el carrusel
 * de tarjetas, de modo que el gesto táctil sea el del sistema.
 *
 * Una imagen oculta se conserva en el documento y no se dibuja: ocultar no es
 * borrar.
 */
@Component({
  selector: 'app-node-image-carousel',
  imports: [CdkTrapFocus, MediaImage, NgTemplateOutlet],
  hostDirectives: [{
    directive: SlideBehaviourDirective,
    inputs: ['interval', 'autoplay', 'loop', 'editing'],
  }],
  template: `
    <div class="carousel" [attr.data-slides]="perView()">
      <div class="carousel-track" role="group" tabindex="0" aria-roledescription="carousel"
        [attr.aria-label]="label()" (scroll)="syncFromScroll()" (keydown)="onKeydown($event)">
        @for (image of visibleImages(); track image.id; let index = $index) {
          <figure class="carousel-slide" [attr.data-slide]="index">
            <!-- Con enlace, el ancla envuelve la imagen y no el pie. En edición
                 no navega: un clic ahí es para seleccionar, no para irse. -->
            @if (hrefOf(image); as target) {
              <a [attr.href]="target" rel="noopener noreferrer" (click)="onLinkClick($event)">
                <ng-container *ngTemplateOutlet="picture; context: { $implicit: image }" />
              </a>
            } @else {
              <ng-container *ngTemplateOutlet="picture; context: { $implicit: image }" />
            }
            @if (image.caption) { <figcaption>{{ image.caption }}</figcaption> }
          </figure>
        }
      </div>

      @if (pages() > 1 && arrows()) {
        <button class="carousel-arrow prev" type="button" [disabled]="!canGoBack()"
          aria-label="Imagen anterior" (click)="go(-1)">‹</button>
        <button class="carousel-arrow next" type="button" [disabled]="!canGoForward()"
          aria-label="Imagen siguiente" (click)="go(1)">›</button>
      }

      @if (pages() > 1 && indicators()) {
        <div class="carousel-dots" role="tablist" [attr.aria-label]="label()">
          @for (dot of dots(); track dot) {
            <button type="button" role="tab" [class.active]="dot === index()"
              [attr.aria-selected]="dot === index()" [attr.aria-label]="'Ir a la imagen ' + (dot + 1)"
              (click)="goTo(dot)"></button>
          }
        </div>
      }
      @if (pages() > 1) {
        <output class="carousel-status" aria-live="polite">Imagen {{ index() + 1 }} de {{ pages() }}</output>
      }

      @if (lightboxOpen()) {
        <div class="carousel-lightbox" role="presentation" (click)="closeLightbox()">
          <section class="carousel-lightbox-panel" role="dialog" aria-modal="true" [attr.aria-label]="lightboxLabel()" cdkTrapFocus cdkTrapFocusAutoCapture (click)="$event.stopPropagation()" (keydown)="onLightboxKeydown($event)">
            <button type="button" class="carousel-lightbox-close" autofocus aria-label="Cerrar visor" (click)="closeLightbox()">×</button>
            @if (lightboxImage(); as image) {
              <div class="carousel-lightbox-media">
                <app-media-image
                  [assetId]="image.assetId" [alt]="image.alt" [editable]="editing()"
                  [fit]="fitOf(image)" [focalX]="image.focalX ?? null" [focalY]="image.focalY ?? null"
                  [ratio]="image.ratio ?? null" />
              </div>
              @if (image.caption) { <p class="carousel-lightbox-caption">{{ image.caption }}</p> }
              @if (pages() > 1) {
                <div class="carousel-lightbox-actions">
                  <button type="button" (click)="goLightbox(-1)" [disabled]="!canLightboxGoBack()">Anterior</button>
                  <button type="button" (click)="goLightbox(1)" [disabled]="!canLightboxGoForward()">Siguiente</button>
                </div>
              }
            }
          </section>
        </div>
      }
    </div>

    <ng-template #picture let-image>
      <app-media-image
        [assetId]="image.assetId" [alt]="image.alt" [editable]="editing()"
        [fit]="fitOf(image)" [focalX]="image.focalX ?? null" [focalY]="image.focalY ?? null"
        [ratio]="image.ratio ?? null" />
      <!-- Ampliar es una acción, así que es un botón: no se abre al tocar la
           imagen, que en edición significa seleccionarla. -->
      @if (lightbox() && !editing() && image.assetId) {
        <button class="carousel-zoom" type="button"
          [attr.aria-label]="'Ver ' + (image.alt || 'la imagen') + ' a pantalla completa'"
          (click)="openLightbox(image.id); expand.emit(image.id)">⤢</button>
      }
    </ng-template>
  `,
  styleUrl: './node-carousel.scss',
})
export class NodeImageCarousel {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly behaviour = inject(SlideBehaviourDirective, { self: true });

  readonly node = input.required<ImageCarouselNode>();
  readonly editing = input(false);
  /** Qué imagen quiere ampliarse; el lightbox lo resuelve fuera. */
  readonly expand = output<string>();

  protected readonly label = computed(() => this.node().name);
  protected readonly visibleImages = computed(() => this.node().images.filter((image) => !image.hidden));
  protected readonly arrows = computed(() => this.node().behaviour?.arrows !== false);
  protected readonly indicators = computed(() => this.node().behaviour?.indicators !== false);
  protected readonly lightbox = computed(() => this.node().lightbox === true);
  protected readonly perView = computed(() => this.node().behaviour?.perView?.desktop ?? 1);
  protected readonly lightboxIndex = signal<number | null>(null);
  protected readonly lightboxOpen = computed(() => this.lightbox() && this.lightboxIndex() !== null);
  protected readonly lightboxImage = computed(() => {
    const index = this.lightboxIndex();
    return index === null ? null : this.visibleImages()[index] ?? null;
  });
  protected readonly lightboxLabel = computed(() => `${this.node().name} · visor`);

  protected readonly index = signal(0);
  protected readonly pages = signal(1);
  protected readonly dots = computed(() => Array.from({ length: this.pages() }, (_, position) => position));
  protected readonly canGoBack = computed(() => this.node().behaviour?.loop === true || this.index() > 0);
  protected readonly canGoForward = computed(() => this.node().behaviour?.loop === true || this.index() < this.pages() - 1);

  constructor() {
    effect(() => {
      if (!this.lightbox() || this.editing()) this.closeLightbox();
    });
    const subscription = this.behaviour.advance.subscribe((direction) => this.go(direction));
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected fitOf(image: CarouselImage): ReturnType<typeof imageObjectFit> {
    return imageObjectFit(image);
  }

  /** El enlace sólo se emite si lleva a alguna parte. */
  protected hrefOf(image: CarouselImage): string | null {
    const link = image.link;
    if (!link || link.kind === 'none') return null;
    if (link.kind === 'anchor') return link.anchor ? `#${link.anchor.replace(/^#/, '')}` : null;
    return link.href || null;
  }

  /** En edición un clic es para seleccionar, no para navegar fuera del sitio. */
  protected onLinkClick(event: Event): void {
    if (this.editing()) event.preventDefault();
  }

  protected openLightbox(imageId: string): void {
    const index = this.visibleImages().findIndex((image) => image.id === imageId);
    if (index < 0) return;
    this.lightboxIndex.set(index);
  }

  protected closeLightbox(): void {
    this.lightboxIndex.set(null);
  }

  protected goLightbox(direction: 1 | -1): void {
    const images = this.visibleImages();
    if (!images.length) return;
    const current = this.lightboxIndex() ?? 0;
    const next = current + direction;
    const target = this.node().behaviour?.loop === true
      ? (next % images.length + images.length) % images.length
      : Math.min(Math.max(next, 0), images.length - 1);
    this.lightboxIndex.set(target);
  }

  protected canLightboxGoBack(): boolean {
    return this.node().behaviour?.loop === true || (this.lightboxIndex() ?? 0) > 0;
  }

  protected canLightboxGoForward(): boolean {
    return this.node().behaviour?.loop === true || (this.lightboxIndex() ?? 0) < this.visibleImages().length - 1;
  }

  private track(): HTMLElement | null {
    return this.host.nativeElement.querySelector('.carousel-track');
  }

  /** El desplazamiento manda: el índice se deduce de él, no al revés. */
  protected syncFromScroll(): void {
    const track = this.track();
    if (!track) return;
    const step = Math.max(track.clientWidth, 1);
    this.pages.set(Math.max(1, Math.round(track.scrollWidth / step)));
    this.index.set(Math.min(this.pages() - 1, Math.round(track.scrollLeft / step)));
  }

  protected go(direction: 1 | -1): void {
    const total = this.pages();
    const next = this.index() + direction;
    // Con `loop` se da la vuelta; sin él, se para en el borde.
    const target = this.node().behaviour?.loop === true
      ? (next % total + total) % total
      : Math.min(Math.max(next, 0), total - 1);
    this.goTo(target);
  }

  protected goTo(position: number): void {
    const track = this.track();
    if (!track) return;
    const target = Math.min(Math.max(position, 0), this.pages() - 1);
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
      case 'Escape':
        if (this.lightboxOpen()) this.closeLightbox();
        break;
      default:
        break;
    }
  }

  protected onLightboxKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        this.goLightbox(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        this.goLightbox(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.lightboxIndex.set(0);
        break;
      case 'End':
        event.preventDefault();
        this.lightboxIndex.set(this.visibleImages().length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        this.closeLightbox();
        break;
      default:
        break;
    }
  }

  @HostListener('document:keydown.escape')
  protected closeOnEscape(): void {
    if (this.lightboxOpen()) this.closeLightbox();
  }
}
