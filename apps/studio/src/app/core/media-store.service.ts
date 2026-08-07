import { Inject, Injectable, InjectionToken } from '@angular/core';
import type { MediaAsset, MediaSource } from '@redpoll/site-model';

import { builtinMediaAssetById } from './content-pack-assets';
import { sanitizeIfSvg } from './svg-sanitizer';

const DATABASE_NAME = 'redpoll.media.v1';
const DATABASE_VERSION = 1;
const ASSET_STORE = 'assets';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif']);

export type MediaErrorCode = 'invalid-type' | 'too-large' | 'invalid-url' | 'download' | 'decode' | 'quota' | 'storage';

export class MediaStoreError extends Error {
  constructor(readonly code: MediaErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'MediaStoreError';
  }
}

export interface ResolvedMediaAsset extends MediaAsset {
  srcSet: string;
}

export interface StoredMediaVariant {
  width: number;
  blob: Blob;
}

export interface StoredMediaRecord {
  id: string;
  original: Blob;
  thumbnail: Blob;
  variants: StoredMediaVariant[];
  width: number;
  height: number;
  alt: string;
  source: MediaSource;
  blurhash?: string;
  createdAt: string;
}

export interface ProcessedMedia {
  width: number;
  height: number;
  thumbnail: Blob;
  variants: StoredMediaVariant[];
}

export interface MediaDatabase {
  put(record: StoredMediaRecord): Promise<void>;
  list(): Promise<StoredMediaRecord[]>;
  get(id: string): Promise<StoredMediaRecord | undefined>;
  remove(id: string): Promise<void>;
}

export interface MediaImageProcessor {
  process(blob: Blob): Promise<ProcessedMedia>;
}

class IndexedDbMediaDatabase implements MediaDatabase {
  private databasePromise: Promise<IDBDatabase> | undefined;

  put(record: StoredMediaRecord): Promise<void> {
    return this.write((store) => store.put(record));
  }

  async list(): Promise<StoredMediaRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(ASSET_STORE, 'readonly');
    const request = transaction.objectStore(ASSET_STORE).getAll();
    const records = await this.request<StoredMediaRecord[]>(request);
    await this.complete(transaction);
    return records.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  async get(id: string): Promise<StoredMediaRecord | undefined> {
    const database = await this.open();
    const transaction = database.transaction(ASSET_STORE, 'readonly');
    const request = transaction.objectStore(ASSET_STORE).get(id);
    const record = await this.request<StoredMediaRecord | undefined>(request);
    await this.complete(transaction);
    return record;
  }

  remove(id: string): Promise<void> {
    return this.write((store) => store.delete(id));
  }

  private async write(action: (store: IDBObjectStore) => IDBRequest): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(ASSET_STORE, 'readwrite');
    action(transaction.objectStore(ASSET_STORE));
    await this.complete(transaction);
  }

  private open(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new MediaStoreError('storage', 'Este navegador no ofrece almacenamiento IndexedDB para las imágenes.'));
        return;
      }
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.addEventListener('upgradeneeded', () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(ASSET_STORE)) database.createObjectStore(ASSET_STORE, { keyPath: 'id' });
      });
      request.addEventListener('success', () => resolve(request.result), { once: true });
      request.addEventListener('error', () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.')), { once: true });
      request.addEventListener('blocked', () => reject(new Error('La base de medios está bloqueada por otra pestaña.')), { once: true });
    });
    return this.databasePromise;
  }

  private request<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.addEventListener('success', () => resolve(request.result), { once: true });
      request.addEventListener('error', () => reject(request.error ?? new Error('Falló una operación de IndexedDB.')), { once: true });
    });
  }

  private complete(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      transaction.addEventListener('complete', () => resolve(), { once: true });
      transaction.addEventListener('abort', () => reject(transaction.error ?? new Error('La transacción de medios fue cancelada.')), { once: true });
      transaction.addEventListener('error', () => reject(transaction.error ?? new Error('Falló la transacción de medios.')), { once: true });
    });
  }
}

class BrowserMediaImageProcessor implements MediaImageProcessor {
  async process(blob: Blob): Promise<ProcessedMedia> {
    const decoded = await this.decode(blob);
    try {
      const widths = this.responsiveWidths(decoded.width);
      const variants: StoredMediaVariant[] = [];
      for (const width of widths) variants.push({ width, blob: await this.resize(decoded.source, decoded.width, decoded.height, width) });
      const thumbnailWidth = Math.min(320, decoded.width);
      const thumbnail = variants.find((variant) => variant.width === thumbnailWidth)?.blob
        ?? await this.resize(decoded.source, decoded.width, decoded.height, thumbnailWidth);
      return { width: decoded.width, height: decoded.height, thumbnail, variants };
    } finally {
      decoded.close();
    }
  }

