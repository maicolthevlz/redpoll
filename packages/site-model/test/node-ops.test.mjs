import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_NODE_DEPTH,
  SITE_DOCUMENT_VERSION,
  allowedChildTypes,
  canContain,
  columnCountOf,
  ratioParts,
  canMove,
  deleteNode,
  duplicateNode,
  findNodeById,
  findPageContainingNode,
  findParent,
  getNodeDepth,
  getNodePath,
  insertAfter,
  insertBefore,
  insertChild,
  moveNode,
  replaceNode,
  updateNodeContent,
  updateNodeStyle,
  updatePage,
  updateShell,
  updateTheme,
  validateSiteDocument,
} from '../dist/index.js';

const THEME = {
  primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f',
  font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'airy',
};

const heading = (id, text) => ({ id, type: 'heading', name: 'Título', text, level: 2 });
const paragraph = (id, text) => ({ id, type: 'paragraph', name: 'Texto', text });

/** Documento mínimo: una página con una sección que contiene un contenedor. */
function doc() {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'site', name: 'Sitio', slug: 'sitio', templateId: 'maximal',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: THEME,
    shell: { header: { id: 'header', type: 'row', name: 'Header', children: [heading('brand', 'Marca')] } },
    pages: [{
      id: 'page', title: 'Inicio', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Inicio', order: 0 },
      sections: [{
        id: 'sec', type: 'section', name: 'Sección',
        children: [{
          id: 'box', type: 'container', name: 'Contenido',
          children: [heading('h1', 'Hola'), paragraph('p1', 'Mundo')],
        }],
      }],
    }],
    assets: [], settings: { locale: 'es', navigationFromPages: true },
  };
}

const unwrap = (result) => { assert.ok(result.ok, result.ok ? '' : result.error.message); return result.value; };

// ── Consulta ────────────────────────────────────────────────────────────────

test('localiza un nodo con su padre, índice, página, ruta y profundidad', () => {
  const found = findNodeById(doc(), 'p1');
  assert.equal(found.node.text, 'Mundo');
  assert.equal(found.parent.id, 'box');
  assert.equal(found.index, 1);
  assert.equal(found.page.id, 'page');
  assert.deepEqual(found.path, ['sec', 'box', 'p1']);
  assert.equal(found.depth, 3);
});

test('encuentra nodos del shell y los distingue de los de página', () => {
  const found = findNodeById(doc(), 'brand');
  assert.equal(found.shellSlot, 'header');
  assert.equal(found.page, undefined);
  assert.equal(findPageContainingNode(doc(), 'brand'), undefined);
  assert.equal(findPageContainingNode(doc(), 'h1').id, 'page');
});

test('expone padre, ruta y profundidad como funciones sueltas', () => {
  assert.equal(findParent(doc(), 'h1').id, 'box');
  assert.deepEqual(getNodePath(doc(), 'h1'), ['sec', 'box', 'h1']);
  assert.equal(getNodeDepth(doc(), 'sec'), 1);
  assert.equal(findNodeById(doc(), 'no-existe'), undefined);
});

test('las reglas de contención impiden estructuras imposibles', () => {
  const document = doc();
  const box = findNodeById(document, 'box').node;
  const title = findNodeById(document, 'h1').node;
  const columns = { id: 'cols', type: 'columns', name: 'Columnas', children: [] };
  const column = { id: 'col', type: 'column', name: 'Columna', children: [] };

  assert.equal(canContain(box, title), true);
  // Un nodo de contenido es hoja.
  assert.equal(canContain(title, paragraph('x', 'x')), false);
  // Una sección sólo vive en la raíz de una página.
  assert.equal(canContain(box, { id: 's2', type: 'section', name: 's', children: [] }), false);
  assert.equal(canContain(columns, column), true);
  assert.equal(canContain(columns, title), false);
  assert.equal(canContain(box, column), false);
});

// ── Inmutabilidad ───────────────────────────────────────────────────────────

