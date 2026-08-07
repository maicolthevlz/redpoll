import { TestBed } from '@angular/core/testing';
import type { CollectionNode, SiteNode } from '@redpoll/site-model';

import { NodeRenderer } from './node-renderer';

const plato = (id: string, nombre: string, categorias?: string[]): SiteNode => ({
  id, type: 'card', name: 'Plato', preset: 'menu',
  ...(categorias ? { categories: categorias } : {}),
  children: [{ id: `${id}-t`, type: 'heading', name: 'Nombre', text: nombre, level: 3 }],
} as SiteNode);

const CARTA = [
  plato('c1', 'Croquetas de jamón', ['entrantes']),
  plato('c2', 'Pizza de trufa negra', ['principales']),
  plato('c3', 'Tarta de queso', ['postres']),
  plato('c4', 'Café con leche', ['postres', 'bebidas']),
];

function carta(filters?: CollectionNode['filters'], children = CARTA): CollectionNode {
  return {
    id: 'col1', type: 'collection', name: 'Carta', layout: 'grid', columns: 3,
    children, ...(filters ? { filters } : {}),
  } as CollectionNode;
}

const CATEGORIAS = [
  { id: 'entrantes', label: 'Entrantes' },
  { id: 'principales', label: 'Principales' },
  { id: 'postres', label: 'Postres' },
  { id: 'bebidas', label: 'Bebidas' },
];

