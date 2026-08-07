import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';

import { MediaStoreService, type ResolvedMediaAsset } from '../../core/media-store.service';

/**
 * Video del sitio resuelto contra el almacén de medios.
 *
 * Usa exactamente el mismo mecanismo que las imágenes —`MediaStoreService.get`
 * con préstamo y devolución de la URL— en vez de recibir una fuente suelta. Antes
 * el renderer emitía `<video controls>` sin `src`, lo que producía un reproductor
 * roto en cuanto el nodo declaraba un asset.
 */
@Component({
  selector: 'app-media-video',
  templateUrl: './media-video.html',
  styleUrl: './media-video.scss',
})
export class MediaVideo {
  private readonly media = inject(MediaStoreService);
  private readonly destroyRef = inject(DestroyRef);
  private requestVersion = 0;
  private leased: string[] = [];

  readonly assetId = input<string | null>(null);
  readonly posterAssetId = input<string | null>(null);
  readonly label = input('');
  /** En editor se muestra el aviso de asset ausente; en el sitio no. */
  readonly showFallback = input(false);

  protected readonly asset = signal<ResolvedMediaAsset | undefined>(undefined);
  protected readonly poster = signal<ResolvedMediaAsset | undefined>(undefined);
  protected readonly failed = signal(false);
  protected readonly missing = computed(() => !this.assetId());
  protected readonly unavailable = computed(() => this.failed() || (!this.asset() && !this.missing()));

  constructor() {
    effect(() => void this.load(this.assetId(), this.posterAssetId()));
    this.destroyRef.onDestroy(() => this.release());
  }

  private async load(assetId: string | null, posterId: string | null): Promise<void> {
    const version = ++this.requestVersion;
    this.release();
    this.asset.set(undefined);
    this.poster.set(undefined);
    this.failed.set(false);
    if (!assetId) return;
    try {
      const [source, posterAsset] = await Promise.all([
        this.media.get(assetId),
        posterId ? this.media.get(posterId) : Promise.resolve(undefined),
      ]);
      if (version !== this.requestVersion) {
        for (const found of [source, posterAsset]) if (found) this.media.release(found.id);
        return;
      }
      if (!source) {
        this.failed.set(true);
        return;
      }
      this.leased = [source.id, ...(posterAsset ? [posterAsset.id] : [])];
      this.asset.set(source);
      if (posterAsset) this.poster.set(posterAsset);
    } catch {
      if (version === this.requestVersion) this.failed.set(true);
    }
  }

  private release(): void {
    if (this.leased.length) this.media.release(...this.leased);
    this.leased = [];
  }
}
