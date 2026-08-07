export const MEDIA_SOURCES = ['upload', 'url', 'builtin'] as const;

export type MediaSource = (typeof MEDIA_SOURCES)[number];

export interface MediaAsset {
  id: string;
  url: string;
  thumbUrl: string;
  width: number;
  height: number;
  alt: string;
  source: MediaSource;
  blurhash?: string;
  createdAt: string;
}
