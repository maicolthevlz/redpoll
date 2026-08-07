import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, DestroyRef, HostListener, computed, effect, inject, input, output, signal } from '@angular/core';
import type { MediaAsset } from '@redpoll/site-model';

import { MediaStoreError, MediaStoreService, type ResolvedMediaAsset } from '../../core/media-store.service';
import { SiteWorkspaceService } from '../../core/site-workspace.service';

type MediaTab = 'mine' | 'upload' | 'url';

@Component({
  selector: 'app-media-library',
  imports: [CdkTrapFocus],
  templateUrl: './media-library.html',
  styleUrl: './media-library.scss',
})
export class MediaLibrary {
  private readonly media = inject(MediaStoreService);
  private readonly workspace = inject(SiteWorkspaceService);
  private readonly destroyRef = inject(DestroyRef);
  private loadVersion = 0;

  readonly mode = input<'single' | 'multiple'>('single');
  readonly initialSelection = input<readonly string[]>([]);
  readonly closed = output<void>();
  readonly chosen = output<string[]>();

  protected readonly activeTab = signal<MediaTab>('mine');
  protected readonly assets = signal<ResolvedMediaAsset[]>([]);
  protected readonly selectedIds = signal<Set<string>>(new Set());
  /** Búsqueda por texto alternativo: es lo único que describe a un medio. */
  protected readonly query = signal('');
  protected readonly visibleAssets = computed(() => {
    const needle = this.query().trim().toLowerCase();
    const assets = this.assets();
    return needle ? assets.filter((asset) => (asset.alt ?? '').toLowerCase().includes(needle)) : assets;
  });
  protected readonly loading = signal(true);
  protected readonly processing = signal(false);
  protected readonly dragging = signal(false);
  protected readonly error = signal('');

  constructor() {
    effect(() => this.selectedIds.set(new Set(this.initialSelection())));
    this.destroyRef.onDestroy(() => {
      this.loadVersion += 1;
      this.media.release(...this.assets().map((asset) => asset.id));
    });
    void this.refresh();
  }

  @HostListener('document:keydown.escape')
  protected closeOnEscape(): void {
    this.closed.emit();
  }

  protected closeFromBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }

  protected selectTab(tab: MediaTab): void {
    this.activeTab.set(tab);
    this.error.set('');
  }

  protected toggle(asset: MediaAsset): void {
    if (this.mode() === 'single') {
      this.selectedIds.set(new Set([asset.id]));
      return;
    }
    const selected = new Set(this.selectedIds());
    if (selected.has(asset.id)) selected.delete(asset.id);
    else selected.add(asset.id);
    this.selectedIds.set(selected);
  }

  protected confirm(): void {
    this.chosen.emit([...this.selectedIds()]);
  }

  protected async uploadFromInput(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    await this.upload(input.files ? [...input.files] : []);
    input.value = '';
  }

  protected allowDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(true);
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  protected leaveDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(false);
  }

  protected async dropFiles(event: DragEvent): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(false);
    await this.upload(event.dataTransfer?.files ? [...event.dataTransfer.files] : []);
  }

  protected async importUrl(input: HTMLInputElement): Promise<void> {
    if (!input.value.trim()) {
      this.error.set('Pega una URL completa que empiece por https://.');
      return;
    }
    this.processing.set(true);
    this.error.set('');
    try {
      const asset = await this.media.addFromUrl(input.value);
      this.assets.update((assets) => [asset, ...assets.filter((item) => item.id !== asset.id)]);
      this.selectedIds.set(new Set(this.mode() === 'single' ? [asset.id] : [...this.selectedIds(), asset.id]));
      input.value = '';
      this.activeTab.set('mine');
    } catch (error) {
      this.error.set(this.message(error));
    } finally {
      this.processing.set(false);
    }
  }

  /**
   * Cuántas veces está puesta esta imagen en el trabajo del usuario. Se consulta
   * al dibujar la tarjeta: un contador guardado se desincroniza en cuanto una
   * operación falla a medias.
   */
  protected usesOf(assetId: string): number {
    return this.workspace.usesOfAsset(assetId).length;
  }

  protected async removeAsset(asset: MediaAsset, event: Event): Promise<void> {
    event.stopPropagation();
    const usos = this.workspace.usesOfAsset(asset.id);
    // Se dice dónde está puesta antes de borrarla, no después.
    const aviso = usos.length
      ? `Esta imagen está puesta ${usos.length} ${usos.length === 1 ? 'vez' : 'veces'}: ${[...new Set(usos.map((uso) => `${uso.siteName} · ${uso.pageTitle}`))].join(', ')}.\n\nSi la eliminas, esos bloques quedarán vacíos. ¿Continuar?`
      : 'Esta imagen no se está usando en ningún sitio. ¿Eliminarla de la biblioteca?';
    if (!confirm(aviso)) return;
    try {
      await this.media.remove(asset.id);
      this.assets.update((assets) => assets.filter((item) => item.id !== asset.id));
      const selected = new Set(this.selectedIds());
      selected.delete(asset.id);
      this.selectedIds.set(selected);
    } catch (error) {
      this.error.set(this.message(error));
    }
  }

  private async refresh(): Promise<void> {
    const version = ++this.loadVersion;
    this.loading.set(true);
    this.error.set('');
    const previous = this.assets();
    try {
      const assets = await this.media.list();
      if (version !== this.loadVersion) {
        this.media.release(...assets.map((asset) => asset.id));
        return;
      }
      this.assets.set(assets);
      this.media.release(...previous.map((asset) => asset.id));
    } catch (error) {
      this.error.set(this.message(error));
    } finally {
      if (version === this.loadVersion) this.loading.set(false);
    }
  }

  private async upload(files: File[]): Promise<void> {
    if (files.length === 0) return;
    this.processing.set(true);
    this.error.set('');
    const added: ResolvedMediaAsset[] = [];
    try {
      for (const file of files) added.push(await this.media.add(file));
    } catch (error) {
      this.error.set(this.message(error));
    } finally {
      if (added.length > 0) {
        this.assets.update((assets) => [...added.slice().reverse(), ...assets]);
        const ids = added.map((asset) => asset.id);
        this.selectedIds.set(new Set(this.mode() === 'single' ? ids.slice(0, 1) : [...this.selectedIds(), ...ids]));
        this.activeTab.set('mine');
      }
      this.processing.set(false);
    }
  }

  private message(error: unknown): string {
    return error instanceof MediaStoreError ? error.message : 'No pudimos procesar la imagen. Inténtalo de nuevo.';
  }
}