  private async decode(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
    try {
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(blob);
        if (bitmap.width < 1 || bitmap.height < 1) throw new Error('La imagen no tiene dimensiones válidas.');
        return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
      }
      if (typeof Image === 'undefined' || typeof URL.createObjectURL !== 'function') throw new Error('No hay un decodificador de imágenes disponible.');
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.decoding = 'async';
      image.src = url;
      await image.decode();
      if (image.naturalWidth < 1 || image.naturalHeight < 1) throw new Error('La imagen no tiene dimensiones válidas.');
      return { source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch (error) {
      throw new MediaStoreError('decode', 'No pudimos leer la imagen. Vuelve a exportarla como JPG, PNG, WebP, SVG o GIF.', { cause: error });
    }
  }

  private responsiveWidths(originalWidth: number): number[] {
    if (originalWidth <= 3) return [originalWidth];
    if (originalWidth >= 1440) return [320, 768, 1440];
    const widths = [Math.max(1, Math.round(originalWidth / 3)), Math.max(2, Math.round(originalWidth * 2 / 3)), originalWidth];
    return [...new Set(widths)].sort((left, right) => left - right);
  }

  private resize(source: CanvasImageSource, originalWidth: number, originalHeight: number, width: number): Promise<Blob> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.max(1, Math.round(originalHeight * width / originalWidth));
    const context = canvas.getContext('2d');
    if (!context) return Promise.reject(new MediaStoreError('decode', 'El navegador no pudo preparar la imagen.'));
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => result ? resolve(result) : reject(new MediaStoreError('decode', 'El navegador no pudo generar una versión optimizada.')),
        'image/webp',
        0.86,
      );
    });
  }
}

export const MEDIA_DATABASE = new InjectionToken<MediaDatabase>('REDPOLL_MEDIA_DATABASE', {
  providedIn: 'root',
  factory: () => new IndexedDbMediaDatabase(),
});

export const MEDIA_IMAGE_PROCESSOR = new InjectionToken<MediaImageProcessor>('REDPOLL_MEDIA_IMAGE_PROCESSOR', {
  providedIn: 'root',
  factory: () => new BrowserMediaImageProcessor(),
});

interface CachedMedia {
  asset: ResolvedMediaAsset;
  urls: string[];
  references: number;
}

@Injectable({ providedIn: 'root' })
export class MediaStoreService {
  static readonly maxFileSize = MAX_FILE_SIZE;
  /** Qué se quitó del último SVG subido, para poder decírselo al usuario. */
  private lastSanitized: readonly string[] = [];
  private readonly cache = new Map<string, CachedMedia>();

  constructor(
    @Inject(MEDIA_DATABASE) private readonly database: MediaDatabase = new IndexedDbMediaDatabase(),
    @Inject(MEDIA_IMAGE_PROCESSOR) private readonly processor: MediaImageProcessor = new BrowserMediaImageProcessor(),
  ) {}

  add(file: File): Promise<ResolvedMediaAsset> {
    return this.addBlob(file, 'upload', this.altFromName(file.name));
  }

