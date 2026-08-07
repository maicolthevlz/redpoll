import { contentPackAssetId, type ContentPack, type ContentPackAsset, type ContentPackAssetKind, type ContentPackSlot } from '@redpoll/site-model';
import type { TemplateId } from '@redpoll/site-model';

export type BuiltinMediaAsset = ContentPackAsset;

const PUBLIC_ROOT = '/assets/content-packs';

/**
 * Anchos publicados por `scripts/build-content-pack-media.mjs`. Cada uno es un
 * archivo WebP distinto, así que el `srcset` resultante es real: el navegador
 * descarga 640 px en móvil y no el master de 1536 px.
 */
const PUBLISHED_WIDTHS = [320, 640, 1024, 1536] as const;

interface PackAssetSeed {
  slot: ContentPackSlot;
  kind: ContentPackAssetKind;
  width: number;
  height: number;
  alt: string;
  /** Anchos realmente emitidos; nunca mayores que el master. */
  widths?: readonly number[];
}

function buildAsset(packId: string, seed: PackAssetSeed): ContentPackAsset {
  const widths = (seed.widths ?? PUBLISHED_WIDTHS).filter((width) => width <= seed.width);
  if (!widths.length) throw new Error(`El slot ${packId}/${seed.slot} no declara ningún ancho publicado.`);
  const file = (width: number) => `${PUBLIC_ROOT}/${packId}/${seed.slot}-${width}.webp`;
  const largest = widths[widths.length - 1]!;
  return {
    id: contentPackAssetId(packId, seed.slot),
    slot: seed.slot,
    kind: seed.kind,
    url: file(largest),
    thumbUrl: file(widths[0]!),
    width: seed.width,
    height: seed.height,
    alt: seed.alt,
    source: 'builtin',
    createdAt: '2026-08-02T00:00:00.000Z',
    srcSet: widths.map((width) => `${file(width)} ${width}w`).join(', '),
  };
}

function definePack(pack: { id: string; templateId: TemplateId; name: string; assets: readonly PackAssetSeed[] }): ContentPack {
  return {
    id: pack.id,
    templateId: pack.templateId,
    name: pack.name,
    assets: pack.assets.map((seed) => buildAsset(pack.id, seed)),
  };
}

export const FUEGO_Y_SAL_PACK_ID = 'fuego-y-sal';

const FUEGO_Y_SAL: ContentPack = definePack({
  id: FUEGO_Y_SAL_PACK_ID,
  templateId: 'maximal',
  name: 'Fuego y Sal',
  assets: [
    {
      slot: 'hero-food',
      kind: 'photo',
      width: 1536,
      height: 1024,
      alt: 'Corte a la parrilla con tomates asados, papas y romero',
    },
  ],
});

export const CONTENT_PACKS: readonly ContentPack[] = [FUEGO_Y_SAL];

/**
 * Ids emitidos antes de que los medios integrados se organizaran por slot. Los
 * sitios ya guardados en `localStorage` los conservan, así que se resuelven al
 * slot equivalente en vez de romper la imagen del usuario.
 */
const LEGACY_ASSET_IDS: Readonly<Record<string, string>> = {
  'builtin:fuego-y-sal:hero-fire-grilled-steak': contentPackAssetId(FUEGO_Y_SAL_PACK_ID, 'hero-food'),
};

const ASSETS_BY_ID: ReadonlyMap<string, ContentPackAsset> = new Map(
  CONTENT_PACKS.flatMap((pack) => pack.assets.map((asset) => [asset.id, asset] as const)),
);

export function builtinMediaAssetById(id: string): BuiltinMediaAsset | undefined {
  return ASSETS_BY_ID.get(LEGACY_ASSET_IDS[id] ?? id);
}

export function contentPackByTemplate(templateId: TemplateId): ContentPack | undefined {
  return CONTENT_PACKS.find((pack) => pack.templateId === templateId);
}

export function packAsset(packId: string, slot: ContentPackSlot): ContentPackAsset {
  const asset = ASSETS_BY_ID.get(contentPackAssetId(packId, slot));
  if (!asset) throw new Error(`El ContentPack ${packId} no declara el slot ${slot}.`);
  return asset;
}
