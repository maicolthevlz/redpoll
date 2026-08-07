import { InjectionToken } from '@angular/core';
import type { Site, SiteDocumentV3 } from '@redpoll/site-model';

/**
 * El repositorio remoto guarda el documento v3. Un registro anterior sigue
 * siendo legible —el cliente lo migra al leerlo—, pero lo que se escribe a
 * partir de aquí es siempre schema 7.
 */
export interface RemoteSiteRecord {
  id: string;
  name: string;
  version: number;
  updatedAt: string;
  document: SiteDocumentV3 | Site;
}

export interface SiteRemoteStore {
  list(): Promise<RemoteSiteRecord[]>;
  get(siteId: string): Promise<RemoteSiteRecord | null>;
  upsert(document: SiteDocumentV3, expectedVersion?: number): Promise<RemoteSiteRecord>;
  remove(siteId: string, expectedVersion?: number): Promise<void>;
}

export const SITE_REMOTE_STORE = new InjectionToken<SiteRemoteStore>('SITE_REMOTE_STORE');
