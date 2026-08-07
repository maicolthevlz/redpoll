import { SiteWorkspaceService } from './site-workspace.service';

/**
 * Saber dónde se usa un medio es lo que separa borrar de romper: sin la lista,
 * eliminar un asset deja huecos en páginas que el usuario no tenía abiertas.
 */
describe('Usos de un medio', () => {
  beforeEach(() => localStorage.clear());

  it('encuentra el medio de la plantilla en la página que lo dibuja', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Fuego y Sal', 'maximal');

    const usos = workspace.usesOfAsset('builtin:fuego-y-sal:hero-food');

    expect(usos.length).toBeGreaterThan(0);
    expect(usos[0]!.siteId).toBe(site.id);
    expect(usos[0]!.pageTitle).toBe('Inicio');
    expect(usos.every((uso) => uso.nodeId.length > 0)).toBe(true);
  });

  it('cuenta los usos de todos los sitios, no sólo del abierto', () => {
    const workspace = new SiteWorkspaceService();
    workspace.create('Primero', 'maximal');
    workspace.create('Segundo', 'maximal');

    const usos = workspace.usesOfAsset('builtin:fuego-y-sal:hero-food');
    const sitios = new Set(usos.map((uso) => uso.siteId));

    expect(sitios.size).toBe(2);
  });

  it('un medio que nadie usa devuelve una lista vacía', () => {
    const workspace = new SiteWorkspaceService();
    workspace.create('Sitio', 'maximal');

    expect(workspace.usesOfAsset('inexistente')).toEqual([]);
  });

  it('sigue encontrando el medio después de duplicar la página que lo contiene', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Duplicados', 'maximal');
    const antes = workspace.usesOfAsset('builtin:fuego-y-sal:hero-food').length;

    workspace.duplicatePage(site.id, workspace.documentById(site.id)!.pages[0]!.id);

    // La copia tiene nodos nuevos, pero apunta al mismo medio: son dos usos.
    expect(workspace.usesOfAsset('builtin:fuego-y-sal:hero-food').length).toBe(antes * 2);
  });
});
