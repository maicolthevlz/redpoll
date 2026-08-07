import { allowedChildTypes, nodeChildren } from '@redpoll/site-model';
import type { CardNode, SiteNode } from '@redpoll/site-model';

import { COLLECTION_EXAMPLES, collectionExample, createExampleCollection } from './collection-examples';

let counter = 0;
const testId = () => `n${(counter += 1)}`;
const build = (id: string) => createExampleCollection(collectionExample(id), testId);

function everyNode(node: SiteNode, visit: (node: SiteNode) => void): void {
  visit(node);
  for (const child of nodeChildren(node)) everyNode(child, visit);
}

function textOf(node: SiteNode): string {
  const parts: string[] = [];
  everyNode(node, (entry) => {
    const candidate = entry as { text?: unknown; label?: unknown; alt?: unknown };
    for (const value of [candidate.text, candidate.label, candidate.alt]) {
      if (typeof value === 'string' && value) parts.push(value);
    }
  });
  return parts.join(' | ');
}

describe('Composiciones de ejemplo', () => {
  beforeEach(() => { counter = 0; });

  it('están las siete que pedía el encargo', () => {
    expect(COLLECTION_EXAMPLES.map((example) => example.id)).toEqual([
      'servicios', 'menu', 'equipo', 'productos', 'articulos', 'pricing', 'testimonios',
    ]);
  });

  it('cada una materializa nodos reales, no marcado', () => {
    for (const example of COLLECTION_EXAMPLES) {
      const collection = build(example.id);
      expect(collection.type).toBe('collection');
      expect(collection.children.length).toBeGreaterThanOrEqual(3);
      expect(collection.children.every((child) => child.type === 'card')).toBe(true);
      // Cada tarjeta recuerda de qué preset nació: el inspector lo necesita.
      expect(collection.children.every((child) => (child as CardNode).preset === example.preset)).toBe(true);
    }
  });

  it('respetan la lista blanca de hijos en todo el árbol', () => {
    for (const example of COLLECTION_EXAMPLES) {
      everyNode(build(example.id), (node) => {
        const allowed = allowedChildTypes(node);
        for (const child of nodeChildren(node)) {
          expect(allowed).toContain(child.type);
        }
      });
    }
  });

  it('todos los identificadores son únicos', () => {
    for (const example of COLLECTION_EXAMPLES) {
      counter = 0;
      const ids: string[] = [];
      everyNode(build(example.id), (node) => ids.push(node.id));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('dos inserciones de la misma composición no comparten identificadores', () => {
    const primera: string[] = [];
    const segunda: string[] = [];
    everyNode(build('menu'), (node) => primera.push(node.id));
    everyNode(build('menu'), (node) => segunda.push(node.id));

    expect(primera.some((id) => segunda.includes(id))).toBe(false);
  });

  it('llevan contenido del oficio y no relleno de plantilla', () => {
    const carta = textOf(build('menu'));
    expect(carta).toContain('Croquetas de jamón ibérico');
    expect(carta).toContain('9,50 €');
    expect(carta).not.toMatch(/lorem|ipsum|Plato 1/i);

    const planes = textOf(build('pricing'));
    expect(planes).toContain('19 €/mes');
    expect(planes).toContain('Probar 14 días');
  });

  it('las piezas quedan marcadas con grupos que su colección declara', () => {
    const carta = build('menu');
    const declarados = new Set(carta.filters!.categories.map((category) => category.id));

    for (const card of carta.children as CardNode[]) {
      for (const categoria of card.categories ?? []) {
        expect(declarados.has(categoria)).toBe(true);
      }
    }
    expect((carta.children[0] as CardNode).categories).toEqual(['entrantes']);
  });

  it('una pieza puede estar en dos grupos a la vez', () => {
    const equipo = build('equipo');
    const marina = equipo.children.find((card) => textOf(card).includes('Marina Cela')) as CardNode;

    expect(marina.categories).toEqual(['cocina', 'direccion']);
  });

  it('la carta se filtra con pestañas y buscador; los planes no se filtran', () => {
    const carta = build('menu');
    expect(carta.filters?.mode).toBe('tabs');
    expect(carta.filters?.search).toBe(true);
    expect(carta.filters?.allLabel).toBe('Toda la carta');

    // Tres planes comparables no se recortan: esconder uno rompe la comparación.
    expect(build('pricing').filters).toBeUndefined();
  });

  it('cada composición estrena el reparto que le conviene', () => {
    expect(build('menu').layout).toBe('list');
    expect(build('articulos').layout).toBe('featured');
    expect(build('articulos').featuredCount).toBe(1);
    expect(build('testimonios').layout).toBe('carousel');
    expect(build('equipo').columns).toBe(4);
  });

  it('las imágenes nacen sin asset y con descripción, no con una foto inventada', () => {
    const productos = build('productos');
    let imagenes = 0;
    everyNode(productos, (node) => {
      if (node.type !== 'image') return;
      imagenes += 1;
      expect((node as { assetId?: string | null }).assetId ?? null).toBeNull();
      expect((node as { alt?: string }).alt).toBeTruthy();
    });
    expect(imagenes).toBeGreaterThan(0);
  });

  it('pedir una composición que no existe falla en el sitio, no más tarde', () => {
    expect(() => collectionExample('inexistente')).toThrow();
  });
});
