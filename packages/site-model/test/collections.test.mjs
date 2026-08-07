import assert from 'node:assert/strict';
import test from 'node:test';

import {
  COLLECTION_LAYOUTS, SITE_DOCUMENT_VERSION, allowedChildTypes, canContain,
  duplicateCollectionItem, findNodeById, insertCollectionItem, moveCollectionItem,
  removeCollectionItem, updateCollection,
} from '../dist/index.js';

const tarjeta = (id, titulo) => ({
  id, type: 'card', name: 'Tarjeta', preset: 'servicio', orientation: 'vertical', hover: 'lift',
  children: [{ id: `${id}-t`, type: 'heading', name: 'Título', text: titulo, level: 3 }],
});

function documento(children = [tarjeta('c1', 'Uno'), tarjeta('c2', 'Dos'), tarjeta('c3', 'Tres')]) {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 's1', name: 'Sitio', slug: 'sitio', templateId: 'glass',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {}, shell: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    pages: [{
      id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Inicio' },
      sections: [{
        id: 'sec1', type: 'section', name: 'servicios', children: [
          { id: 'col1', type: 'collection', name: 'Servicios', layout: 'grid', columns: 3, children },
        ],
      }],
    }],
  };
}

const coleccionDe = (doc) => findNodeById(doc, 'col1').node;
const titulos = (doc) => coleccionDe(doc).children.map((card) => card.children[0].text);

test('una colección sólo admite piezas equivalentes', () => {
  const doc = documento();
  const coleccion = coleccionDe(doc);
  assert.deepEqual([...allowedChildTypes(coleccion)], ['card']);
  assert.equal(canContain(coleccion, tarjeta('x', 'X')), true);
  // Mezclar un párrafo suelto entre las tarjetas rompería la serie.
  assert.equal(canContain(coleccion, { id: 'p', type: 'paragraph', name: 'p', text: 'x' }), false);
});

test('una tarjeta anida otra tarjeta y una colección corta', () => {
  const card = tarjeta('c1', 'Uno');
  assert.equal(canContain(card, tarjeta('c9', 'Nueve')), true);
  assert.equal(canContain(card, { id: 'col', type: 'collection', name: 'c', layout: 'list', children: [] }), true);
});

test('añadir, duplicar y reordenar piezas conserva identificadores estables', () => {
  const doc = documento();

  const añadida = insertCollectionItem(doc, 'col1', tarjeta('c4', 'Cuatro'), 1);
  assert.ok(añadida.ok);
  assert.deepEqual(titulos(añadida.value), ['Uno', 'Cuatro', 'Dos', 'Tres']);

  const duplicada = duplicateCollectionItem(añadida.value, 'c4', (() => { let n = 0; return () => `nuevo-${n += 1}`; })());
  assert.ok(duplicada.ok);
  assert.deepEqual(titulos(duplicada.value), ['Uno', 'Cuatro', 'Cuatro', 'Dos', 'Tres']);
  const ids = coleccionDe(duplicada.value).children.map((card) => card.id);
  assert.equal(new Set(ids).size, ids.length, 'la copia estrena identificadores');
  assert.ok(ids.includes('c4'), 'y el original conserva el suyo');

  const movida = moveCollectionItem(duplicada.value, 'c4', 0);
  assert.ok(movida.ok);
  assert.equal(coleccionDe(movida.value).children[0].id, 'c4');
});

test('una colección no se queda vacía por accidente', () => {
  const doc = documento();
  const quitada = removeCollectionItem(doc, 'c2');
  assert.ok(quitada.ok);
  assert.deepEqual(titulos(quitada.value), ['Uno', 'Tres']);

  const unaSola = documento([tarjeta('c1', 'Única')]);
  const rechazada = removeCollectionItem(unaSola, 'c1');
  assert.equal(rechazada.ok, false);
  assert.match(rechazada.error.message, /al menos una pieza/);
});

test('el reparto es del conjunto y se acota', () => {
  const doc = documento();

  const enLista = updateCollection(doc, 'col1', { layout: 'list' });
  assert.ok(enLista.ok);
  assert.equal(coleccionDe(enLista.value).layout, 'list');

  // Destacar más piezas de las que hay dejaría el resto vacío.
  const destacadas = updateCollection(doc, 'col1', { layout: 'featured', featuredCount: 99 });
  assert.ok(destacadas.ok);
  assert.equal(coleccionDe(destacadas.value).featuredCount, 3);

  // La operación es pura: el documento de partida no cambia.
  assert.equal(coleccionDe(doc).layout, 'grid');
});

test('las operaciones rechazan lo que no es una colección o una pieza suya', () => {
  const doc = documento();
  assert.equal(insertCollectionItem(doc, 'sec1', tarjeta('x', 'X')).ok, false, 'una sección no es una colección');
  assert.equal(updateCollection(doc, 'fantasma', { layout: 'list' }).ok, false);
  assert.equal(moveCollectionItem(doc, 'sec1', 0).ok, false, 'una sección no es pieza de una colección');
});

test('los cinco repartos están declarados, incluido el que aún no se dibuja', () => {
  assert.deepEqual([...COLLECTION_LAYOUTS], ['list', 'grid', 'horizontal', 'featured', 'carousel']);
});
