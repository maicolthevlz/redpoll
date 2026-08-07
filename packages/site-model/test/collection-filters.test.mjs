import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ALL_CATEGORIES, SITE_DOCUMENT_VERSION, addCollectionCategory, cardSearchText, categoryCounts,
  findNodeById, hasVisibleFilters, moveCollectionCategory, normalizeText, removeCollectionCategory,
  renameCollectionCategory, setCardCategories, updateCollectionFilters, visibleCards,
} from '../dist/index.js';

const plato = (id, nombre, precio, categorias) => ({
  id, type: 'card', name: 'Plato', preset: 'menu',
  ...(categorias ? { categories: categorias } : {}),
  children: [
    { id: `${id}-t`, type: 'heading', name: 'Nombre', text: nombre, level: 3 },
    { id: `${id}-p`, type: 'paragraph', name: 'Precio', text: precio },
  ],
});

const CARTA = [
  plato('c1', 'Croquetas de jamón', '9 €', ['entrantes']),
  plato('c2', 'Pizza de trufa negra', '18 €', ['principales']),
  plato('c3', 'Tarta de queso', '7 €', ['postres']),
  plato('c4', 'Café con leche', '2 €', ['postres', 'bebidas']),
];

function documento(children = CARTA, filters) {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 's1', name: 'Sitio', slug: 'sitio', templateId: 'glass',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {}, shell: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    pages: [{
      id: 'p1', title: 'Carta', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Carta' },
      sections: [{
        id: 'sec1', type: 'section', name: 'carta', children: [
          {
            id: 'col1', type: 'collection', name: 'Carta', layout: 'grid', columns: 3, children,
            ...(filters ? { filters } : {}),
          },
        ],
      }],
    }],
  };
}

const coleccion = (documento) => findNodeById(documento, 'col1').node;
const CON_CATEGORIAS = {
  mode: 'tabs',
  categories: [
    { id: 'entrantes', label: 'Entrantes' },
    { id: 'principales', label: 'Principales' },
    { id: 'postres', label: 'Postres' },
    { id: 'bebidas', label: 'Bebidas' },
  ],
};

// ── Categorías ──────────────────────────────────────────────────────────────

test('crear una categoría estrena la configuración de filtros', () => {
  const resultado = addCollectionCategory(documento(), 'col1', 'Entrantes', 'entrantes');

  assert.equal(resultado.ok, true);
  assert.deepEqual(coleccion(resultado.value).filters.categories, [{ id: 'entrantes', label: 'Entrantes' }]);
});

test('una categoría sin nombre se rechaza con su motivo', () => {
  const resultado = addCollectionCategory(documento(), 'col1', '   ', 'vacia');

  assert.equal(resultado.ok, false);
  assert.equal(resultado.error.code, 'invalid-value');
});

test('dos categorías no comparten identificador', () => {
  const primera = addCollectionCategory(documento(), 'col1', 'Entrantes', 'entrantes');
  const segunda = addCollectionCategory(primera.value, 'col1', 'Otra cosa', 'entrantes');

  assert.equal(segunda.ok, false);
  assert.equal(segunda.error.code, 'duplicate-id');
});

test('renombrar cambia la etiqueta y no el identificador, así que nada queda huérfano', () => {
  const resultado = renameCollectionCategory(documento(CARTA, CON_CATEGORIAS), 'col1', 'entrantes', 'Para empezar');

  const filtros = coleccion(resultado.value).filters;
  assert.equal(filtros.categories[0].label, 'Para empezar');
  assert.equal(filtros.categories[0].id, 'entrantes');
  assert.deepEqual(findNodeById(resultado.value, 'c1').node.categories, ['entrantes']);
});

test('borrar una categoría la quita también de las piezas que la llevaban', () => {
  const resultado = removeCollectionCategory(documento(CARTA, CON_CATEGORIAS), 'col1', 'postres');

  assert.equal(coleccion(resultado.value).filters.categories.length, 3);
  // La tarta sólo era postre: se queda sin categoría, no con una referencia muerta.
  assert.equal(findNodeById(resultado.value, 'c3').node.categories, undefined);
  // El café era postre y bebida: conserva la que sigue existiendo.
  assert.deepEqual(findNodeById(resultado.value, 'c4').node.categories, ['bebidas']);
});

test('reordenar categorías cambia el orden en que se ofrecen', () => {
  const resultado = moveCollectionCategory(documento(CARTA, CON_CATEGORIAS), 'col1', 3, 0);

  assert.deepEqual(
    coleccion(resultado.value).filters.categories.map((categoria) => categoria.id),
    ['bebidas', 'entrantes', 'principales', 'postres'],
  );
});

test('una posición imposible se rechaza en vez de recolocar a ciegas', () => {
  const resultado = moveCollectionCategory(documento(CARTA, CON_CATEGORIAS), 'col1', 0, 9);

  assert.equal(resultado.ok, false);
  assert.equal(resultado.error.code, 'invalid-index');
});

