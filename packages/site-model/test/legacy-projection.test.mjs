import assert from 'node:assert/strict';
import test from 'node:test';

import {
  applyLegacyBlockPatch,
  createSectionNode,
  findNodeById,
  migrateToSiteDocument,
  projectLegacyCanvas,
  sectionContainerId,
  validateSiteDocument,
} from '../dist/index.js';

/**
 * La proyección al canvas y sus bindings.
 *
 * Lo que estas pruebas fijan es la propiedad que hace posible el puente: un
 * bloque proyectado se puede editar y el resultado vuelve a proyectarse igual,
 * sin que ningún valor se degrade por el camino. Si esa ida y vuelta se rompe,
 * el usuario pierde trabajo en el segundo guardado.
 */

const THEME = {
  primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f',
  font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'airy',
};

const blockStyle = (extra = {}) => ({
  alignment: 'left', textColor: '', backgroundColor: '', size: 'medium', padding: 16, margin: 8,
  border: false, radius: 12, width: 'full', link: '#', alt: '', bold: false, italic: false,
  imageFit: 'cover', imagePosition: 'center', imageAspectRatio: '16:9', imageShadow: 'none',
  ...extra,
});

function legacySite(blocks, sectionExtra = {}) {
  return {
    id: 'site-1', name: 'Fuego y Sal', schemaVersion: 6, templateId: 'maximal', theme: THEME,
    homePageId: 'page-1', updatedAt: '2026-08-01T10:00:00.000Z',
    pages: [{
      id: 'page-1', name: 'Inicio', slug: '/',
      sections: [{ id: 'sec-1', name: 'Hero', type: 'hero', variant: 'hero-restaurant', ...sectionExtra, blocks }],
    }],
  };
}

const project = (site) => projectLegacyCanvas(migrateToSiteDocument(site).document);
const firstSection = (projection) => projection.site.pages[0].sections[0];
const nodeOf = (document, id) => findNodeById(document, id)?.node;

let counter = 0;
const nextId = () => `new-${counter++}`;

// ── Ida y vuelta ────────────────────────────────────────────────────────────

test('el bloque proyectado conserva tipo, contenido y papel del original', () => {
  const site = legacySite([
    { id: 'b-1', type: 'heading', content: 'Sabor que se siente', style: blockStyle({ bold: true }), role: 'title' },
    { id: 'b-2', type: 'text', content: 'Producto local.', style: blockStyle() },
    { id: 'b-3', type: 'badge', content: 'NUEVO', style: blockStyle() },
    { id: 'b-4', type: 'list', content: 'Uno\nDos', style: blockStyle() },
    { id: 'b-5', type: 'icon', content: '✦', style: blockStyle() },
  ]);
  const blocks = firstSection(project(site)).blocks;
  assert.deepEqual(blocks.map((block) => block.type), ['heading', 'text', 'badge', 'list', 'icon']);
  assert.deepEqual(blocks.map((block) => block.content), ['Sabor que se siente', 'Producto local.', 'NUEVO', 'Uno\nDos', '✦']);
  assert.equal(blocks[0].role, 'title');
});

test('el identificador del bloque es el del nodo que lo ancla', () => {
  const site = legacySite([{ id: 'b-1', type: 'heading', content: 'Título', style: blockStyle() }]);
  const projection = project(site);
  const block = firstSection(projection).blocks[0];
  assert.equal(block.id, 'b-1');
  assert.equal(projection.blocks.get('b-1').nodeId, 'b-1');
});

test('separador y espaciador no se confunden al volver', () => {
  const site = legacySite([
    { id: 'b-1', type: 'divider', content: '', style: blockStyle() },
    { id: 'b-2', type: 'spacer', content: '', style: blockStyle() },
  ]);
  assert.deepEqual(firstSection(project(site)).blocks.map((block) => block.type), ['divider', 'spacer']);
});

test('la sección conserva tipo, variante y adornos elegidos', () => {
  const decor = [{ slot: 'behind-content', kind: 'glow', intensity: 'bold' }];
  const site = legacySite([{ id: 'b-1', type: 'heading', content: 'T', style: blockStyle() }], { decor });
  const section = firstSection(project(site));
  assert.equal(section.type, 'hero');
  assert.equal(section.variant, 'hero-restaurant');
  assert.deepEqual(section.decor, decor);
});