test('ninguna mutación altera el documento original', () => {
  const original = doc();
  const snapshot = JSON.stringify(original);

  unwrap(updateNodeContent(original, 'h1', { text: 'Cambiado' }));
  unwrap(insertChild(original, 'box', heading('nuevo', 'Nuevo')));
  unwrap(deleteNode(original, 'p1'));
  unwrap(moveNode(original, 'p1', 'box', 0));

  assert.equal(JSON.stringify(original), snapshot);
});

// ── Mutación ────────────────────────────────────────────────────────────────

test('actualiza contenido sin poder cambiar id, tipo ni hijos', () => {
  const next = unwrap(updateNodeContent(doc(), 'h1', { text: 'Nuevo', id: 'otro', type: 'paragraph', children: [] }));
  const node = findNodeById(next, 'h1').node;
  assert.equal(node.text, 'Nuevo');
  assert.equal(node.id, 'h1');
  assert.equal(node.type, 'heading');
});

test('actualiza el estilo de un nodo', () => {
  const style = { align: 'center', spacing: { paddingBlock: { mode: 'custom', value: 40, unit: 'px' } } };
  const next = unwrap(updateNodeStyle(doc(), 'h1', style));
  assert.deepEqual(findNodeById(next, 'h1').node.style.spacing.paddingBlock, { mode: 'custom', value: 40, unit: 'px' });
});

test('inserta como hijo, antes y después de un hermano', () => {
  let next = unwrap(insertChild(doc(), 'box', heading('a', 'A')));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['h1', 'p1', 'a']);

  next = unwrap(insertBefore(next, 'p1', heading('b', 'B')));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['h1', 'b', 'p1', 'a']);

  next = unwrap(insertAfter(next, 'h1', heading('c', 'C')));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['h1', 'c', 'b', 'p1', 'a']);
});

test('rechaza insertar un identificador ya usado', () => {
  const result = insertChild(doc(), 'box', heading('h1', 'Duplicado'));
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'duplicate-id');
});

test('rechaza un hijo incompatible y una posición fuera de rango', () => {
  const incompatible = insertChild(doc(), 'h1', paragraph('x', 'x'));
  assert.equal(incompatible.error.code, 'invalid-child');
  const outOfRange = insertChild(doc(), 'box', heading('y', 'Y'), 9);
  assert.equal(outOfRange.error.code, 'invalid-index');
});

test('impide superar la profundidad máxima', () => {
  let document = doc();
  let parent = 'box';
  for (let level = 0; level < MAX_NODE_DEPTH; level += 1) {
    const id = `n${level}`;
    const result = insertChild(document, parent, { id, type: 'container', name: 'c', children: [] });
    if (!result.ok) {
      assert.equal(result.error.code, 'depth-exceeded');
      return;
    }
    document = result.value;
    parent = id;
  }
  assert.fail('debería haberse detenido al superar la profundidad');
});

test('reordena dentro del mismo padre y respeta el corrimiento de índices', () => {
  const next = unwrap(moveNode(doc(), 'h1', 'box', 2));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['p1', 'h1']);
});

test('mueve a otro padre válido', () => {
  const withBox = unwrap(insertChild(doc(), 'sec', { id: 'box2', type: 'container', name: 'Otro', children: [] }));
  const next = unwrap(moveNode(withBox, 'p1', 'box2', 0));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['h1']);
  assert.deepEqual(findNodeById(next, 'box2').node.children.map((n) => n.id), ['p1']);
});

test('impide mover un elemento dentro de sí mismo', () => {
  const result = moveNode(doc(), 'box', 'box', 0);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'cycle');
  assert.match(result.error.message, /dentro de sí mismo/);
});

test('canMove explica por qué un movimiento no procede', () => {
  assert.equal(canMove(doc(), 'h1', 'box', 0).ok, true);
  assert.equal(canMove(doc(), 'h1', 'p1', 0).error.code, 'invalid-child');
  assert.equal(canMove(doc(), 'no-existe', 'box', 0).error.code, 'not-found');
  assert.equal(canMove(doc(), 'h1', 'box', 99).error.code, 'invalid-index');
});

test('elimina un subárbol completo', () => {
  const next = unwrap(deleteNode(doc(), 'box'));
  assert.equal(findNodeById(next, 'box'), undefined);
  assert.equal(findNodeById(next, 'h1'), undefined);
  assert.deepEqual(findNodeById(next, 'sec').node.children, []);
});

