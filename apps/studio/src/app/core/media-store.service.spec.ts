import {
  MediaStoreError,
  MediaStoreService,
  type MediaDatabase,
  type MediaImageProcessor,
  type ProcessedMedia,
  type StoredMediaRecord,
} from './media-store.service';
import { FUEGO_Y_SAL_PACK_ID, contentPackByTemplate, packAsset } from './content-pack-assets';

const HERO_FOOD = packAsset(FUEGO_Y_SAL_PACK_ID, 'hero-food');

class MemoryMediaDatabase implements MediaDatabase {
  readonly records = new Map<string, StoredMediaRecord>();
  quotaExceeded = false;

  async put(record: StoredMediaRecord): Promise<void> {
    if (this.quotaExceeded) throw new DOMException('Sin espacio', 'QuotaExceededError');
    this.records.set(record.id, record);
  }

  async list(): Promise<StoredMediaRecord[]> {
    return [...this.records.values()];
  }

  async get(id: string): Promise<StoredMediaRecord | undefined> {
    return this.records.get(id);
  }

  async remove(id: string): Promise<void> {
    this.records.delete(id);
  }
}

class FixedImageProcessor implements MediaImageProcessor {
  readonly result: ProcessedMedia = {
    width: 1600,
    height: 900,
    thumbnail: new Blob(['thumb'], { type: 'image/webp' }),
    variants: [320, 768, 1440].map((width) => ({ width, blob: new Blob([String(width)], { type: 'image/webp' }) })),
  };

  async process(): Promise<ProcessedMedia> {
    return this.result;
  }
}

describe('MediaStoreService', () => {
  let database: MemoryMediaDatabase;
  let processor: FixedImageProcessor;
  let createdUrls: string[];
  let revokedUrls: string[];

  beforeEach(() => {
    database = new MemoryMediaDatabase();
    processor = new FixedImageProcessor();
    createdUrls = [];
    revokedUrls = [];
    let sequence = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      const value = `blob:redpoll-test-${++sequence}`;
      createdUrls.push(value);
      return value;
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation((value) => revokedUrls.push(value));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('guarda una foto de 3 MB, genera miniatura y tres anchos y la recupera tras recrear el servicio', async () => {
    const first = new MediaStoreService(database, processor);
    const file = new File([new Uint8Array(3 * 1024 * 1024)], 'equipo.jpg', { type: 'image/jpeg' });
    const added = await first.add(file);

    expect(added.width).toBe(1600);
    expect(added.height).toBe(900);
    expect(added.srcSet.split(',')).toHaveLength(3);
    expect(database.records.get(added.id)?.thumbnail.size).toBeGreaterThan(0);
    first.release(added.id);

    const restored = await new MediaStoreService(database, processor).get(added.id);
    expect(restored?.alt).toBe('equipo');
    expect(restored?.source).toBe('upload');
  });

  it('lista y elimina assets sin dejar URLs de blob vivas', async () => {
    const service = new MediaStoreService(database, processor);
    const asset = await service.add(new File(['ok'], 'producto.webp', { type: 'image/webp' }));
    service.release(asset.id);
    const listed = await service.list();
    expect(listed).toHaveLength(1);
    await service.remove(asset.id);
    expect(await database.list()).toHaveLength(0);
    expect(revokedUrls.length).toBe(createdUrls.length);
  });

  it('resuelve los medios incluidos en un ContentPack sin escribirlos en IndexedDB', async () => {
    const service = new MediaStoreService(database, processor);
    const asset = await service.get(HERO_FOOD.id);
    expect(asset).toMatchObject({
      id: 'builtin:fuego-y-sal:hero-food',
      source: 'builtin',
      width: 1536,
      height: 1024,
    });
    expect(await database.list()).toHaveLength(0);
    service.release(HERO_FOOD.id);
    expect(revokedUrls).toHaveLength(0);
  });

  it('publica un srcset con un archivo distinto por ancho', async () => {
    const service = new MediaStoreService(database, processor);
    const asset = await service.get(HERO_FOOD.id);
    const candidates = (asset?.srcSet ?? '').split(', ').map((candidate) => candidate.split(' '));
    expect(candidates.map(([, descriptor]) => descriptor)).toEqual(['320w', '640w', '1024w', '1536w']);
    expect(new Set(candidates.map(([url]) => url)).size).toBe(candidates.length);
    expect(candidates.every(([url]) => url?.endsWith('.webp'))).toBe(true);
    expect(asset?.thumbUrl).toContain('-320.webp');
    expect(asset?.url).toContain('-1536.webp');
  });

  it('resuelve el id anterior al esquema de slots para no romper sitios ya guardados', async () => {
    const service = new MediaStoreService(database, processor);
    const asset = await service.get('builtin:fuego-y-sal:hero-fire-grilled-steak');
    expect(asset?.id).toBe(HERO_FOOD.id);
  });

  it('expone el ContentPack de una plantilla por su id', () => {
    expect(contentPackByTemplate('maximal')?.id).toBe(FUEGO_Y_SAL_PACK_ID);
    expect(contentPackByTemplate('bento')).toBeUndefined();
  });

  it('importa una URL pública como blob persistente', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new Blob(['imagen'], { type: 'image/png' }), {
      status: 200,
      headers: { 'content-type': 'image/png' },
    })));
    const service = new MediaStoreService(database, processor);
    const asset = await service.addFromUrl('https://cdn.example.com/equipo.png');
    expect(asset.source).toBe('url');
    expect(asset.alt).toBe('equipo');
    expect(database.records.get(asset.id)?.original.type).toBe('image/png');
  });

  it('rechaza 8 MB con un mensaje que indica el límite y qué hacer', async () => {
    const service = new MediaStoreService(database, processor);
    const file = new File([new Uint8Array(8 * 1024 * 1024)], 'enorme.png', { type: 'image/png' });
    await expect(service.add(file)).rejects.toMatchObject({ code: 'too-large' });
    await expect(service.add(file)).rejects.toThrow(/5 MB.*Redúcela|5 MB.*compresión/);
  });

  it('convierte la cuota excedida en un error accionable', async () => {
    database.quotaExceeded = true;
    const service = new MediaStoreService(database, processor);
    await expect(service.add(new File(['ok'], 'foto.gif', { type: 'image/gif' }))).rejects.toMatchObject({ code: 'quota' });
    await expect(service.add(new File(['ok'], 'foto.gif', { type: 'image/gif' }))).rejects.toThrow(/Elimina medios|libera almacenamiento/);
  });

  it('rechaza formatos que no pertenecen al catálogo permitido', async () => {
    const service = new MediaStoreService(database, processor);
    await expect(service.add(new File(['texto'], 'notas.txt', { type: 'text/plain' }))).rejects.toMatchObject({ code: 'invalid-type' });
  });
});
