import type { MediaAsset } from './media.js';
import type { TemplateId } from './index.js';

/**
 * Un slot es el papel que un medio cumple dentro de la dirección de arte de una
 * plantilla: `hero-food`, `menu-product-1`, `avatar-1`, `texture`. Cada plantilla
 * declara los suyos, así que el conjunto no es una unión cerrada global.
 */
export type ContentPackSlot = string;

export const CONTENT_PACK_ASSET_KINDS = ['photo', 'texture', 'icon', 'badge', 'logo', 'gradient'] as const;

export type ContentPackAssetKind = (typeof CONTENT_PACK_ASSET_KINDS)[number];

export interface ContentPackAsset extends MediaAsset {
  slot: ContentPackSlot;
  kind: ContentPackAssetKind;
  /** Candidatos reales del `srcset`, cada uno un archivo distinto servido por la app. */
  srcSet: string;
}

export interface ContentPack {
  id: string;
  templateId: TemplateId;
  name: string;
  assets: readonly ContentPackAsset[];
}

/** Identidad estable de un medio integrado; es lo que se persiste en `BlockImage.assetId`. */
export function contentPackAssetId(packId: string, slot: ContentPackSlot): string {
  return `builtin:${packId}:${slot}`;
}
