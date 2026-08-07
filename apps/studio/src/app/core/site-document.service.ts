import { Injectable, inject } from '@angular/core';
import { validateSiteDocument } from '@redpoll/site-model';
import type { MigrationWarning, SiteDocumentV3, ValidationIssue } from '@redpoll/site-model';

import { SiteWorkspaceService } from './site-workspace.service';

export interface SiteDocumentProjection {
  document: SiteDocumentV3;
  warnings: MigrationWarning[];
  issues: ValidationIssue[];
  valid: boolean;
}

/**
 * Lectura validada del documento de un sitio.
 *
 * Antes convertía el modelo anterior a v3 en cada consulta, porque lo guardado
 * era el modelo anterior. Ya no: el documento v3 **es** lo que el espacio de
 * trabajo tiene y persiste, así que aquí sólo se lee y se valida. Las
 * advertencias de migración pertenecen al arranque y se consultan en
 * `SiteWorkspaceService.migration()`.
 */
@Injectable({ providedIn: 'root' })
export class SiteDocumentService {
  private readonly workspace = inject(SiteWorkspaceService);

  /** Documento v3 de un sitio existente, o `null` si el sitio no existe. */
  project(siteId: string): SiteDocumentProjection | null {
    const document = this.workspace.documentById(siteId);
    if (!document) return null;
    const result = validateSiteDocument(document);
    return { document, warnings: [], issues: result.issues, valid: result.valid };
  }

  /** Todos los documentos guardados; útil para comprobar el estado tras migrar. */
  projectAll(): SiteDocumentProjection[] {
    return this.workspace.documents()
      .map((document) => this.project(document.id))
      .filter((projection): projection is SiteDocumentProjection => projection !== null);
  }
}
