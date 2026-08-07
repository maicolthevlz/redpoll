import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SITE_DOCUMENT_VERSION, brokenLinks, deletePage, isValidSlug, normalizeSlug, pageBySlug, reorderPages,
  resolveLink, setHomePage, setPageNavigation, setPageSlug, siteNavigation, slugify, uniquePageSlug,
} from '../dist/index.js';

function page(id, title, slug, extra = {}) {
  return {
    id,
    title,
    slug,
    home: false,
    order: 0,
    navigation: { visible: true, label: title },
    sections: [],
    ...extra,
  };
}

function document(pages) {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'sitio',
    name: 'Sitio',
    slug: 'sitio',
    templateId: 'glass',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {},
    shell: {},
    pages,
    assets: [],
    settings: { locale: 'es', navigationFromPages: true },
  };
}

const HOME = page('p1', 'Inicio', '/', { home: true, order: 0 });

test('un slug se escribe en minúsculas, sin acentos y sin reservados', () => {
  assert.equal(slugify('Sección de Precios'), 'seccion-de-precios');
  assert.equal(normalizeSlug('//Nosotros//'), '/nosotros');
  assert.equal(normalizeSlug(''), '/');
  assert.ok(isValidSlug('/'));
  assert.ok(isValidSlug('/servicios'));
  assert.ok(isValidSlug('/blog/primer-articulo'));
  assert.ok(!isValidSlug('servicios'), 'sin barra inicial no vale');
  assert.ok(!isValidSlug('/Servicios'), 'las mayúsculas no valen');
  assert.ok(!isValidSlug('/con espacio'));
  assert.ok(!isValidSlug('/editor'), 'los reservados del producto no valen');
});

test('el slug de una página nueva no pisa a otra', () => {
  const doc = document([HOME, page('p2', 'Servicios', '/servicios')]);
  assert.equal(uniquePageSlug(doc, '/servicios'), '/servicios-2');
  assert.equal(uniquePageSlug(doc, '/servicios', 'p2'), '/servicios', 'ignorarse a sí misma no cuenta como choque');
  assert.equal(uniquePageSlug(doc, '/contacto'), '/contacto');
});

test('cambiar el slug valida forma, unicidad y respeta la home', () => {
  const doc = document([HOME, page('p2', 'Servicios', '/servicios'), page('p3', 'Contacto', '/contacto')]);

  const ok = setPageSlug(doc, 'p2', 'Qué hacemos');
  assert.ok(ok.ok);
  assert.equal(ok.value.pages[1].slug, '/que-hacemos');

  assert.equal(setPageSlug(doc, 'p2', '/contacto').ok, false, 'no puede pisar otro slug');
  assert.equal(setPageSlug(doc, 'p1', '/inicio').ok, false, 'la home vive en «/»');
  assert.equal(setPageSlug(doc, 'p2', '/').ok, false, 'sólo la home vive en «/»');
  assert.equal(setPageSlug(doc, 'p2', '/editor').ok, false, 'reservado del producto');
  assert.equal(setPageSlug(doc, 'nope', '/x').ok, false);
  // La operación es pura: el documento de partida no se toca.
  assert.equal(doc.pages[1].slug, '/servicios');
});

test('el menú se deriva de las páginas visibles y de su orden', () => {
  const doc = document([
    HOME,
    page('p2', 'Servicios', '/servicios', { order: 1 }),
    page('p3', 'Aviso legal', '/aviso-legal', { order: 2, navigation: { visible: false, label: 'Aviso legal' } }),
  ]);

  assert.deepEqual(siteNavigation(doc).map((entry) => entry.label), ['Inicio', 'Servicios']);

  const oculta = setPageNavigation(doc, 'p2', { visible: false });
  assert.ok(oculta.ok);
  assert.deepEqual(siteNavigation(oculta.value).map((entry) => entry.label), ['Inicio']);
  // Ocultar no despublica: la página sigue estando y sigue siendo alcanzable.
  assert.equal(oculta.value.pages.length, 3);
  assert.equal(pageBySlug(oculta.value, '/servicios')?.id, 'p2');
});

