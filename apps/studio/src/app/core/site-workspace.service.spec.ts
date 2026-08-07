import { TestBed } from '@angular/core/testing';
import { SITE_DOCUMENT_VERSION, findNodeById, validateSiteDocument } from '@redpoll/site-model';
import type { SiteDocumentV3 } from '@redpoll/site-model';

import { DEFAULT_BLOCK_STYLE, templateById } from './editor-catalog';
import { MediaStoreService } from './media-store.service';
import type { RemoteSiteRecord, SiteRemoteStore } from './site-remote-store';
import { DOCUMENT_STORAGE_KEY } from './site-document-store';
import { SiteWorkspaceService } from './site-workspace.service';

/**
 * El espacio de trabajo con v3 como única fuente de verdad.
 *
 * Cada prueba de edición comprueba las dos mitades del puente: que el canvas
 * sigue viendo lo que espera, y que lo que quedó escrito es un nodo concreto del
 * documento. Comprobar sólo la primera dejaría pasar exactamente el fallo que
 * este bloque cierra —editar la proyección y no el documento—.
 */
describe('SiteWorkspaceService', () => {
  let service: SiteWorkspaceService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    service = TestBed.inject(SiteWorkspaceService);
  });

  const heroOf = (siteId: string) => service.byId(siteId)!.pages[0]!.sections.find((item) => item.type === 'hero')!;
  const nodeOf = (document: SiteDocumentV3, id: string) => findNodeById(document, id)?.node;

  it('crea el sitio directamente como documento v3 válido, sin pasar por el modelo anterior', () => {
    const site = service.create('Fuego y Sal', 'maximal');
    const document = service.documentById(site.id)!;

    expect(document.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(validateSiteDocument(document).valid).toBe(true);
    expect(document.templateId).toBe('maximal');
    expect(document.theme).toEqual(templateById('maximal').theme);
    expect(document.pages[0]!.home).toBe(true);
    expect(document.settings.locale).toBe('es');

    // Y el canvas sigue viendo la misma composición que antes.
    expect(site.schemaVersion).toBe(6);
    expect(site.homePageId).toBe(site.pages[0]?.id);
    // Cabecera y pie ya no son secciones de la portada: viven en el shell y se
    // dibujan en todas las páginas.
    expect(site.pages[0]?.sections.map((section) => section.type)).toEqual(
      ['hero', 'benefits', 'products', 'about', 'testimonials', 'cta', 'contact'],
    );
    const shell = service.shellOf(site.id);
    expect(shell.header?.variant).toBe('navbar-restaurant');
    expect(shell.header?.blocks[0]?.content).toBe('Fuego y Sal');
    expect(shell.footer?.variant).toBe('footer-editorial');
    expect(site.pages[0]?.sections[0]?.blocks.map((block) => block.role)).toEqual([
      'eyebrow', 'title', 'title-accent', 'body', 'actions', 'media', 'social-proof', 'seal',
    ]);
    const heroMedia = site.pages[0]?.sections.find((item) => item.type === 'hero')?.blocks.find((block) => block.role === 'media');
    expect(heroMedia?.type === 'image' && heroMedia.assetId).toBe('builtin:fuego-y-sal:hero-food');
  });

  it('las cuatro plantillas del catálogo producen documentos v3 válidos', () => {
    for (const templateId of ['maximal', 'clay', 'brutal', 'glass'] as const) {
      const site = service.create(`Sitio ${templateId}`, templateId);
      const document = service.documentById(site.id)!;
      const result = validateSiteDocument(document);
      expect(result.valid).toBe(true);
      expect(document.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
      expect(site.pages[0]!.sections.every((section) => section.blocks.length > 0)).toBe(true);
    }
  });

  // ── Edición por binding ────────────────────────────────────────────────────

  it('editar un heading escribe el texto de su nodo v3', () => {
    const site = service.create('Edición', 'maximal');
    const heading = heroOf(site.id).blocks.find((block) => block.role === 'title')!;

    service.updateBlock(site.id, heading.id, { content: 'Otro titular' });

    expect(nodeOf(service.documentById(site.id)!, heading.id)).toMatchObject({ type: 'heading', text: 'Otro titular' });
    expect(heroOf(site.id).blocks.find((block) => block.role === 'title')?.content).toBe('Otro titular');
  });

  it('editar el título de una tarjeta escribe el nodo hijo, no la tarjeta', () => {
    const site = service.create('Tarjetas', 'maximal');
    const card = service.byId(site.id)!.pages[0]!.sections.find((item) => item.type === 'benefits')!.blocks.find((block) => block.type === 'card')!;

    service.updateBlock(site.id, card.id, { content: 'Otro titular', eyebrow: 'FUEGO', body: 'Otro cuerpo.' });

    const document = service.documentById(site.id)!;
    const node = nodeOf(document, card.id)!;
    expect(node.type).toBe('card');
    const children = (node as { children: { type: string; text?: string }[] }).children;
    expect(children.map((child) => child.text)).toEqual(['FUEGO', 'Otro titular', 'Otro cuerpo.']);

    const reprojected = service.byId(site.id)!.pages[0]!.sections.find((item) => item.type === 'benefits')!.blocks.find((block) => block.id === card.id)!;
    expect(reprojected.content).toBe('Otro titular');
    expect(reprojected.type === 'card' && reprojected.eyebrow).toBe('FUEGO');
    expect(reprojected.type === 'card' && reprojected.body).toBe('Otro cuerpo.');
  });

  it('editar un grupo de botones escribe el botón principal y su enlace', () => {
    const site = service.create('Acciones', 'maximal');
    const group = heroOf(site.id).blocks.find((block) => block.type === 'button-group')!;

    service.updateBlock(site.id, group.id, {
      content: 'Reservar mesa · Ver la carta',
      style: { ...group.style, link: '#reservas' },
    });

    const row = nodeOf(service.documentById(site.id)!, group.id) as { children: { label: string; link: unknown; emphasis: string }[] };
    expect(row.children.map((child) => child.label)).toEqual(['Reservar mesa', 'Ver la carta']);
    expect(row.children[0]!.emphasis).toBe('primary');
    expect(row.children[0]!.link).toEqual({ kind: 'anchor', anchor: 'reservas' });
    expect(heroOf(site.id).blocks.find((block) => block.id === group.id)?.content).toBe('Reservar mesa · Ver la carta');
  });

  it('editar un color escribe el estilo del nodo y vuelve exacto al canvas', () => {
    const site = service.create('Colores', 'glass');
    const block = heroOf(site.id).blocks[0]!;
    const style = { ...block.style, textColor: '#ff0000', backgroundColor: '#00ff00', padding: 40, margin: 24, radius: 18 };

    service.updateBlock(site.id, block.id, { style });

    const node = nodeOf(service.documentById(site.id)!, block.id)!;
    expect(node.style?.color?.custom).toBe('#ff0000');
    expect(node.style?.background?.color?.custom).toBe('#00ff00');
    expect(node.style?.spacing?.paddingBlock).toEqual({ mode: 'custom', value: 40, unit: 'px' });
    expect(heroOf(site.id).blocks[0]!.style).toEqual(style);
  });

  it('un campo sin binding seguro queda de sólo lectura', () => {
    const site = service.create('Sólo lectura', 'maximal');
    const image = heroOf(site.id).blocks.find((block) => block.type === 'image')!;
    const before = image.content;

    service.updateBlock(site.id, image.id, { content: 'Intento de escritura' });

    // `content` de una imagen espeja su texto alternativo: no tiene destino propio.
    expect(heroOf(site.id).blocks.find((block) => block.id === image.id)?.content).toBe(before);
    service.updateBlock(site.id, image.id, { style: { ...image.style, alt: 'Descripción nueva' } });
    expect(heroOf(site.id).blocks.find((block) => block.id === image.id)?.style.alt).toBe('Descripción nueva');
  });

  // ── Estructura ────────────────────────────────────────────────────────────

  it('añade, edita, reordena y elimina secciones y bloques sobre el árbol v3', () => {
    const site = service.create('Prueba', 'minimal');
    const pricingId = service.addSection(site.id, 'pricing', 0);
    const blockId = service.addBlock(site.id, pricingId, 'badge', 0);
    const style = { ...DEFAULT_BLOCK_STYLE, alignment: 'center' as const, backgroundColor: '#ffeeaa', padding: 28 };
    service.updateBlock(site.id, blockId, { content: 'Oferta', style });
    service.reorderBlock(site.id, pricingId, 0, 1);

    const pricing = service.byId(site.id)?.pages[0]?.sections[0];
    expect(pricing?.id).toBe(pricingId);
    expect(pricing?.blocks[1]?.content).toBe('Oferta');
    expect(pricing?.blocks[1]?.style.backgroundColor).toBe('#ffeeaa');
    expect(pricing?.blocks[1]?.style.padding).toBe(28);

    service.moveBlock(site.id, pricingId, blockId, -1);
    expect(service.byId(site.id)?.pages[0]?.sections[0]?.blocks[0]?.id).toBe(blockId);

    service.deleteBlock(site.id, blockId);
    expect(findNodeById(service.documentById(site.id)!, blockId)).toBeUndefined();
    service.deleteSection(site.id, pricingId);
    expect(service.byId(site.id)?.pages[0]?.sections.some((section) => section.id === pricingId)).toBe(false);
  });

  it('mueve contenido entre columnas, duplica y permite deshacer y rehacer', () => {
    const site = service.create('Estructural', 'minimal');
    const sectionId = site.pages[0]!.sections.find((item) => item.type === 'hero')!.id;
    const columnsId = service.addBlock(site.id, sectionId, 'columns');
    const textId = service.addBlockTo(site.id, { sectionId, parentBlockId: columnsId, slotIndex: 0 }, 'text');
    service.relocateBlock(site.id, textId, { sectionId, parentBlockId: columnsId, slotIndex: 1 }, 0);

    const columnsOf = () => service.byId(site.id)?.pages[0]?.sections.find((item) => item.type === 'hero')?.blocks.find((block) => block.id === columnsId);
    expect(columnsOf()?.slots?.[0]).toHaveLength(0);
    expect(columnsOf()?.slots?.[1]?.[0]?.id).toBe(textId);

    const duplicateId = service.duplicateBlock(site.id, textId);
    expect(duplicateId).toBeTruthy();
    expect(columnsOf()?.slots?.[1]).toHaveLength(2);

    service.undo();
    expect(columnsOf()?.slots?.[1]).toHaveLength(1);
    service.redo();
    expect(columnsOf()?.slots?.[1]).toHaveLength(2);
  });

  it('reordenar dentro de una sección coincide con el movimiento del canvas', () => {
    const site = service.create('Orden', 'minimal');
    const sectionId = site.pages[0]!.sections.find((item) => item.type === 'hero')!.id;
    const before = service.byId(site.id)!.pages[0]!.sections.find((item) => item.type === 'hero')!.blocks.map((block) => block.id);

    service.reorderBlock(site.id, sectionId, 0, 2);
    const after = service.byId(site.id)!.pages[0]!.sections.find((item) => item.type === 'hero')!.blocks.map((block) => block.id);

    const expected = [...before];
    expected.splice(2, 0, ...expected.splice(0, 1));
    expect(after).toEqual(expected);
  });

  it('crea páginas y duplica secciones con identificadores nuevos', () => {
    const site = service.create('Multipágina', 'minimal');
    const pageId = service.addPage(site.id, 'Servicios');
    const sectionId = service.addSection(site.id, 'services', undefined, pageId);
    const duplicateId = service.duplicateSection(site.id, sectionId);
    const page = service.byId(site.id)?.pages.find((item) => item.id === pageId);
    expect(page?.slug).toBe('/servicios');
    expect(page?.sections).toHaveLength(2);
    expect(duplicateId).not.toBe(sectionId);
    expect(validateSiteDocument(service.documentById(site.id)!).valid).toBe(true);
  });

  it('administra páginas completas con slugs únicos, inicio, orden y duplicado profundo', () => {
    const site = service.create('Multipágina real', 'minimal');
    const services = service.addPage(site.id, 'Servicios');
    const services2 = service.addPage(site.id, 'Servicios');
    service.addSection(site.id, 'services', undefined, services);
    const copy = service.duplicatePage(site.id, services);
    expect(service.byId(site.id)?.pages.find((page) => page.id === services)?.slug).toBe('/servicios');
    expect(service.byId(site.id)?.pages.find((page) => page.id === services2)?.slug).toBe('/servicios-2');
    expect(service.byId(site.id)?.pages.find((page) => page.id === copy)?.sections[0]?.id).not.toBe(
      service.byId(site.id)?.pages.find((page) => page.id === services)?.sections[0]?.id,
    );

    service.setHomePage(site.id, services);
    expect(service.byId(site.id)?.homePageId).toBe(services);
    expect(service.byId(site.id)?.pages.find((page) => page.id === services)?.slug).toBe('/');
    expect(service.byId(site.id)?.pages.find((page) => page.id === site.homePageId)?.slug).toBe('/inicio');

    service.renamePage(site.id, services2, 'Equipo');
    expect(service.byId(site.id)?.pages.find((page) => page.id === services2)?.slug).toBe('/equipo');
    expect(service.deletePage(site.id, services2)).toBe(true);
    expect(validateSiteDocument(service.documentById(site.id)!).valid).toBe(true);
  });

  it('conserva la variante y los adornos de una sección en el nodo', () => {
    const site = service.create('Composición', 'maximal');
    const sectionId = site.pages[0]!.sections.find((item) => item.type === 'hero')!.id;

    // `hero-restaurant` reserva `behind-media` y `edge`; sólo esas ranuras se aceptan.
    service.setSectionDecor(site.id, sectionId, { slot: 'behind-media', kind: 'glow', intensity: 'bold' });

    const node = nodeOf(service.documentById(site.id)!, sectionId) as { decor?: unknown[] };
    expect(node.decor).toEqual(expect.arrayContaining([{ slot: 'behind-media', kind: 'glow', intensity: 'bold' }]));
    expect(service.byId(site.id)!.pages[0]!.sections.find((item) => item.type === 'hero')!.decor).toEqual(node.decor);
  });

  // ── Guardado y recarga ────────────────────────────────────────────────────

  it('guarda en schema 7 y recupera plantilla, contenido y estilos exactos al recargar', () => {
    const site = service.create('Persistente', 'glass');
    const section = site.pages[0]!.sections[0]!;
    const block = section.blocks[0]!;
    const theme = { ...site.theme, primary: '#123456', font: 'Georgia' as const };
    service.updateTheme(site.id, theme);
    service.updateBlock(site.id, block.id, { content: 'Sigue aquí', style: { ...block.style, radius: 31, padding: 40 } });
    service.saveNow();

    expect(JSON.parse(localStorage.getItem(DOCUMENT_STORAGE_KEY)!)[0].schemaVersion).toBe(7);

    TestBed.resetTestingModule();
    const reloaded = TestBed.inject(SiteWorkspaceService);
    const restored = reloaded.byId(site.id);

    expect(reloaded.documentById(site.id)?.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(restored?.templateId).toBe('glass');
    expect(restored?.theme.primary).toBe('#123456');
    expect(restored?.pages[0]?.sections[0]?.blocks[0]?.content).toBe('Sigue aquí');
    expect(restored?.pages[0]?.sections[0]?.blocks[0]?.style.radius).toBe(31);
    expect(restored?.pages[0]?.sections[0]?.blocks[0]?.style.padding).toBe(40);
  });

  it('sincroniza offline-first enviando el documento v3 al repositorio remoto', async () => {
    const records = new Map<string, RemoteSiteRecord>();
    const remote: SiteRemoteStore = {
      list: async () => [...records.values()],
      get: async (id) => records.get(id) ?? null,
      upsert: async (document, expectedVersion) => {
        const previous = records.get(document.id);
        if (expectedVersion !== undefined && previous?.version !== expectedVersion) throw new Error('conflict');
        const record = { id: document.id, name: document.name, version: (previous?.version ?? 0) + 1, updatedAt: document.updatedAt, document: structuredClone(document) };
        records.set(document.id, record);
        return record;
      },
      remove: async (id) => { records.delete(id); },
    };
    const synced = new SiteWorkspaceService(new MediaStoreService(), remote);
    await Promise.resolve();
    const site = synced.create('Sincronizado', 'bento');
    await synced.syncNow();

    const stored = records.get(site.id)?.document as SiteDocumentV3;
    expect(stored.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(stored.pages[0]?.home).toBe(true);
    expect(validateSiteDocument(stored).valid).toBe(true);
    expect(synced.syncState()).toBe('synced');
  });
});