function render(node: CollectionNode, mode: 'editor' | 'preview' = 'preview') {
  const fixture = TestBed.createComponent(NodeRenderer);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('mode', mode);
  fixture.detectChanges();
  const element = fixture.nativeElement as HTMLElement;
  const chips = () => [...element.querySelectorAll<HTMLButtonElement>('.filter-options button')];
  const titulos = () => [...element.querySelectorAll('h3')].map((h) => h.textContent?.trim());
  const pulsar = (texto: string) => {
    chips().find((chip) => chip.textContent?.includes(texto))!.click();
    fixture.detectChanges();
  };
  const escribir = (valor: string) => {
    const input = element.querySelector<HTMLInputElement>('.filter-search input')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return { fixture, element, chips, titulos, pulsar, escribir };
}

describe('Filtros de colección', () => {
  it('sin filtros declarados no hay barra y se ve la serie entera', () => {
    const { element, titulos } = render(carta());

    expect(element.querySelector('.collection-filters')).toBeNull();
    expect(titulos().length).toBe(4);
  });

  it('una barra declarada sin categorías ni buscador no se dibuja', () => {
    const { element } = render(carta({ mode: 'chips', categories: [] }));

    expect(element.querySelector('.collection-filters')).toBeNull();
  });

  it('ofrece «Todo» delante de cada categoría, en el orden del documento', () => {
    const { chips } = render(carta({ mode: 'chips', categories: CATEGORIAS }));

    expect(chips().map((chip) => chip.textContent?.trim().split(/\s+/)[0])).toEqual(
      ['Todo', 'Entrantes', 'Principales', 'Postres', 'Bebidas'],
    );
  });

  it('pulsar una categoría recorta la serie y marca el botón', () => {
    const { chips, titulos, pulsar } = render(carta({ mode: 'chips', categories: CATEGORIAS }));

    pulsar('Postres');

    expect(titulos()).toEqual(['Tarta de queso', 'Café con leche']);
    const activo = chips().find((chip) => chip.textContent?.includes('Postres'))!;
    expect(activo.getAttribute('aria-pressed')).toBe('true');
    expect(chips().find((chip) => chip.textContent?.includes('Todo'))!.getAttribute('aria-pressed')).toBe('false');
  });

  it('una pieza en dos categorías aparece en las dos', () => {
    const { titulos, pulsar } = render(carta({ mode: 'chips', categories: CATEGORIAS }));

    pulsar('Bebidas');
    expect(titulos()).toEqual(['Café con leche']);
    pulsar('Postres');
    expect(titulos()).toContain('Café con leche');
  });

  it('volver a «Todo» devuelve la serie completa', () => {
    const { titulos, pulsar } = render(carta({ mode: 'chips', categories: CATEGORIAS }));

    pulsar('Postres');
    pulsar('Todo');

    expect(titulos().length).toBe(4);
  });

  it('cada botón dice cuántas piezas hay detrás', () => {
    const { chips } = render(carta({ mode: 'chips', categories: CATEGORIAS }));

    const cuentas = chips().map((chip) => chip.querySelector('.filter-count')?.textContent?.trim());
    expect(cuentas).toEqual(['4', '1', '1', '2', '1']);
  });

  it('el buscador recorta sin acentos ni mayúsculas, y encuentra por palabras sueltas', () => {
    const { titulos, escribir } = render(carta({ mode: 'chips', categories: CATEGORIAS, search: true }));

    escribir('CAFE');
    expect(titulos()).toEqual(['Café con leche']);

    escribir('pizza trufa');
    expect(titulos()).toEqual(['Pizza de trufa negra']);
  });

  it('categoría y búsqueda se combinan, y las categorías vacías se apagan', () => {
    const { chips, titulos, escribir, pulsar } = render(
      carta({ mode: 'chips', categories: CATEGORIAS, search: true }),
    );

    escribir('tarta');
    // Una categoría sin nada detrás se enseña apagada en vez de desaparecer.
    expect(chips().find((chip) => chip.textContent?.includes('Entrantes'))!.disabled).toBe(true);

    pulsar('Postres');
    expect(titulos()).toEqual(['Tarta de queso']);
  });

  it('cuando nada coincide se explica y se ofrece salir', () => {
    const { element, fixture, titulos, escribir } = render(
      carta({ mode: 'chips', categories: CATEGORIAS, search: true }),
    );

    escribir('solomillo');
    expect(titulos().length).toBe(0);
    const vacio = element.querySelector('.collection-empty')!;
    expect(vacio.getAttribute('role')).toBe('status');

    vacio.querySelector('button')!.click();
    fixture.detectChanges();
    expect(titulos().length).toBe(4);
  });

  it('el modo tabs cambia el aspecto y no la semántica: siguen siendo filtros', () => {
    const { element, chips } = render(carta({ mode: 'tabs', categories: CATEGORIAS }));

    expect(element.querySelector('.collection-filters')!.getAttribute('data-mode')).toBe('tabs');
    // Una pestaña promete cambiar de panel; aquí hay una sola lista que se recorta.
    expect(element.querySelector('[role="tablist"]')).toBeNull();
    expect(chips()[0]!.hasAttribute('aria-pressed')).toBe(true);
  });

  it('el buscador tiene etiqueta aunque no se vea', () => {
    const { element } = render(carta({ mode: 'none', categories: [], search: true }));

    const input = element.querySelector<HTMLInputElement>('.filter-search input')!;
    expect(input.type).toBe('search');
    expect(element.querySelector('.filter-search-label')!.textContent).toContain('Buscar en Carta');
    // Con `mode: none` no hay botones, pero el buscador basta para dibujar la barra.
    expect(element.querySelectorAll('.filter-options button').length).toBe(0);
  });

  it('el filtro se comporta igual en el editor y en el sitio', () => {
    // Este renderer sostiene que editor y vista previa producen el mismo
    // contenido; el filtro no es la excepción.
    const editor = render(carta({ mode: 'chips', categories: CATEGORIAS }), 'editor');
    const sitio = render(carta({ mode: 'chips', categories: CATEGORIAS }), 'preview');
    editor.pulsar('Postres');
    sitio.pulsar('Postres');

    expect(editor.titulos()).toEqual(sitio.titulos());
    expect(editor.element.querySelector('.collection-filter-note')).toBeNull();
  });

  it('filtrar no toca el documento', () => {
    const nodo = carta({ mode: 'chips', categories: CATEGORIAS, search: true });
    const antes = JSON.parse(JSON.stringify(nodo));
    const { pulsar, escribir } = render(nodo);

    pulsar('Postres');
    escribir('tarta');

    expect(JSON.parse(JSON.stringify(nodo))).toEqual(antes);
  });

  it('el reparto en lista sigue emitiendo una lista real, ya filtrada', () => {
    const lista = { ...carta({ mode: 'chips', categories: CATEGORIAS }), layout: 'list' } as CollectionNode;
    const { element, pulsar } = render(lista);

    pulsar('Postres');

    expect(element.querySelector('ul.node-collection')).toBeTruthy();
    expect(element.querySelectorAll('ul.node-collection > li').length).toBe(2);
  });
});