test('elimina una sección y una pieza del shell', () => {
  assert.equal(unwrap(deleteNode(doc(), 'sec')).pages[0].sections.length, 0);
  assert.equal(unwrap(deleteNode(doc(), 'header')).shell.header, undefined);
});

test('duplica un subárbol con identificadores nuevos', () => {
  let counter = 0;
  const next = unwrap(duplicateNode(doc(), 'box', () => `copia-${counter += 1}`));
  const children = findNodeById(next, 'sec').node.children;
  assert.equal(children.length, 2);
  assert.equal(children[1].id, 'copia-1');
  // Los descendientes también reciben identificadores propios.
  assert.deepEqual(children[1].children.map((n) => n.id), ['copia-2', 'copia-3']);
  assert.equal(children[1].children[0].text, 'Hola');
  assert.equal(validateSiteDocument(next).valid, true);
});

test('reemplaza un nodo conservando su posición', () => {
  const next = unwrap(replaceNode(doc(), 'h1', heading('h2', 'Reemplazado')));
  assert.deepEqual(findNodeById(next, 'box').node.children.map((n) => n.id), ['h2', 'p1']);
});

test('actualiza página, shell y tema', () => {
  const page = unwrap(updatePage(doc(), 'page', { title: 'Portada', slug: '/portada' }));
  assert.equal(page.pages[0].title, 'Portada');
  assert.equal(page.pages[0].sections.length, 1, 'las secciones no se tocan');

  const shell = unwrap(updateShell(doc(), 'footer', { id: 'foot', type: 'stack', name: 'Footer', children: [] }));
  assert.equal(shell.shell.footer.id, 'foot');

  const theme = unwrap(updateTheme(doc(), { ...THEME, primary: '#000000' }));
  assert.equal(theme.theme.primary, '#000000');
});

test('un documento sigue siendo válido después de una cadena de operaciones', () => {
  let document = doc();
  document = unwrap(insertChild(document, 'box', heading('extra', 'Extra')));
  document = unwrap(moveNode(document, 'extra', 'box', 0));
  document = unwrap(updateNodeContent(document, 'extra', { text: 'Editado' }));
  document = unwrap(duplicateNode(document, 'extra', () => 'extra-copia'));
  document = unwrap(deleteNode(document, 'p1'));

  assert.equal(validateSiteDocument(document).valid, true);
  assert.deepEqual(findNodeById(document, 'box').node.children.map((n) => n.id), ['extra', 'extra-copia', 'h1']);
  assert.equal(findNodeById(document, 'extra').node.text, 'Editado');
});

test('un error no deja el documento a medias', () => {
  const document = doc();
  const before = JSON.stringify(document);
  const result = insertChild(document, 'box', heading('h1', 'Duplicado'));
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(document), before);
});

// ── Reglas de anidamiento de layouts (Bloque 03) ────────────────────────────

const layoutNode = (id, type, extra = {}) => ({ id, type, name: type, children: [], ...extra });

test('las reglas de anidamiento aceptan las composiciones previstas', () => {
  const section = layoutNode('s', 'section');
  const container = layoutNode('c', 'container', { width: 'contained' });
  const stack = layoutNode('st', 'stack', { direction: 'vertical' });
  const grid = layoutNode('g', 'grid', { columns: { mobile: 1, tablet: 2, desktop: 3 } });
  const columns = layoutNode('cols', 'columns', { ratio: '60-40' });
  const column = layoutNode('col', 'column');
  const card = layoutNode('card', 'card');

  assert.equal(canContain(section, container), true);
  assert.equal(canContain(section, grid), true);
  assert.equal(canContain(container, stack), true);
  assert.equal(canContain(container, columns), true);
  assert.equal(canContain(columns, column), true);
  assert.equal(canContain(column, stack), true);
  assert.equal(canContain(column, heading('h', 'x')), true);
  assert.equal(canContain(grid, card), true);
  assert.equal(canContain(stack, card), true);
});

