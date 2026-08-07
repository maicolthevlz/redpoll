import { DestroyRef, Directive, effect, inject, input, output, signal } from '@angular/core';

/**
 * Comportamiento compartido por todo lo que desliza.
 *
 * Las tres variantes —imágenes, contenido y tarjetas— navegan, arrastran y se
 * reproducen igual; lo que cambia es qué dibujan dentro. Esto vive una vez para
 * que un arreglo del gesto o de la pausa valga para las tres.
 *
 * **La pista sigue siendo desplazamiento nativo.** Con el dedo, el navegador ya
 * da el gesto, su inercia y el anclaje, y reimplementarlo con `transform` sale
 * peor en todas: se pierde el momento del sistema y la accesibilidad del
 * desplazamiento. Lo que Pointer Events aporta aquí es lo que el navegador **no**
 * da: arrastrar con ratón o lápiz. Por eso hay un solo juego de listeners de
 * puntero y ninguno de `mouse*` ni `touch*` por separado.
 */
@Directive({
  selector: '[appSlideBehaviour]',
  // Los listeners los declara la directiva sobre su propio elemento: si los
  // cableara cada carrusel, uno de los tres acabaría olvidando alguno.
  host: {
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerCancel($event)',
    '(pointerleave)': 'onPointerCancel($event)',
    '(mouseenter)': 'pause()',
    '(mouseleave)': 'resume()',
    '(focusin)': 'pause()',
    '(focusout)': 'resume()',
  },
})
export class SlideBehaviourDirective {
  private readonly destroyRef = inject(DestroyRef);

  /** Milisegundos entre diapositivas; 0 o ausente desactiva la reproducción. */
  readonly interval = input(0);
  readonly autoplay = input(false);
  readonly loop = input(false);
  /** En edición no se reproduce solo: perseguir una diapositiva impide editar. */
  readonly editing = input(false);

  readonly advance = output<1 | -1>();

  /** Distancia mínima para que el arrastre cuente como cambio de diapositiva. */
  private static readonly THRESHOLD = 48;
  /** Por debajo de esta proporción el gesto es scroll vertical, no swipe. */
  private static readonly HORIZONTAL_BIAS = 1.3;

  private timer: ReturnType<typeof setInterval> | undefined;
  private origin: { x: number; y: number; id: number } | null = null;
  private readonly paused = signal(false);

  constructor() {
    effect(() => {
      // Un solo temporizador: se rehace entero cuando cambia cualquier condición.
      this.stopTimer();
      if (!this.canPlay() || this.paused()) return;
      this.timer = setInterval(() => this.advance.emit(1), Math.max(2000, this.interval()));
    });

    const onVisibility = () => this.paused.set(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    this.destroyRef.onDestroy(() => {
      this.stopTimer();
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }

  /**
   * Con movimiento reducido no se reproduce solo. Quien lo pide no quiere que la
   * página se mueva sin que él la mueva, y un carrusel que avanza es exactamente
   * eso.
   */
  private prefersReducedMotion(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private canPlay(): boolean {
    return this.autoplay() && !this.editing() && this.interval() > 0 && !this.prefersReducedMotion();
  }

  /** Se pausa al pasar por encima, al recibir foco y al usar los controles. */
  pause(): void { this.paused.set(true); }
  resume(): void { this.paused.set(false); }

  private stopTimer(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  // ── Arrastre con puntero ──────────────────────────────────────────────────

  onPointerDown(event: PointerEvent): void {
    // El dedo ya tiene el desplazamiento nativo: aquí sólo se atiende lo que el
    // navegador no arrastra por su cuenta.
    if (event.pointerType === 'touch') return;
    this.origin = { x: event.clientX, y: event.clientY, id: event.pointerId };
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.pause();
  }

  onPointerUp(event: PointerEvent): void {
    const origin = this.origin;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.origin = null;
    this.resume();
    if (!origin || origin.id !== event.pointerId) return;

    const deltaX = event.clientX - origin.x;
    const deltaY = event.clientY - origin.y;
    // Un movimiento pequeño es un clic, no un swipe; y uno más vertical que
    // horizontal es alguien desplazando la página.
    if (Math.abs(deltaX) < SlideBehaviourDirective.THRESHOLD) return;
    if (Math.abs(deltaX) < Math.abs(deltaY) * SlideBehaviourDirective.HORIZONTAL_BIAS) return;

    this.advance.emit(deltaX < 0 ? 1 : -1);
  }

  /** Un gesto cancelado —el sistema se lo lleva— no mueve nada. */
  onPointerCancel(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.origin = null;
    this.resume();
  }

  /** Umbral y sesgo, expuestos para que las pruebas no repitan los números. */
  static get threshold(): number { return SlideBehaviourDirective.THRESHOLD; }
  static get horizontalBias(): number { return SlideBehaviourDirective.HORIZONTAL_BIAS; }
}
