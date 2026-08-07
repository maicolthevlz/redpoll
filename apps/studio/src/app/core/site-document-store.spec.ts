import { SITE_DOCUMENT_VERSION, validateSiteDocument } from '@redpoll/site-model';

import { DEFAULT_BLOCK_STYLE } from './editor-catalog';
import {
  DOCUMENT_STORAGE_KEY, LEGACY_BACKUP_KEY, LEGACY_STORAGE_KEY, MIGRATION_MARKER_KEY, loadWorkspace,
} from './site-document-store';
import { SiteWorkspaceService } from './site-workspace.service';

/**
 * Migración desde el almacenamiento anterior.
 *
 * Lo que se comprueba aquí no es que la conversión funcione —de eso se encarga
 * el modelo compartido— sino que el trasvase sea seguro: que quede respaldo,
 * que lo anterior no se toque, que no se repita y que un sitio roto no arrastre
 * a los sanos.
 */

const legacySite = (id: string, name: string, heading: string) => ({
  id,
  name,
  schemaVersion: 6,
  templateId: 'maximal',
  updatedAt: '2026-01-01T00:00:00.000Z',
  homePageId: 'page',
  theme: { primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f', font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'airy' },
  pages: [{
    id: 'page',
    name: 'Inicio',
    slug: '/',
    sections: [{
      id: `${id}-sec`,
      name: 'Hero',
      type: 'hero',
      variant: 'hero-restaurant',
      decor: [{ slot: 'behind-content', kind: 'glow', intensity: 'bold' }],
      blocks: [
        { id: `${id}-h`, type: 'heading', content: heading, style: { ...DEFAULT_BLOCK_STYLE, padding: 40, margin: 24, radius: 18 }, role: 'title' },
        { id: `${id}-c`, type: 'card', content: 'Encina y paciencia', eyebrow: 'BRASA', body: 'Sobre brasa viva.', style: DEFAULT_BLOCK_STYLE },
        { id: `${id}-g`, type: 'button-group', content: 'Ver menú · Reservar', style: { ...DEFAULT_BLOCK_STYLE, link: '#menu' } },
      ],
    }],
  }],
});

function seedLegacy(...sites: unknown[]): string {
  const raw = JSON.stringify(sites);
  localStorage.setItem(LEGACY_STORAGE_KEY, raw);
  return raw;
}

describe('Almacenamiento del documento v3', () => {
  beforeEach(() => localStorage.clear());

  it('migra el almacenamiento anterior sin perder contenido ni estilos exactos', () => {
    seedLegacy(legacySite('legacy-1', 'Fuego y Sal', 'Sabor que se siente'));

    const workspace = new SiteWorkspaceService();
    const document = workspace.documentById('legacy-1')!;

    expect(workspace.migration()?.source).toBe('legacy');
    expect(workspace.migration()?.migrated).toBe(1);
    expect(document.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(validateSiteDocument(document).valid).toBe(true);

    const section = workspace.byId('legacy-1')!.pages[0]!.sections[0]!;
    expect(section.variant).toBe('hero-restaurant');
    expect(section.decor).toEqual([{ slot: 'behind-content', kind: 'glow', intensity: 'bold' }]);
    expect(section.blocks.map((block) => block.type)).toEqual(['heading', 'card', 'button-group']);
    expect(section.blocks[0]!.content).toBe('Sabor que se siente');
    expect(section.blocks[0]!.style.padding).toBe(40);
    expect(section.blocks[0]!.style.margin).toBe(24);
    expect(section.blocks[0]!.style.radius).toBe(18);
  });

  it('crea el respaldo antes de migrar y deja intacto el almacenamiento anterior', () => {
    const raw = seedLegacy(legacySite('legacy-1', 'Con respaldo', 'Título'));

    const workspace = new SiteWorkspaceService();

    expect(workspace.migration()?.backupCreated).toBe(true);
    expect(localStorage.getItem(LEGACY_BACKUP_KEY)).toBe(raw);
    // El original sigue donde estaba y con el mismo contenido: es la red de seguridad.
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBe(raw);
  });

  it('el respaldo permite recuperar el sitio anterior tal cual estaba', () => {
    seedLegacy(legacySite('legacy-1', 'Recuperable', 'Texto original'));
    new SiteWorkspaceService();

    const recovered = JSON.parse(localStorage.getItem(LEGACY_BACKUP_KEY)!);
    expect(recovered).toHaveLength(1);
    expect(recovered[0].id).toBe('legacy-1');
    expect(recovered[0].pages[0].sections[0].blocks[0].content).toBe('Texto original');
  });

  it('verifica lo guardado releyéndolo y persiste con la clave y el schema nuevos', () => {
    seedLegacy(legacySite('legacy-1', 'Verificado', 'Título'));

    const workspace = new SiteWorkspaceService();

    expect(workspace.migration()?.verified).toBe(true);
    const stored = JSON.parse(localStorage.getItem(DOCUMENT_STORAGE_KEY)!);
    expect(stored).toHaveLength(1);
    expect(stored[0].schemaVersion).toBe(7);
    expect(localStorage.getItem(MIGRATION_MARKER_KEY)).toBeTruthy();
  });

  it('no repite la migración: a partir de la marca manda el almacenamiento v7', () => {
    seedLegacy(legacySite('legacy-1', 'Una vez', 'Original'));
    const first = new SiteWorkspaceService();
    first.updateBlock('legacy-1', 'legacy-1-h', { content: 'Editado después de migrar' });

    // Alguien deja un sitio distinto en la clave anterior: ya no debe entrar.
    seedLegacy(legacySite('legacy-2', 'Intruso', 'No debería aparecer'));

    const second = new SiteWorkspaceService();
    expect(second.migration()?.source).toBe('v7');
    expect(second.migration()?.migrated).toBe(0);
    expect(second.documentById('legacy-2')).toBeUndefined();
    expect(second.byId('legacy-1')!.pages[0]!.sections[0]!.blocks[0]!.content).toBe('Editado después de migrar');
  });

  it('un sitio corrupto se aparta con su motivo y no impide abrir los demás', () => {
    seedLegacy(
      legacySite('sano-1', 'Primero', 'Uno'),
      { name: 'Sin identificador' },
      'esto no es un sitio',
      legacySite('sano-2', 'Segundo', 'Dos'),
    );

    const workspace = new SiteWorkspaceService();

    expect(workspace.documents().map((document) => document.id)).toEqual(['sano-1', 'sano-2']);
    expect(workspace.migration()?.skipped).toHaveLength(2);
    expect(workspace.migration()?.skipped[0]?.reason).toContain('identificador');
  });

  it('un documento v7 ilegible se aparta sin tocar los sanos', () => {
    const good = new SiteWorkspaceService().create('Sano', 'glass');
    const stored = JSON.parse(localStorage.getItem(DOCUMENT_STORAGE_KEY)!);
    localStorage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify([{ id: 'roto', schemaVersion: 3 }, ...stored]));

    const result = loadWorkspace();
    expect(result.documents.map((document) => document.id)).toEqual([good.id]);
    expect(result.report.skipped[0]?.id).toBe('roto');
  });

  it('un almacenamiento vacío arranca sin migrar nada', () => {
    const workspace = new SiteWorkspaceService();
    expect(workspace.migration()?.source).toBe('empty');
    expect(workspace.documents()).toEqual([]);
    expect(localStorage.getItem(LEGACY_BACKUP_KEY)).toBeNull();
  });

  it('un sitio nuevo nace como v7 y nunca escribe la clave anterior', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Nacido en v3', 'maximal');

    expect(workspace.documentById(site.id)?.schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    expect(JSON.parse(localStorage.getItem(DOCUMENT_STORAGE_KEY)!)[0].schemaVersion).toBe(7);
  });
});
