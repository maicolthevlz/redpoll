import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SITE_DOCUMENT_VERSION, addAccordionItem, addTab, allowedChildTypes, canContain, findNodeById,
  movePanel, removePanel, renamePanel, setTabDisabled, updateAccordion, updateTabs,
} from '../dist/index.js';

const tab = (id, label) => ({
  id, type: 'tab', name: label, label,
  children: [{ id: `${id}-p`, type: 'paragraph', name: 'Texto', text: `Contenido de ${label}` }],
});

const item = (id, title) => ({
  id, type: 'accordionItem', name: title, title,
  children: [{ id: `${id}-p`, type: 'paragraph', name: 'Texto', text: `Respuesta de ${title}` }],
});

function documento(nodo) {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 's1', name: 'Sitio', slug: 'sitio', templateId: 'glass',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {}, shell: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    pages: [{
      id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Inicio' },
      sections: [{ id: 'sec1', type: 'section', name: 'seccion', children: [nodo] }],
    }],
  };
}

const conPestanas = () => documento({
  id: 'tabs1', type: 'tabs', name: 'Pestañas', defaultTab: 0,
  children: [tab('t1', 'Resumen'), tab('t2', 'Detalles'), tab('t3', 'Preguntas')],
});

const conAcordeon = () => documento({
  id: 'acc1', type: 'accordion', name: 'Acordeón', multiple: false, firstOpen: true, icon: 'chevron',
  children: [item('a1', 'Primera'), item('a2', 'Segunda')],
});

const nodo = (doc, id) => findNodeById(doc, id).node;

test('una pestaña y un ítem contienen nodos, no un texto suelto', () => {
  const doc = conPestanas();
  const pestana = nodo(doc, 't1');
  assert.equal(pestana.children.length, 1);
  assert.equal(pestana.children[0].type, 'paragraph');
  // Dentro de una pestaña cabe lo mismo que en cualquier otra parte del sitio.
  assert.ok(allowedChildTypes(pestana).includes('container'));
  assert.ok(allowedChildTypes(pestana).includes('collection'));
  assert.equal(canContain(pestana, { id: 'x', type: 'heading', name: 'h', text: 'x', level: 2 }), true);
});

test('añadir una pestaña sólo acepta pestañas, y en el sitio pedido', () => {
  const doc = conPestanas();
  const añadida = addTab(doc, 'tabs1', tab('t4', 'Extra'), 1);
  assert.ok(añadida.ok);
  assert.deepEqual(nodo(añadida.value, 'tabs1').children.map((child) => child.label), ['Resumen', 'Extra', 'Detalles', 'Preguntas']);

  assert.equal(addTab(doc, 'tabs1', item('x', 'No')).ok, false, 'un ítem de acordeón no es una pestaña');
  assert.equal(addTab(doc, 'sec1', tab('t9', 'Nueve')).ok, false, 'una sección no es un grupo de pestañas');
});

test('renombrar cambia la etiqueta y el nombre que ve el editor', () => {
  const doc = conPestanas();
  const renombrada = renamePanel(doc, 't2', '  Condiciones  ');
  assert.ok(renombrada.ok);
  assert.equal(nodo(renombrada.value, 't2').label, 'Condiciones');
  assert.equal(nodo(renombrada.value, 't2').name, 'Condiciones');

  // Un acordeón guarda su etiqueta en `title`, no en `label`.
  const acordeon = renamePanel(conAcordeon(), 'a1', 'Envíos');
  assert.ok(acordeon.ok);
  assert.equal(nodo(acordeon.value, 'a1').title, 'Envíos');

  // Una pestaña sin nombre no se puede pulsar.
  assert.equal(renamePanel(doc, 't2', '   ').ok, false);
});

test('reordenar y quitar paneles, sin dejar el componente vacío', () => {
  const doc = conPestanas();
  const movida = movePanel(doc, 't3', 0);
  assert.ok(movida.ok);
  assert.deepEqual(nodo(movida.value, 'tabs1').children.map((child) => child.id), ['t3', 't1', 't2']);

  const quitada = removePanel(doc, 't2');
  assert.ok(quitada.ok);
  assert.equal(nodo(quitada.value, 'tabs1').children.length, 2);

  const unaSola = documento({ id: 'tabs1', type: 'tabs', name: 'Pestañas', children: [tab('t1', 'Única')] });
  const rechazada = removePanel(unaSola, 't1');
  assert.equal(rechazada.ok, false);
  assert.match(rechazada.error.message, /al menos un panel/);
});

test('la configuración de pestañas se acota a las que existen', () => {
  const doc = conPestanas();
  const fuera = updateTabs(doc, 'tabs1', { defaultTab: 99 });
  assert.ok(fuera.ok);
  assert.equal(nodo(fuera.value, 'tabs1').defaultTab, 2);

  const negativa = updateTabs(doc, 'tabs1', { defaultTab: -5 });
  assert.equal(nodo(negativa.value, 'tabs1').defaultTab, 0);
  // La operación es pura: el documento de partida no cambia.
  assert.equal(nodo(doc, 'tabs1').defaultTab, 0);
});

test('una pestaña se puede deshabilitar sin borrarla', () => {
  const doc = conPestanas();
  const bloqueada = setTabDisabled(doc, 't2', true);
  assert.ok(bloqueada.ok);
  assert.equal(nodo(bloqueada.value, 't2').disabled, true);
  assert.equal(nodo(bloqueada.value, 'tabs1').children.length, 3, 'sigue estando');
});

test('el acordeón guarda su configuración, no lo que está abierto', () => {
  const doc = conAcordeon();
  const cambiado = updateAccordion(doc, 'acc1', { multiple: true, firstOpen: false, icon: 'plus' });
  assert.ok(cambiado.ok);
  const acordeon = nodo(cambiado.value, 'acc1');
  assert.equal(acordeon.multiple, true);
  assert.equal(acordeon.firstOpen, false);
  assert.equal(acordeon.icon, 'plus');
  // No existe ningún campo de «abierto» en el documento: es estado de ejecución.
  assert.equal('open' in acordeon, false);
  assert.equal(acordeon.children.every((child) => !('open' in child)), true);
});

test('añadir un ítem de acordeón rechaza lo que no lo es', () => {
  const doc = conAcordeon();
  const añadido = addAccordionItem(doc, 'acc1', item('a3', 'Tercera'));
  assert.ok(añadido.ok);
  assert.equal(nodo(añadido.value, 'acc1').children.length, 3);
  assert.equal(addAccordionItem(doc, 'acc1', tab('t9', 'No')).ok, false);
});
