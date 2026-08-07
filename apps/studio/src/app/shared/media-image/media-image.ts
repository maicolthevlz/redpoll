import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, input, output, signal } from '@angular/core';
import { clamp, imageAltAttribute, imageAspectRatio, imageObjectPosition, imageOpacity } from '@redpoll/site-model';
import type { ImageAspectRatio, ImagePosition, ImageShadow, NodeImageFit, NodeImageRatio } from '@redpoll/site-model';

import { MediaStoreService, type ResolvedMediaAsset } from '../../core/media-store.service';

const POSITIONS: Record<ImagePosition, string> = {
  'top-left': '0% 0%',
  'top-center': '50% 0%',
  'top-right': '100% 0%',
  'center-left': '0% 50%',
  center: '50% 50%',
  'center-right': '100% 50%',
  'bottom-left': '0% 100%',
  'bottom-center': '50% 100%',
  'bottom-right': '100% 100%',
};

@Component({
  selector: 'app-media-image',
  imports: [NgTemplateOutlet],
  templateUrl: './media-image.html',
  styleUrl: './media-image.scss',
})
export class MediaImage {
  private readonly media = inject(MediaStoreService);
  private readonly destroyRef = inject(DestroyRef);
  private requestVersion = 0;
  private leasedId: string | undefined;

  readonly assetId = input<string | null>(null);
  readonly alt = input('');
  /** `fill` deforma a propósito; se dibuja tal cual, no como `cover`. */
  readonly fit = input<NodeImageFit>('cover');
  /**
   * Punto focal continuo, de 0 a 100. Sustituye a las nueve posiciones: un
   * encuadre reducido a tercios pierde justo lo que el usuario ajustó con el
   * dedo. La entrada anterior se conserva para quien todavía la usa.
   */
  readonly focalX = input<number | null>(null);
  readonly focalY = input<number | null>(null);
  readonly position = input<ImagePosition | null>(null);
  readonly ratio = input<NodeImageRatio | null>(null);
  readonly customRatio = input<{ width: number; height: number } | null>(null);
  /**
   * Proporción en el vocabulario anterior. Se conserva porque el lienzo del
   * editor todavía la usa; `ratio` gana cuando viene, y el día que el lienzo
   * hable en nodos esta entrada se retira sin tocar nada más.
   */
  readonly aspectRatio = input<ImageAspectRatio | null>(null);
  readonly shadow = input<ImageShadow>('none');
  readonly radius = input(0);
  readonly width = input(0);
  readonly maxWidth = input(0);
  readonly height = input(0);
  readonly opacity = input(1);
  readonly caption = input('');
  readonly decorative = input(false);
  readonly priority = input(false);
  /** Mensajes y botón de reemplazo: en la vista previa no se enseñan. */
  readonly editable = input(true);
  readonly choose = output<void>();

  protected readonly asset = signal<ResolvedMediaAsset | undefined>(undefined);
  protected readonly failed = signal(false);

  /** Foco continuo si viene; si no, la posición nombrada; si no, el centro. */
  protected readonly objectPosition = computed(() => {
    const x = this.focalX();
    const y = this.focalY();
    if (x !== null || y !== null) return imageObjectPosition({ focalX: x ?? 50, focalY: y ?? 50 });
    const named = this.position();
    return named ? POSITIONS[named] : '50% 50%';
  });

  /**
   * Proporción del marco. `original` y `free` no fijan ninguna: manda la de la
   * imagen, que es lo que evita el recorte que nadie pidió.
   */
  protected readonly frameRatio = computed(() => {
    const ratio = this.ratio() ?? (this.aspectRatio() as NodeImageRatio | null) ?? 'original';
    if (ratio === 'original' || ratio === 'free') {
      // Sin proporción declarada manda la de la imagen; con alto fijo, el alto.
      const width = this.width() || this.asset()?.width;
      const height = this.height() ? 0 : this.asset()?.height;
      return width && height ? `${width} / ${height}` : null;
    }
    return imageAspectRatio({ ratio, ...(this.customRatio() ? { customRatio: this.customRatio()! } : {}) }) ?? null;
  });

  protected readonly altAttribute = computed(() => imageAltAttribute({
    alt: this.alt() || this.asset()?.alt || '',
    decorative: this.decorative(),
  }));
  protected readonly frameOpacity = computed(() => imageOpacity({ opacity: this.opacity() }));
  protected readonly maxWidthPx = computed(() => (this.maxWidth() > 0 ? `${Math.round(clamp(this.maxWidth(), 16, 4096))}px` : null));
  protected readonly heightPx = computed(() => (this.height() > 0 ? `${Math.round(clamp(this.height(), 16, 4096))}px` : null));

  constructor() {
    effect(() => void this.load(this.assetId()));
    this.destroyRef.onDestroy(() => this.releaseLease());
  }

  private async load(id: string | null): Promise<void> {
    const version = ++this.requestVersion;
    this.releaseLease();
    this.asset.set(undefined);
    this.failed.set(false);
    if (!id) return;
    try {
      const asset = await this.media.get(id);
      if (version !== this.requestVersion) {
        if (asset) this.media.release(asset.id);
        return;
      }
      if (!asset) {
        this.failed.set(true);
        return;
      }
      this.leasedId = asset.id;
      this.asset.set(asset);
    } catch {
      if (version === this.requestVersion) this.failed.set(true);
    }
  }

  private releaseLease(): void {
    if (this.leasedId) this.media.release(this.leasedId);
    this.leasedId = undefined;
  }
}