test('las reglas rechazan las composiciones imposibles', () => {
  const section = layoutNode('s', 'section');
  const columns = layoutNode('cols', 'columns');
  const column = layoutNode('col', 'column');
  const grid = layoutNode('g', 'grid');

  // Section dentro de Section.
  assert.equal(canContain(section, layoutNode('s2', 'section')), false);
  // Column fuera de Columns.
  assert.equal(canContain(section, column), false);
  assert.equal(canContain(grid, column), false);
  // Contenido directo dentro de Columns.
  assert.equal(canContain(columns, heading('h', 'x')), false);
  assert.equal(canContain(columns, layoutNode('c', 'container')), false);
  // Una rejilla dentro de otra rejilla.
  assert.equal(canContain(grid, layoutNode('g2', 'grid')), false);
  // Una hoja no acepta hijos.
  assert.equal(canContain(heading('h', 'x'), heading('h2', 'y')), false);
});

test('allowedChildTypes ofrece sólo lo válido para cada contenedor', () => {
  assert.deepEqual(allowedChildTypes(layoutNode('cols', 'columns')), ['column']);
  assert.ok(allowedChildTypes(layoutNode('col', 'column')).includes('grid'));
  assert.equal(allowedChildTypes(heading('h', 'x')).length, 0);
});

test('node-ops construye una composición completa de layouts', () => {
  let document = doc();
  document = unwrap(insertChild(document, 'sec', layoutNode('cols', 'columns', { ratio: '60-40' })));
  document = unwrap(insertChild(document, 'cols', layoutNode('colA', 'column')));
  document = unwrap(insertChild(document, 'cols', layoutNode('colB', 'column')));
  document = unwrap(insertChild(document, 'colA', layoutNode('stk', 'stack', { direction: 'vertical' })));
  document = unwrap(insertChild(document, 'stk', heading('t', 'Título')));
  document = unwrap(insertChild(document, 'colB', { id: 'img', type: 'image', name: 'Imagen', assetId: null, alt: '' }));

  assert.equal(validateSiteDocument(document).valid, true);
  assert.deepEqual(findNodeById(document, 'cols').node.children.map((n) => n.id), ['colA', 'colB']);
  assert.equal(findNodeById(document, 't').depth, 5, 'sec → cols → colA → stk → t');
});

test('mueve contenido entre columnas conservando el resto del árbol', () => {
  let document = doc();
  document = unwrap(insertChild(document, 'sec', layoutNode('cols', 'columns')));
  document = unwrap(insertChild(document, 'cols', layoutNode('colA', 'column')));
  document = unwrap(insertChild(document, 'cols', layoutNode('colB', 'column')));
  document = unwrap(insertChild(document, 'colA', heading('mover', 'Muevo')));

  document = unwrap(moveNode(document, 'mover', 'colB', 0));
  assert.deepEqual(findNodeById(document, 'colA').node.children, []);
  assert.deepEqual(findNodeById(document, 'colB').node.children.map((n) => n.id), ['mover']);
  // El resto del documento no se tocó.
  assert.equal(findNodeById(document, 'h1').node.text, 'Hola');
});

test('duplica una composición de layout completa con ids nuevos', () => {
  let document = doc();
  document = unwrap(insertChild(document, 'sec', layoutNode('cols', 'columns', { ratio: '50-50' })));
  document = unwrap(insertChild(document, 'cols', layoutNode('colA', 'column')));
  document = unwrap(insertChild(document, 'colA', heading('dentro', 'Dentro')));

  let counter = 0;
  document = unwrap(duplicateNode(document, 'cols', () => `dup-${counter += 1}`));
  const copy = findNodeById(document, 'dup-1').node;
  assert.equal(copy.type, 'columns');
  assert.equal(copy.ratio, '50-50');
  assert.equal(copy.children[0].children[0].text, 'Dentro');
  assert.equal(validateSiteDocument(document).valid, true);
});

test('las proporciones cerradas describen su reparto', () => {
  assert.equal(columnCountOf('60-40'), 2);
  assert.equal(columnCountOf('33-33-33'), 3);
  assert.equal(columnCountOf('25-25-25-25'), 4);
  assert.deepEqual(ratioParts('70-30'), [70, 30]);
  assert.deepEqual(ratioParts('50-25-25'), [50, 25, 25]);
});
