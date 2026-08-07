import { TestBed } from '@angular/core/testing';
import { SITE_DOCUMENT_VERSION, migrateToSiteDocument, nodeChildren, validateSiteDocument } from '@redpoll/site-model';

import { DOCUMENT_STORAGE_KEY, LEGACY_STORAGE_KEY } from './site-document-store';
import { SiteDocumentService } from './site-document.service';
import { SiteWorkspaceService } from './site-workspace.service';

describe('Documento v3 sobre datos reales', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  const inject = (workspace: SiteWorkspaceService): SiteDocumentService => {
    TestBed.configureTestingModule({ providers: [{ provide: SiteWorkspaceService, useValue: workspace }] });
    return TestBed.inject(SiteDocumentService);
  };

  it('un sitio recién creado ya es un documento v3 válido', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Fuego y Sal', 'maximal');

    const projection = inject(workspace).project(site.id)!;

    expect(projection.valid).toBe(true);
    expect(projection.document.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(projection.document.templateId).toBe('maximal');
    expect(projection.issues).toEqual([]);
  });

  it('lo guardado en localStorage se abre como v3 sin volver a migrar', () => {
    const seeded = new SiteWorkspaceService();
    const site = seeded.create('Sitio guardado', 'maximal');
    const sectionCount = site.pages[0]!.sections.length;
    const blockCount = site.pages[0]!.sections.reduce((total, section) => total + section.blocks.length, 0);
    expect(localStorage.getItem(DOCUMENT_STORAGE_KEY)).toBeTruthy();
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();

    // Una instancia nueva lee de localStorage, como hace una recarga del navegador.
    const workspace = new SiteWorkspaceService();
    const projection = inject(workspace).project(site.id)!;

    expect(projection.valid).toBe(true);
    expect(projection.document.pages[0]!.sections.length).toBe(sectionCount);
    const nodes = projection.document.pages[0]!.sections
      .reduce((total, section) => total + nodeChildren(section.children[0]!).length, 0);
    expect(nodes).toBe(blockCount);
  });

  it('aplicar la migración a un documento ya v3 lo devuelve intacto', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Idempotente', 'clay');
    const document = workspace.documentById(site.id)!;
    const again = migrateToSiteDocument(document);

    expect(again.migrated).toBe(false);
    expect(again.document).toEqual(document);
  });

  it('cada plantilla del catálogo produce un documento válido', () => {
    const workspace = new SiteWorkspaceService();
    for (const templateId of ['maximal', 'clay', 'brutal', 'glass'] as const) {
      const site = workspace.create(`Sitio ${templateId}`, templateId);
      expect(validateSiteDocument(workspace.documentById(site.id)!).valid).toBe(true);
    }
  });

  it('el canvas sigue recibiendo la vista que sabe dibujar', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Persistencia', 'maximal');
    const reloaded = new SiteWorkspaceService().byId(site.id);

    expect(reloaded).toBeTruthy();
    expect(reloaded!.schemaVersion).toBe(6);
    expect(reloaded!.pages[0]!.sections.length).toBe(site.pages[0]!.sections.length);
  });
});
