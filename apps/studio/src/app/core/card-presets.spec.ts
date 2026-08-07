import { canContain, validateSiteDocument } from '@redpoll/site-model';
import type { CollectionNode, SiteNode } from '@redpoll/site-model';

import { CARD_PRESETS, CARD_PRESET_IDS, cardPreset, createAccordionNode, createCardNode, createCollectionNode, createTabsNode } from './card-presets';
import { SiteWorkspaceService } from './site-workspace.service';

describe('Tipos de tarjeta', () => {
  it('declara los catorce tipos, sin identificadores repetidos', () => {
    expect(CARD_PRESETS.length).toBe(14);
    expect(CARD_PRESETS.map((preset) => preset.id)).toEqual([...CARD_PRESET_IDS]);
    expect(new Set(CARD_PRESETS.map((preset) => preset.id)).size).toBe(14);
  });

  it('cada tipo materializa una tarjeta real con sus piezas', () => {
    for (const preset of CARD_PRESETS) {
      const card = createCardNode(preset.id);
      expect({ id: preset.id, type: card.type }).toEqual({ id: preset.id, type: 'card' });
      // Una tarjeta sin piezas sería un hueco con nombre.
      expect(card.children.length).toBe(preset.blocks.length);
      expect(card.children.length).toBeGreaterThanOrEqual(3);
      expect(card.preset).toBe(preset.id);
      expect(card.orientation).toBe(preset.orientation);
      // Cada pieza es un nodo válido que la tarjeta admite dentro.
      expect(card.children.every((child) => canContain(card, child))).toBe(true);
    }
  });

  it('ningún texto largo se repite entre tipos', () => {
    const textos = CARD_PRESETS
      .flatMap((preset) => preset.blocks.map((block) => block.content ?? ''))
      .filter((content) => content.length > 25);
    expect(new Set(textos).size).toBe(textos.length);
  });

  it('las piezas de una tarjeta estrenan identificadores en cada copia', () => {
    const primera = createCardNode('producto');
    const segunda = createCardNode('producto');

    expect(primera.id).not.toBe(segunda.id);
    const ids = [...primera.children.map((child) => child.id), ...segunda.children.map((child) => child.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('una colección nace con tres piezas del mismo tipo y su reparto', () => {
    const collection = createCollectionNode('servicio', 'grid');

    expect(collection.type).toBe('collection');
    expect(collection.layout).toBe('grid');
    expect(collection.columns).toBe(3);
    expect(collection.children.length).toBe(3);
    expect(collection.children.every((card) => card.type === 'card')).toBe(true);
    // Tres piezas equivalentes, no tres copias con el mismo identificador.
    expect(new Set(collection.children.map((card) => card.id)).size).toBe(3);
  });

  it('cardPreset avisa cuando el tipo no existe', () => {
    expect(() => cardPreset('inexistente' as never)).toThrow();
  });
});

describe('Colecciones dentro de un sitio real', () => {
  beforeEach(() => localStorage.clear());

  it('una colección insertada en una sección deja el documento válido y persiste', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Con tarjetas', 'maximal');
    const sectionId = workspace.documentById(site.id)!.pages[0]!.sections[0]!.id;

    workspace.insertNode(site.id, sectionId, createCollectionNode('equipo', 'featured'));

    const document = workspace.documentById(site.id)!;
    expect(validateSiteDocument(document).valid).toBe(true);
    const collection = document.pages[0]!.sections[0]!.children
      .find((child) => child.type === 'collection');
    expect(collection).toBeTruthy();

    // Un workspace nuevo lee de localStorage, como haría una recarga.
    const recargado = new SiteWorkspaceService();
    const guardada = recargado.documentById(site.id)!.pages[0]!.sections[0]!.children
      .find((child) => child.type === 'collection');
    expect(guardada?.children.length).toBe(3);
  });
});

describe('Controles de colección', () => {
  beforeEach(() => localStorage.clear());

  const preparar = () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Colecciones', 'maximal');
    const sectionId = workspace.documentById(site.id)!.pages[0]!.sections[0]!.id;
    workspace.insertNode(site.id, sectionId, createCollectionNode('servicio', 'grid'));
    const collection = workspace.documentById(site.id)!.pages[0]!.sections[0]!.children
      .find((child) => child.type === 'collection')!;
    return { workspace, siteId: site.id, collectionId: collection.id };
  };

  const coleccion = (workspace: SiteWorkspaceService, siteId: string, collectionId: string): CollectionNode =>
    workspace.documentById(siteId)!.pages[0]!.sections[0]!.children
      .find((child) => child.id === collectionId) as CollectionNode;

  it('añade, duplica, reordena y elimina piezas por las operaciones puras', () => {
    const { workspace, siteId, collectionId } = preparar();
    const antes = coleccion(workspace, siteId, collectionId).children;
    expect(antes.length).toBe(3);

    workspace.duplicateCollectionItem(siteId, antes[0]!.id);
    expect(coleccion(workspace, siteId, collectionId).children.length).toBe(4);

    const conCuatro = coleccion(workspace, siteId, collectionId).children;
    workspace.moveCollectionItem(siteId, conCuatro[3]!.id, 0);
    expect(coleccion(workspace, siteId, collectionId).children[0]!.id).toBe(conCuatro[3]!.id);

    workspace.removeCollectionItem(siteId, conCuatro[3]!.id);
    expect(coleccion(workspace, siteId, collectionId).children.length).toBe(3);
    // Los identificadores siguen siendo únicos después de todo el trasiego.
    const ids = coleccion(workspace, siteId, collectionId).children.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cambia entre los cuatro repartos y guarda las columnas', () => {
    const { workspace, siteId, collectionId } = preparar();

    for (const layout of ['list', 'horizontal', 'carousel', 'grid'] as const) {
      workspace.updateCollection(siteId, collectionId, { layout });
      expect(coleccion(workspace, siteId, collectionId).layout).toBe(layout);
    }

    workspace.updateCollection(siteId, collectionId, { columns: 4 });
    expect(coleccion(workspace, siteId, collectionId).columns).toBe(4);
  });

  it('el reparto y las piezas sobreviven a una recarga', () => {
    const { workspace, siteId, collectionId } = preparar();
    workspace.updateCollection(siteId, collectionId, { layout: 'carousel', columns: 2 });
    workspace.duplicateCollectionItem(siteId, coleccion(workspace, siteId, collectionId).children[0]!.id);

    const recargado = new SiteWorkspaceService();
    const guardada = coleccion(recargado, siteId, collectionId);

    expect(guardada.layout).toBe('carousel');
    expect(guardada.columns).toBe(2);
    expect(guardada.children.length).toBe(4);
  });

  it('una colección de una sola pieza no se puede vaciar desde la interfaz', () => {
    const { workspace, siteId, collectionId } = preparar();
    const piezas = coleccion(workspace, siteId, collectionId).children;
    workspace.removeCollectionItem(siteId, piezas[0]!.id);
    workspace.removeCollectionItem(siteId, piezas[1]!.id);

    expect(coleccion(workspace, siteId, collectionId).children.length).toBe(1);
    expect(workspace.removeCollectionItem(siteId, piezas[2]!.id)).toBe(false);
    expect(workspace.lastError()?.message).toContain('al menos una pieza');
  });
});

describe('Pestañas y acordeón en un sitio real', () => {
  beforeEach(() => localStorage.clear());

  const preparar = (nodo: SiteNode) => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Interactivos', 'maximal');
    const sectionId = workspace.documentById(site.id)!.pages[0]!.sections[0]!.id;
    workspace.insertNode(site.id, sectionId, nodo);
    const host = workspace.documentById(site.id)!.pages[0]!.sections[0]!.children
      .find((child) => child.type === nodo.type)!;
    return { workspace, siteId: site.id, hostId: host.id };
  };

  const hostDe = (workspace: SiteWorkspaceService, siteId: string, hostId: string) =>
    workspace.documentById(siteId)!.pages[0]!.sections[0]!.children
      .find((child) => child.id === hostId) as { children: SiteNode[]; defaultTab?: number; multiple?: boolean };

  it('unas pestañas nacen con paneles con contenido y se editan por las operaciones', () => {
    const { workspace, siteId, hostId } = preparar(createTabsNode());
    const paneles = hostDe(workspace, siteId, hostId).children;
    expect(paneles.length).toBe(3);
    expect(paneles.every((panel) => panel.type === 'tab')).toBe(true);
    // El panel contiene nodos, no un texto suelto.
    expect((paneles[0] as { children: SiteNode[] }).children.length).toBeGreaterThan(0);

    workspace.renamePanel(siteId, paneles[0]!.id, 'Condiciones');
    expect((hostDe(workspace, siteId, hostId).children[0] as { label: string }).label).toBe('Condiciones');

    workspace.duplicatePanel(siteId, paneles[0]!.id);
    expect(hostDe(workspace, siteId, hostId).children.length).toBe(4);

    workspace.movePanel(siteId, paneles[2]!.id, 0);
    expect(hostDe(workspace, siteId, hostId).children[0]!.id).toBe(paneles[2]!.id);

    workspace.removePanel(siteId, paneles[2]!.id);
    expect(hostDe(workspace, siteId, hostId).children.length).toBe(3);
  });

  it('la configuración de los dos componentes sobrevive a una recarga', () => {
    const tabs = preparar(createTabsNode());
    tabs.workspace.updateTabs(tabs.siteId, tabs.hostId, { defaultTab: 2 });

    const acordeon = preparar(createAccordionNode());
    acordeon.workspace.updateAccordion(acordeon.siteId, acordeon.hostId, { multiple: true });

    // Un workspace nuevo lee de localStorage, como haría el navegador al recargar.
    const recargado = new SiteWorkspaceService();
    expect(hostDe(recargado, tabs.siteId, tabs.hostId).defaultTab).toBe(2);
    expect(hostDe(recargado, acordeon.siteId, acordeon.hostId).multiple).toBe(true);
    expect(hostDe(recargado, tabs.siteId, tabs.hostId).children.length).toBe(3);
  });

  it('ningún componente se queda sin paneles', () => {
    const { workspace, siteId, hostId } = preparar(createAccordionNode());
    const paneles = hostDe(workspace, siteId, hostId).children;
    workspace.removePanel(siteId, paneles[0]!.id);
    workspace.removePanel(siteId, paneles[1]!.id);

    expect(hostDe(workspace, siteId, hostId).children.length).toBe(1);
    expect(workspace.removePanel(siteId, paneles[2]!.id)).toBe(false);
    expect(workspace.lastError()?.message).toContain('al menos un panel');
  });
});
