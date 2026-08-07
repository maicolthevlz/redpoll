import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { SiteDocumentV3 } from '@redpoll/site-model';
import { firstValueFrom } from 'rxjs';

import type { RemoteSiteRecord, SiteRemoteStore } from './site-remote-store';

export class SiteRemoteConflictError extends Error {
  constructor(readonly current: RemoteSiteRecord | null) {
    super('El sitio cambió en otro dispositivo.');
  }
}

@Injectable()
export class SiteApiService implements SiteRemoteStore {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5051/api/sites';

  list(): Promise<RemoteSiteRecord[]> {
    return firstValueFrom(this.http.get<RemoteSiteRecord[]>(this.baseUrl));
  }

  async get(siteId: string): Promise<RemoteSiteRecord | null> {
    try {
      return await firstValueFrom(this.http.get<RemoteSiteRecord>(`${this.baseUrl}/${encodeURIComponent(siteId)}`));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) return null;
      throw error;
    }
  }

  async upsert(document: SiteDocumentV3, expectedVersion?: number): Promise<RemoteSiteRecord> {
    try {
      return await firstValueFrom(this.http.put<RemoteSiteRecord>(
        `${this.baseUrl}/${encodeURIComponent(document.id)}`,
        { document, expectedVersion },
      ));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        throw new SiteRemoteConflictError((error.error?.current as RemoteSiteRecord | undefined) ?? null);
      }
      throw error;
    }
  }

  async remove(siteId: string, expectedVersion?: number): Promise<void> {
    let params = new HttpParams();
    if (expectedVersion !== undefined) params = params.set('expectedVersion', expectedVersion);
    await firstValueFrom(this.http.delete<void>(`${this.baseUrl}/${encodeURIComponent(siteId)}`, { params }));
  }
}