test('reordenar páginas reordena el menú', () => {
  const doc = document([HOME, page('p2', 'Servicios', '/servicios', { order: 1 }), page('p3', 'Blog', '/blog', { order: 2 })]);
  const movido = reorderPages(doc, 2, 1);
  assert.ok(movido.ok);
  assert.deepEqual(siteNavigation(movido.value).map((entry) => entry.label), ['Inicio', 'Blog', 'Servicios']);
});

test('un sitio no se queda sin páginas ni sin inicio', () => {
  assert.equal(deletePage(document([HOME]), 'p1').ok, false, 'la única página no se borra');

  const doc = document([HOME, page('p2', 'Servicios', '/servicios')]);
  const sinHome = deletePage(doc, 'p1');
  assert.ok(sinHome.ok);
  assert.equal(sinHome.value.pages.length, 1);
  assert.ok(sinHome.value.pages[0].home, 'la que queda hereda el inicio');
});

test('sólo hay una home y siempre vive en la raíz', () => {
  const doc = document([HOME, page('p2', 'Servicios', '/servicios')]);
  const cambiada = setHomePage(doc, 'p2');
  assert.ok(cambiada.ok);
  assert.deepEqual(cambiada.value.pages.map((item) => item.home), [false, true]);
});

test('avisa de los enlaces que no llevan a ninguna página', () => {
  const boton = (id, link) => ({ id, type: 'button', label: 'Ir', link, emphasis: 'primary' });
  const doc = document([
    { ...HOME, sections: [{
      id: 's1', type: 'section', anchor: 'reservas', children: [
        boton('b1', { kind: 'page', pageId: 'p2' }),
        boton('b2', { kind: 'page', pageId: 'fantasma' }),
        boton('b3', { kind: 'anchor', anchor: 'reservas' }),
        boton('b4', { kind: 'anchor', anchor: 'no-existe' }),
        boton('b5', { kind: 'external', href: 'https://ejemplo.com' }),
        boton('b6', { kind: 'external', href: '/servicios' }),
        boton('b7', { kind: 'external', href: '/pagina-que-no-existe' }),
        boton('b8', { kind: 'none' }),
      ],
    }] },
    page('p2', 'Servicios', '/servicios'),
  ]);

  const rotos = brokenLinks(doc);
  assert.deepEqual(rotos.map((link) => link.nodeId).sort(), ['b2', 'b4', 'b7']);
  assert.equal(rotos.find((link) => link.nodeId === 'b2').reason, 'no-page');
  assert.equal(rotos.find((link) => link.nodeId === 'b4').reason, 'no-anchor');
  // Un `/algo` escrito a mano llega marcado como externo desde el modelo
  // anterior; si ninguna página lo sirve, está roto igual.
  assert.equal(rotos.find((link) => link.nodeId === 'b7').reason, 'no-page');
});

test('un enlace se resuelve contra el documento antes de dibujarse', () => {
  const doc = document([HOME, page('p2', 'Servicios', '/servicios')]);

  assert.deepEqual(resolveLink(doc, { kind: 'page', pageId: 'p2' }), { kind: 'page', href: '/servicios', pageId: 'p2', newTab: false });
  assert.equal(resolveLink(doc, { kind: 'page', pageId: 'fantasma' }).kind, 'none', 'un destino que no existe no se dibuja como enlace');
  assert.equal(resolveLink(doc, { kind: 'anchor', anchor: '#precios' }).href, '#precios');
  assert.equal(resolveLink(doc, { kind: 'external', href: 'https://ejemplo.com', newTab: true }).newTab, true);
  // Un `/servicios` heredado se reconoce como página del sitio, no como externo.
  assert.equal(resolveLink(doc, { kind: 'external', href: '/servicios' }).kind, 'page');
  assert.equal(resolveLink(doc, undefined).kind, 'none');
});
