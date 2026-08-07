import { missingRoles, siteNavigation, variantContract } from '@redpoll/site-model';

import { createSection } from './document-factory';
import { PAGE_PRESETS, PAGE_PRESET_IDS, pagePreset } from './page-presets';
import { SiteWorkspaceService } from './site-workspace.service';

describe('Tipos de página', () => {
  it('declara los diecisiete tipos, sin identificadores ni direcciones repetidas', () => {
    expect(PAGE_PRESETS.length).toBe(17);
    expect(PAGE_PRESETS.map((preset) => preset.id)).toEqual([...PAGE_PRESET_IDS]);
    expect(new Set(PAGE_PRESETS.map((preset) => preset.id)).size).toBe(17);
    expect(new Set(PAGE_PRESETS.map((preset) => preset.slug)).size).toBe(17);
  });

  it('cada tipo materializa secciones reales, no una miniatura', () => {
    for (const preset of PAGE_PRESETS) {
      expect(preset.sections.length).toBeGreaterThanOrEqual(2);
      for (const seed of preset.sections) {
        const node = createSection(seed);
        expect(node.type).toBe('section');
        // Una sección sin hijos sería un hueco con nombre.
        expect(node.children.length).toBeGreaterThan(0);
      }
    }
  });

  it('cada sección cumple el contrato de la variante que declara', () => {
    for (const preset of PAGE_PRESETS) {
      for (const seed of preset.sections) {
        if (!seed.variant) continue;
        const contract = variantContract(seed.variant);
        expect({ preset: preset.id, variant: seed.variant, contrato: Boolean(contract) })
          .toEqual({ preset: preset.id, variant: seed.variant, contrato: true });
        // La variante pertenece a la familia de sección que la sección declara.
        expect({ preset: preset.id, seccion: seed.type }).toEqual({ preset: preset.id, seccion: contract!.section });
        const roles = (seed.blocks ?? []).map((block) => block.role);
        expect({ preset: preset.id, variant: seed.variant, faltan: missingRoles(seed.variant, roles) })
          .toEqual({ preset: preset.id, variant: seed.variant, faltan: [] });
      }
    }
  });

  it('ningún texto se repite entre tipos: un relleno compartido delata la plantilla', () => {
    const titulos = PAGE_PRESETS.flatMap((preset) => (preset.sections
      .flatMap((seed) => (seed.blocks ?? []).map((block) => block.content))
      .filter((content) => content.length > 25)));
    expect(new Set(titulos).size).toBe(titulos.length);
  });

  it('sólo entran al menú los tipos que un visitante navega', () => {
    expect(pagePreset('servicios').navigation).toBe(true);
    // Un artículo suelto, una landing de campaña o un 404 no son entradas de menú.
    for (const id of ['articulo', 'landing', 'error-404', 'legal', 'producto'] as const) {
      expect({ id, enMenu: pagePreset(id).navigation }).toEqual({ id, enMenu: false });
    }
  });
});

describe('Administración multipágina', () => {
  beforeEach(() => localStorage.clear());

  it('crea una página del tipo elegido con sus secciones ya compuestas', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio multipágina', 'maximal');

    const pageId = workspace.addPage(site.id, 'Servicios', 'servicios');
    const document = workspace.documentById(site.id)!;
    const page = document.pages.find((item) => item.id === pageId)!;

    expect(document.pages.length).toBe(2);
    expect(page.slug).toBe('/servicios');
    expect(page.sections.length).toBe(pagePreset('servicios').sections.length);
    expect(page.sections.every((section) => section.children.length > 0)).toBe(true);
    expect(page.home).toBe(false);
  });

  it('no deja dos páginas en la misma dirección', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio', 'glass');
    workspace.addPage(site.id, 'Servicios', 'servicios');
    const segundo = workspace.addPage(site.id, 'Servicios', 'servicios');

    const slugs = workspace.documentById(site.id)!.pages.map((page) => page.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(workspace.documentById(site.id)!.pages.find((page) => page.id === segundo)!.slug).toBe('/servicios-2');
  });

  it('rechaza una dirección inválida y dice por qué', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio', 'glass');
    const pageId = workspace.addPage(site.id, 'Servicios', 'servicios');
    const homeId = workspace.documentById(site.id)!.pages.find((page) => page.home)!.id;

    expect(workspace.setPageSlug(site.id, pageId, '/contacto')).toBeUndefined();
    expect(workspace.documentById(site.id)!.pages.find((page) => page.id === pageId)!.slug).toBe('/contacto');

    const reservado = workspace.setPageSlug(site.id, pageId, '/editor');
    expect(reservado?.message).toContain('no es una dirección válida');
    const enHome = workspace.setPageSlug(site.id, homeId, '/inicio');
    expect(enHome?.message).toContain('inicio');
    // Tras un rechazo la dirección anterior sigue en pie.
    expect(workspace.documentById(site.id)!.pages.find((page) => page.id === pageId)!.slug).toBe('/contacto');
  });

  it('ocultar del menú no borra la página', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio', 'glass');
    const pageId = workspace.addPage(site.id, 'Aviso legal', 'legal');

    expect(workspace.navigation(site.id).some((entry) => entry.pageId === pageId)).toBe(false);
    workspace.setPageInNavigation(site.id, pageId, true);
    expect(workspace.navigation(site.id).some((entry) => entry.pageId === pageId)).toBe(true);
    workspace.setPageInNavigation(site.id, pageId, false);

    expect(workspace.navigation(site.id).some((entry) => entry.pageId === pageId)).toBe(false);
    expect(workspace.documentById(site.id)!.pages.some((page) => page.id === pageId)).toBe(true);
  });

  it('el sitio multipágina sobrevive a una recarga', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio de prueba', 'maximal');
    workspace.addPage(site.id, 'Servicios', 'servicios');
    workspace.addPage(site.id, 'Nosotros', 'nosotros');
    workspace.addPage(site.id, 'Contacto', 'contacto');
    const errorPageId = workspace.addPage(site.id, 'Página no encontrada', 'error-404');
    const esperado = workspace.documentById(site.id)!.pages.map((page) => `${page.title}${page.slug}`);

    // Un workspace nuevo lee lo guardado, como haría el navegador al recargar.
    const recargado = new SiteWorkspaceService();
    const document = recargado.documentById(site.id)!;

    expect(document.pages.map((page) => `${page.title}${page.slug}`)).toEqual(esperado);
    expect(document.pages.length).toBe(5);
    expect(document.pages.filter((page) => page.home).length).toBe(1);
    expect(siteNavigation(document).map((entry) => entry.label)).toEqual(['Inicio', 'Servicios', 'Nosotros', 'Contacto']);
    expect(document.pages.find((page) => page.id === errorPageId)!.sections.length).toBeGreaterThan(0);
  });
});