test('contenedor y columnas conservan sus ranuras', () => {
  const site = legacySite([
    { id: 'b-1', type: 'container', content: 'C', style: blockStyle(), slots: [[{ id: 'in-1', type: 'text', content: 'Dentro', style: blockStyle() }]] },
    {
      id: 'b-2', type: 'columns', content: 'Cols', style: blockStyle(),
      slots: [[{ id: 'c-1', type: 'text', content: 'Izq', style: blockStyle() }], [{ id: 'c-2', type: 'text', content: 'Der', style: blockStyle() }]],
    },
  ]);
  const projection = project(site);
  const [container, columns] = firstSection(projection).blocks;
  assert.equal(container.slots[0][0].content, 'Dentro');
  assert.equal(columns.slots.length, 2);
  assert.equal(columns.slots[1][0].content, 'Der');
  // Cada ranura declara el nodo v3 que recibe lo que se suelte dentro.
  assert.ok(projection.slots.get('b-2:1').containerNodeId);
});

test('los valores exactos de estilo sobreviven a la proyección', () => {
  const style = blockStyle({
    padding: 40, margin: 24, radius: 18, alignment: 'center', bold: true, italic: true,
    textColor: '#ff0000', backgroundColor: '#00ff00', border: true, width: 'content', size: 'large',
  });
  const site = legacySite([{ id: 'b-1', type: 'heading', content: 'T', style }]);
  assert.deepEqual(firstSection(project(site)).blocks[0].style, style);
});

test('el encuadre y el recorte de una imagen vuelven exactos', () => {
  const style = blockStyle({
    alt: 'Un plato', imageFit: 'contain', imagePosition: 'bottom-right',
    imageAspectRatio: '1:1', imageShadow: 'strong',
  });
  const site = legacySite([{ id: 'b-1', type: 'image', content: 'Plato', style, assetId: 'a-1', assetWidth: 1200, assetHeight: 800 }]);
  const block = firstSection(project(site)).blocks[0];
  assert.equal(block.style.imageFit, 'contain');
  assert.equal(block.style.imagePosition, 'bottom-right');
  assert.equal(block.style.imageAspectRatio, '1:1');
  assert.equal(block.style.imageShadow, 'strong');
  assert.equal(block.assetId, 'a-1');
});

test('el enlace de un botón vuelve como la cadena que el canvas escribió', () => {
  const site = legacySite([
    { id: 'b-1', type: 'button', content: 'Reservar', style: blockStyle({ link: '#reservas' }) },
    { id: 'b-2', type: 'button', content: 'Ir', style: blockStyle({ link: 'https://ejemplo.com' }) },
  ]);
  const blocks = firstSection(project(site)).blocks;
  assert.equal(blocks[0].style.link, '#reservas');
  assert.equal(blocks[1].style.link, 'https://ejemplo.com');
});

// ── Bindings de escritura ───────────────────────────────────────────────────

test('editar un heading escribe el texto del nodo v3', () => {
  const document = migrateToSiteDocument(legacySite([{ id: 'b-1', type: 'heading', content: 'Antes', style: blockStyle() }])).document;
  const projection = projectLegacyCanvas(document);
  const result = applyLegacyBlockPatch(document, projection.blocks.get('b-1'), { content: 'Después' }, nextId);

  assert.equal(result.ok, true);
  assert.equal(nodeOf(result.value, 'b-1').text, 'Después');
  assert.equal(firstSection(projectLegacyCanvas(result.value)).blocks[0].content, 'Después');
  // El documento de entrada no se toca.
  assert.equal(nodeOf(document, 'b-1').text, 'Antes');
});