test('una pieza no puede llevar una categoría que su colección no declara', () => {
  const resultado = setCardCategories(documento(CARTA, CON_CATEGORIAS), 'c1', ['vinos']);

  assert.equal(resultado.ok, false);
  assert.equal(resultado.error.code, 'invalid-value');
});

test('marcar una pieza no admite repetidos, y quitar todo no deja lista vacía', () => {
  const marcada = setCardCategories(documento(CARTA, CON_CATEGORIAS), 'c1', ['postres', 'postres']);
  assert.deepEqual(findNodeById(marcada.value, 'c1').node.categories, ['postres']);

  const limpia = setCardCategories(marcada.value, 'c1', []);
  assert.equal(findNodeById(limpia.value, 'c1').node.categories, undefined);
});

test('las operaciones no tocan el documento que reciben', () => {
  const original = documento(CARTA, CON_CATEGORIAS);
  const copia = JSON.parse(JSON.stringify(original));

  removeCollectionCategory(original, 'col1', 'postres');
  setCardCategories(original, 'c1', ['postres']);
  updateCollectionFilters(original, 'col1', { mode: 'chips' });

  assert.deepEqual(original, copia);
});

test('la configuración de filtros se edita por partes', () => {
  const resultado = updateCollectionFilters(documento(CARTA, CON_CATEGORIAS), 'col1', {
    mode: 'chips', search: true, allLabel: '  Toda la carta  ',
  });

  const filtros = coleccion(resultado.value).filters;
  assert.equal(filtros.mode, 'chips');
  assert.equal(filtros.search, true);
  assert.equal(filtros.allLabel, 'Toda la carta');
  assert.equal(filtros.categories.length, 4);
});

// ── Filtrado y búsqueda ─────────────────────────────────────────────────────

test('sin filtros declarados se ven todas las piezas', () => {
  const todas = visibleCards(coleccion(documento()));

  assert.equal(todas.length, 4);
});

test('filtrar por categoría recorta la serie, y una pieza en dos aparece en ambas', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.deepEqual(visibleCards(carta, { category: 'postres' }).map((c) => c.id), ['c3', 'c4']);
  assert.deepEqual(visibleCards(carta, { category: 'bebidas' }).map((c) => c.id), ['c4']);
  assert.equal(visibleCards(carta, { category: ALL_CATEGORIES }).length, 4);
});

test('buscar ignora mayúsculas y acentos', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.deepEqual(visibleCards(carta, { query: 'CAFE' }).map((c) => c.id), ['c4']);
  assert.equal(normalizeText('Café con Leche'), 'cafe con leche');
});

test('buscar por varias palabras sueltas encuentra la pieza aunque no vayan seguidas', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.deepEqual(visibleCards(carta, { query: 'pizza trufa' }).map((c) => c.id), ['c2']);
});

test('la búsqueda mira el texto que la pieza enseña, no el nombre del nodo', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.match(cardSearchText(CARTA[0]), /Croquetas de jamón/);
  assert.match(cardSearchText(CARTA[0]), /9 €/);
  // «Plato» es el nombre del nodo en el editor: buscarlo no devuelve la carta entera.
  assert.equal(visibleCards(carta, { query: 'Plato' }).length, 0);
});

test('categoría y búsqueda se aplican a la vez', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.deepEqual(visibleCards(carta, { category: 'postres', query: 'tarta' }).map((c) => c.id), ['c3']);
  assert.equal(visibleCards(carta, { category: 'entrantes', query: 'tarta' }).length, 0);
});

test('el recuento de cada categoría ya lleva la búsqueda aplicada', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));

  assert.deepEqual(categoryCounts(carta), {
    [ALL_CATEGORIES]: 4, entrantes: 1, principales: 1, postres: 2, bebidas: 1,
  });
  // Con «café» escrito, los chips avisan antes de pulsarlos de dónde no hay nada.
  assert.deepEqual(categoryCounts(carta, 'café'), {
    [ALL_CATEGORIES]: 1, entrantes: 0, principales: 0, postres: 1, bebidas: 1,
  });
});

test('una barra declarada y sin nada que ofrecer no se dibuja', () => {
  assert.equal(hasVisibleFilters(coleccion(documento())), false);
  assert.equal(hasVisibleFilters(coleccion(documento(CARTA, { mode: 'chips', categories: [] }))), false);
  assert.equal(hasVisibleFilters(coleccion(documento(CARTA, { mode: 'none', categories: [], search: true }))), true);
  assert.equal(hasVisibleFilters(coleccion(documento(CARTA, CON_CATEGORIAS))), true);
});

test('lo que el visitante filtra no se guarda en el documento', () => {
  const carta = coleccion(documento(CARTA, CON_CATEGORIAS));
  const antes = JSON.parse(JSON.stringify(carta));

  visibleCards(carta, { category: 'postres', query: 'tarta' });
  categoryCounts(carta, 'tarta');

  assert.deepEqual(carta, antes);
  assert.equal('activeCategory' in carta.filters, false);
});
