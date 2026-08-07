import { imageAltAttribute, imageAspectRatio, imageObjectPosition } from '@redpoll/site-model';
import type { ImageNode } from '@redpoll/site-model';

import { SiteWorkspaceService } from './site-workspace.service';

/**
 * Las propiedades nuevas de la imagen no viajan por el puente del canvas
 * anterior, así que su camino —inspector → nodo → guardado → recarga— necesita
 * su propia prueba: si se rompiera, el editor seguiría mostrando el valor y el
 * documento no lo tendría.
 */
describe('Edición de imagen sobre el nodo', () => {
  beforeEach(() => localStorage.clear());

  const imagenDe = (workspace: SiteWorkspaceService, siteId: string): ImageNode => {
    const hero = workspace.documentById(siteId)!.pages[0]!.sections
      .find((section) => section.role === 'hero')!;
    const buscar = (nodes: readonly { id: string; type: string }[]): ImageNode | undefined => {
      for (const node of nodes) {
        if (node.type === 'image') return node as unknown as ImageNode;
        const hijos = (node as { children?: readonly { id: string; type: string }[] }).children ?? [];
        const encontrado = buscar(hijos);
        if (encontrado) return encontrado;
      }
      return undefined;
    };
    return buscar([hero])!;
  };

  it('escribe ajuste, proporción, foco continuo y opacidad en el nodo', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Imágenes', 'maximal');
    const imagen = imagenDe(workspace, site.id);

    workspace.updateImage(site.id, imagen.id, {
      fit: 'fill', ratio: '21:9', focalX: 12.5, focalY: 87.5, opacity: 0.6, maxWidth: 640,
    });

    const escrita = imagenDe(workspace, site.id);
    expect(escrita.fit).toBe('fill');
    expect(escrita.ratio).toBe('21:9');
    expect(escrita.focalX).toBe(12.5);
    expect(escrita.focalY).toBe(87.5);
    expect(escrita.opacity).toBe(0.6);
    expect(escrita.maxWidth).toBe(640);
    // El foco es continuo: no se redondea a los tercios de las nueve posiciones.
    expect(imageObjectPosition(escrita)).toBe('12.5% 87.5%');
    expect(imageAspectRatio(escrita)).toBe('21 / 9');
  });

  it('el pie de foto y la marca decorativa se guardan y persisten tras recargar', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Accesible', 'maximal');
    const imagen = imagenDe(workspace, site.id);

    workspace.updateImage(site.id, imagen.id, { caption: 'Brasa de encina', decorative: true });

    // Un workspace nuevo lee de localStorage, como haría una recarga.
    const recargado = new SiteWorkspaceService();
    const escrita = imagenDe(recargado, site.id);
    expect(escrita.caption).toBe('Brasa de encina');
    expect(escrita.decorative).toBe(true);
    // Decorativa se anuncia con alt vacío, y su descripción anterior no vuelve.
    expect(escrita.alt).toBe('');
    expect(imageAltAttribute(escrita)).toBe('');
  });

  it('un valor imposible se acota en vez de guardarse tal cual', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Límites', 'maximal');
    const imagen = imagenDe(workspace, site.id);

    workspace.updateImage(site.id, imagen.id, { focalX: 999, focalY: -12, opacity: 4, height: 2 });

    const escrita = imagenDe(workspace, site.id);
    expect(escrita.focalX).toBe(100);
    expect(escrita.focalY).toBe(0);
    expect(escrita.opacity).toBe(1);
    expect(escrita.height).toBe(16);
  });

  it('deshacer devuelve la imagen a su estado anterior', () => {
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Historial', 'maximal');
    const imagen = imagenDe(workspace, site.id);
    const antes = imagen.fit;

    workspace.updateImage(site.id, imagen.id, { fit: 'contain' });
    expect(imagenDe(workspace, site.id).fit).toBe('contain');

    workspace.undo();

    expect(imagenDe(workspace, site.id).fit).toBe(antes);
  });
});