  async addFromUrl(value: string): Promise<ResolvedMediaAsset> {
    const url = value.trim();
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch (error) {
      throw new MediaStoreError('invalid-url', 'Escribe una URL completa que empiece por https://.', { cause: error });
    }
    if (!['http:', 'https:', 'data:'].includes(parsed.protocol)) {
      throw new MediaStoreError('invalid-url', 'La URL debe empezar por https:// y apuntar directamente a una imagen.');
    }
    try {
      const response = await fetch(url, { mode: parsed.protocol === 'data:' ? 'same-origin' : 'cors' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const announcedSize = Number(response.headers.get('content-length') ?? 0);
      if (announcedSize > MAX_FILE_SIZE) throw this.tooLarge();
      const blob = await response.blob();
      const pathname = parsed.protocol === 'data:' ? '' : parsed.pathname;
      const name = decodeURIComponent(pathname.split('/').pop() || 'imagen-importada');
      return await this.addBlob(blob, 'url', this.altFromName(name));
    } catch (error) {
      if (error instanceof MediaStoreError) throw error;
      throw new MediaStoreError('download', 'No pudimos descargar esa imagen. Comprueba que la URL sea pública, directa y permita CORS.', { cause: error });
    }
  }

  async list(): Promise<ResolvedMediaAsset[]> {
    try {
      const records = await this.database.list();
      return records.map((record) => this.resolve(record));
    } catch (error) {
      throw this.storageError(error);
    }
  }

  async get(id: string): Promise<ResolvedMediaAsset | undefined> {
    const builtin = builtinMediaAssetById(id);
    if (builtin) return builtin;
    const cached = this.cache.get(id);
    if (cached) {
      cached.references += 1;
      return cached.asset;
    }
    try {
      const record = await this.database.get(id);
      return record ? this.resolve(record) : undefined;
    } catch (error) {
      throw this.storageError(error);
    }
  }

  async remove(id: string): Promise<void> {
    if (builtinMediaAssetById(id)) return;
    try {
      await this.database.remove(id);
      this.revoke(id);
    } catch (error) {
      throw this.storageError(error);
    }
  }

  release(...ids: string[]): void {
    for (const id of new Set(ids)) {
      const cached = this.cache.get(id);
      if (!cached) continue;
      cached.references -= 1;
      if (cached.references <= 0) this.revoke(id);
    }
  }

  private async addBlob(input: Blob, source: MediaSource, alt: string): Promise<ResolvedMediaAsset> {
    const type = this.normalizedType(input);
    if (!type || !ALLOWED_TYPES.has(type)) {
      throw new MediaStoreError('invalid-type', 'Formato no compatible. Usa JPG, PNG, WebP, SVG o GIF.');
    }
    if (input.size > MAX_FILE_SIZE) throw this.tooLarge();
    const declared = input.type === type ? input : new Blob([input], { type });
    // Un SVG entra limpio o no entra: se sanea aquí, una vez, y no al dibujarlo.
    const { blob, removed } = await sanitizeIfSvg(declared, type);
    if (type === 'image/svg+xml' && blob.size === 0) {
      throw new MediaStoreError('decode', `No se pudo leer el SVG: ${removed.join(', ') || 'archivo vacío'}.`);
    }
    this.lastSanitized = removed;
    const processed = await this.processor.process(blob);
    const record: StoredMediaRecord = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      original: blob,
      thumbnail: processed.thumbnail,
      variants: processed.variants,
      width: processed.width,
      height: processed.height,
      alt,
      source,
      createdAt: new Date().toISOString(),
    };
    try {
      await this.database.put(record);
      return this.resolve(record);
    } catch (error) {
      throw this.storageError(error);
    }
  }

  private resolve(record: StoredMediaRecord): ResolvedMediaAsset {
    const cached = this.cache.get(record.id);
    if (cached) {
      cached.references += 1;
      return cached.asset;
    }
    if (typeof URL.createObjectURL !== 'function') throw new MediaStoreError('storage', 'El navegador no puede abrir imágenes guardadas localmente.');
    const originalUrl = URL.createObjectURL(record.original);
    const thumbnailUrl = URL.createObjectURL(record.thumbnail);
    const variantUrls = record.variants.map((variant) => ({ width: variant.width, url: URL.createObjectURL(variant.blob) }));
    const asset: ResolvedMediaAsset = {
      id: record.id,
      url: originalUrl,
      thumbUrl: thumbnailUrl,
      width: record.width,
      height: record.height,
      alt: record.alt,
      source: record.source,
      createdAt: record.createdAt,
      srcSet: variantUrls.map((variant) => `${variant.url} ${variant.width}w`).join(', '),
      ...(record.blurhash ? { blurhash: record.blurhash } : {}),
    };
    this.cache.set(record.id, { asset, urls: [originalUrl, thumbnailUrl, ...variantUrls.map((variant) => variant.url)], references: 1 });
    return asset;
  }

  private revoke(id: string): void {
    const cached = this.cache.get(id);
    if (!cached) return;
    for (const url of cached.urls) URL.revokeObjectURL(url);
    this.cache.delete(id);
  }

  private normalizedType(blob: Blob): string | undefined {
    const declared = blob.type.toLowerCase().split(';')[0]?.trim();
    if (declared && ALLOWED_TYPES.has(declared)) return declared;
    if (blob instanceof File) {
      const extension = blob.name.toLowerCase().split('.').pop();
      return ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif' } as Record<string, string>)[extension ?? ''];
    }
    return declared || undefined;
  }

  private altFromName(name: string): string {
    return name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  }

  private tooLarge(): MediaStoreError {
    return new MediaStoreError('too-large', 'La imagen supera el límite de 5 MB. Redúcela o expórtala con más compresión e inténtalo de nuevo.');
  }

  private storageError(error: unknown): MediaStoreError {
    if (error instanceof MediaStoreError) return error;
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      return new MediaStoreError('quota', 'No queda espacio para guardar la imagen. Elimina medios que no uses o libera almacenamiento del navegador.', { cause: error });
    }
    return new MediaStoreError('storage', 'No pudimos guardar la imagen. Revisa el espacio disponible e inténtalo de nuevo.', { cause: error });
  }
}