test('editar el título de una tarjeta escribe su nodo hijo, no la tarjeta', () => {
  const site = legacySite([{ id: 'b-card', type: 'card', content: 'Encina', eyebrow: 'BRASA', body: 'Sobre brasa.', style: blockStyle() }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-card');

  assert.notEqual(binding.content.nodeId, 'b-card');
  const result = applyLegacyBlockPatch(document, binding, { content: 'Encina y paciencia', eyebrow: 'FUEGO', body: 'Otro cuerpo.' }, nextId);
  assert.equal(result.ok, true);

  const card = firstSection(projectLegacyCanvas(result.value)).blocks[0];
  assert.equal(card.content, 'Encina y paciencia');
  assert.equal(card.eyebrow, 'FUEGO');
  assert.equal(card.body, 'Otro cuerpo.');
  assert.equal(nodeOf(result.value, binding.content.nodeId).type, 'heading');
});

test('una tarjeta sin antetítulo lo gana al escribirlo', () => {
  const site = legacySite([{ id: 'b-card', type: 'card', content: 'Sólo título', eyebrow: '', body: '', style: blockStyle() }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-card');
  assert.equal(binding.eyebrow.nodeId, '');

  const result = applyLegacyBlockPatch(document, binding, { eyebrow: 'NUEVO' }, nextId);
  assert.equal(result.ok, true);
  assert.equal(firstSection(projectLegacyCanvas(result.value)).blocks[0].eyebrow, 'NUEVO');
});

test('editar un grupo de botones escribe el botón principal y el secundario', () => {
  const site = legacySite([{ id: 'b-9', type: 'button-group', content: 'Ver menú · Reservar', style: blockStyle({ link: '#menu' }) }]);
  const document = migrateToSiteDocument(site).document;
  const projection = projectLegacyCanvas(document);
  const binding = projection.blocks.get('b-9');

  assert.equal(binding.legacyType, 'button-group');
  assert.equal(nodeOf(document, binding.primaryAction.nodeId).label, 'Ver menú');
  assert.equal(nodeOf(document, binding.secondaryAction.nodeId).label, 'Reservar');
  assert.deepEqual(nodeOf(document, binding.link.nodeId).link, { kind: 'anchor', anchor: 'menu' });

  const result = applyLegacyBlockPatch(document, binding, {
    content: 'Reservar mesa · Ver la carta',
    style: blockStyle({ link: '#reservas' }),
  }, nextId);
  assert.equal(result.ok, true);
  assert.equal(nodeOf(result.value, binding.primaryAction.nodeId).label, 'Reservar mesa');
  assert.equal(nodeOf(result.value, binding.secondaryAction.nodeId).label, 'Ver la carta');
  assert.deepEqual(nodeOf(result.value, binding.primaryAction.nodeId).link, { kind: 'anchor', anchor: 'reservas' });
  assert.equal(firstSection(projectLegacyCanvas(result.value)).blocks[0].content, 'Reservar mesa · Ver la carta');
});

test('el enlace de la acción secundaria tiene su propio binding', () => {
  const site = legacySite([{ id: 'b-9', type: 'button-group', content: 'A · B', style: blockStyle() }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-9');

  const result = applyLegacyBlockPatch(document, binding, { secondaryLink: 'https://ejemplo.com/b' }, nextId);
  assert.equal(result.ok, true);
  assert.deepEqual(nodeOf(result.value, binding.secondaryLink.nodeId).link, { kind: 'external', href: 'https://ejemplo.com/b' });
});

test('un grupo con una sola acción gana la segunda y la pierde al vaciarla', () => {
  const site = legacySite([{ id: 'b-9', type: 'button-group', content: 'Sólo una', style: blockStyle() }]);
  const document = migrateToSiteDocument(site).document;

  const added = applyLegacyBlockPatch(document, projectLegacyCanvas(document).blocks.get('b-9'), { content: 'Sólo una · Y otra' }, nextId);
  assert.equal(added.ok, true);
  assert.equal(firstSection(projectLegacyCanvas(added.value)).blocks[0].content, 'Sólo una · Y otra');

  const removed = applyLegacyBlockPatch(added.value, projectLegacyCanvas(added.value).blocks.get('b-9'), { content: 'Sólo una' }, nextId);
  assert.equal(removed.ok, true);
  assert.equal(firstSection(projectLegacyCanvas(removed.value)).blocks[0].content, 'Sólo una');
});

test('editar el estilo conserva los valores exactos en el nodo', () => {
  const document = migrateToSiteDocument(legacySite([{ id: 'b-1', type: 'heading', content: 'T', style: blockStyle() }])).document;
  const projection = projectLegacyCanvas(document);
  const style = blockStyle({ padding: 40, margin: 24, radius: 18, textColor: '#123456' });
  const result = applyLegacyBlockPatch(document, projection.blocks.get('b-1'), { style }, nextId);

  assert.equal(result.ok, true);
  const written = nodeOf(result.value, 'b-1').style;
  assert.deepEqual(written.spacing.paddingBlock, { mode: 'custom', value: 40, unit: 'px' });
  assert.deepEqual(written.border.radius, { mode: 'custom', value: 18, unit: 'px' });
  assert.deepEqual(firstSection(projectLegacyCanvas(result.value)).blocks[0].style, style);
});

test('la galería guarda su selección y su reparto en el documento', () => {
  const site = legacySite([{ id: 'b-g', type: 'gallery', content: 'Galería', assetIds: ['a-1'], columns: 3, style: blockStyle() }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-g');

  const result = applyLegacyBlockPatch(document, binding, { assetIds: ['a-2', 'a-3'], columns: 4 }, nextId);
  assert.equal(result.ok, true);
  const gallery = firstSection(projectLegacyCanvas(result.value)).blocks[0];
  assert.deepEqual(gallery.assetIds, ['a-2', 'a-3']);
  assert.equal(gallery.columns, 4);
});

test('elegir un medio guarda el nodo y las dimensiones en el catálogo de assets', () => {
  const site = legacySite([{ id: 'b-1', type: 'image', content: 'Foto', style: blockStyle(), assetId: null, assetWidth: 0, assetHeight: 0 }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-1');

  const result = applyLegacyBlockPatch(document, binding, {
    assetId: 'a-9', assetWidth: 1200, assetHeight: 800, style: blockStyle({ alt: 'Un plato' }),
  }, nextId);
  assert.equal(result.ok, true);
  const image = firstSection(projectLegacyCanvas(result.value)).blocks[0];
  assert.equal(image.assetId, 'a-9');
  assert.equal(image.assetWidth, 1200);
  assert.equal(image.assetHeight, 800);
  assert.equal(image.style.alt, 'Un plato');
});

// ── Sólo lectura ────────────────────────────────────────────────────────────

test('un campo sin binding seguro se declara de sólo lectura y no escribe', () => {
  const site = legacySite([{ id: 'b-1', type: 'image', content: 'Etiqueta original', style: blockStyle({ alt: 'Etiqueta original' }) }]);
  const document = migrateToSiteDocument(site).document;
  const binding = projectLegacyCanvas(document).blocks.get('b-1');

  // `content` de una imagen espeja `alt`: no tiene destino propio.
  assert.ok(binding.readonlyFields.includes('content'));
  assert.equal(binding.content, undefined);

  const result = applyLegacyBlockPatch(document, binding, { content: 'Intento de escritura' }, nextId);
  assert.equal(result.ok, true);
  assert.equal(nodeOf(result.value, 'b-1').alt, 'Etiqueta original');
  assert.equal(firstSection(projectLegacyCanvas(result.value)).blocks[0].content, 'Etiqueta original');
});

test('un separador sólo admite estilo', () => {
  const site = legacySite([{ id: 'b-1', type: 'divider', content: '', style: blockStyle() }]);
  const binding = project(site).blocks.get('b-1');
  assert.deepEqual([...binding.readonlyFields].sort(), [
    'alt', 'assetId', 'assetIds', 'body', 'columns', 'content', 'eyebrow', 'link', 'secondaryContent', 'secondaryLink',
  ]);
});

// ── Documentos nacidos en v3 ────────────────────────────────────────────────

test('una sección creada como nodos se proyecta igual que una migrada', () => {
  const section = createSectionNode({
    type: 'hero',
    name: 'Hero',
    variant: 'hero-restaurant',
    blocks: [
      { type: 'heading', content: 'Título', style: blockStyle({ bold: true }), role: 'title' },
      { type: 'card', content: 'Tarjeta', eyebrow: 'ANTE', body: 'Cuerpo', style: blockStyle() },
      { type: 'button-group', content: 'Uno · Dos', style: blockStyle() },
    ],
  }, nextId);

  const document = {
    schemaVersion: 7, id: 's', name: 'S', slug: 's', templateId: 'maximal',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: THEME, shell: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    pages: [{ id: 'p', title: 'Inicio', slug: '/', home: true, order: 0, navigation: { visible: true }, sections: [section] }],
  };
  assert.equal(validateSiteDocument(document).valid, true);
  assert.equal(section.children[0].id, sectionContainerId(section.id));

  const blocks = projectLegacyCanvas(document).site.pages[0].sections[0].blocks;
  assert.deepEqual(blocks.map((block) => block.type), ['heading', 'card', 'button-group']);
  assert.equal(blocks[1].eyebrow, 'ANTE');
  assert.equal(blocks[2].content, 'Uno · Dos');
});
