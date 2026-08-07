import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_NODE_DEPTH,
  SITE_DOCUMENT_VERSION,
  dimensionToCss,
  isDimensionValue,
  isSiteDocumentV3,
  migrateToSiteDocument,
  validateSiteDocument,
  validationErrors,
} from '../dist/index.js';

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

/** Sitio del modelo anterior, tal como se guarda hoy en localStorage. */
function legacySite(overrides = {}) {
  return {
    id: 'site-1',
    name: 'Fuego y Sal',
    schemaVersion: 6,
    templateId: 'maximal',
    theme: THEME,
    homePageId: 'page-1',
    updatedAt: '2026-08-01T10:00:00.000Z',
    pages: [{
      id: 'page-1',
      name: 'Inicio',
      slug: '/',
      sections: [{
        id: 'sec-1',
        name: 'Hero',
        type: 'hero',
        variant: 'hero-restaurant',
        blocks: [
          { id: 'b-1', type: 'heading', content: 'Sabor que se siente', style: blockStyle({ bold: true }), role: 'title' },
          { id: 'b-2', type: 'text', content: 'Producto local.', style: blockStyle() },
          { id: 'b-3', type: 'image', content: 'Plato', style: blockStyle({ alt: 'Un plato' }), assetId: 'builtin:x', assetWidth: 100, assetHeight: 50 },
        ],
      }],
    }],
    ...overrides,
  };
}

function validDocument() {
  return migrateToSiteDocument(legacySite()).document;
}

// 1
test('construye un documento v3 válido', () => {
  const document = validDocument();
  assert.equal(document.schemaVersion, SITE_DOCUMENT_VERSION);
  assert.ok(isSiteDocumentV3(document));
  const result = validateSiteDocument(document);
  assert.equal(result.valid, true, validationErrors(result).join(' | '));
});

// 2
test('detecta un documento inválido y explica por qué', () => {
  const document = { ...validDocument(), schemaVersion: 99 };
  const result = validateSiteDocument(document);
  assert.equal(result.valid, false);
  assert.equal(result.issues[0].code, 'unknown-version');
  assert.match(validationErrors(result)[0], /versión/);
});

// 3
test('migra un sitio vacío del modelo anterior', () => {
  const { document, migrated } = migrateToSiteDocument(legacySite({ pages: [{ id: 'page-1', name: 'Inicio', slug: '/', sections: [] }] }));
  assert.equal(migrated, true);
  assert.equal(document.pages.length, 1);
  assert.deepEqual(document.pages[0].sections, []);
  assert.equal(validateSiteDocument(document).valid, true);
});

// 4
test('migra un sitio con varias secciones', () => {
  const site = legacySite();
  site.pages[0].sections.push({
    id: 'sec-2', name: 'CTA', type: 'cta', blocks: [{ id: 'b-4', type: 'button', content: 'Reservar', style: blockStyle({ link: '#reservas' }) }],
  });
  const { document } = migrateToSiteDocument(site);
  assert.equal(document.pages[0].sections.length, 2);
  assert.deepEqual(document.pages[0].sections.map((section) => section.id), ['sec-1', 'sec-2']);
});

// 5
test('conserva el contenido de cada bloque', () => {
  const { document } = migrateToSiteDocument(legacySite());
  const nodes = document.pages[0].sections[0].children[0].children;
  assert.equal(nodes[0].text, 'Sabor que se siente');
  assert.equal(nodes[1].text, 'Producto local.');
  assert.equal(nodes[2].assetId, 'builtin:x');
  assert.equal(nodes[2].alt, 'Un plato');
});

// 6
test('conserva los estilos existentes', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks[0].style = blockStyle({ alignment: 'center', bold: true, textColor: '#ff0000', padding: 40 });
  const { document } = migrateToSiteDocument(site);
  const style = document.pages[0].sections[0].children[0].children[0].style;
  assert.equal(style.align, 'center');
  assert.equal(style.typography.weight, 'bold');
  assert.equal(style.color.custom, '#ff0000');
  assert.deepEqual(style.spacing.paddingBlock, { mode: 'custom', value: 40, unit: 'px' });
});

test('los valores exactos de espaciado y radio no se degradan a escalones', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks[0].style = blockStyle({ padding: 40, margin: 24, radius: 18 });
  const { document } = migrateToSiteDocument(site);
  const style = document.pages[0].sections[0].children[0].children[0].style;

  // El fallo que este bloque corrige: 40 volvía como el escalón `lg` (~49 px).
  assert.equal(style.spacing.paddingBlock.value, 40);
  assert.equal(style.spacing.paddingInline.value, 40);
  assert.equal(style.spacing.marginBlock.value, 24);
  assert.equal(style.border.radius.value, 18);
  for (const dimension of [style.spacing.paddingBlock, style.spacing.marginBlock, style.border.radius]) {
    assert.equal(dimension.mode, 'custom');
    assert.equal(dimension.unit, 'px');
    assert.ok(isDimensionValue(dimension));
  }
});

test('el cero y la píldora siguen siendo escalones, no valores sueltos', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks[0].style = blockStyle({ padding: 0, margin: 0, radius: 0 });
  const { document } = migrateToSiteDocument(site);
  const style = document.pages[0].sections[0].children[0].children[0].style;
  assert.deepEqual(style.spacing.paddingBlock, { mode: 'token', token: 'none' });
  assert.deepEqual(style.border.radius, { mode: 'token', token: 'none' });

  site.pages[0].sections[0].blocks[0].style = blockStyle({ radius: 999 });
  const pill = migrateToSiteDocument(site).document.pages[0].sections[0].children[0].children[0].style;
  assert.deepEqual(pill.border.radius, { mode: 'token', token: 'pill' });
});

test('una dimensión se resuelve a CSS según su modo', () => {
  assert.equal(dimensionToCss({ mode: 'custom', value: 40, unit: 'px' }, 'space'), '40px');
  assert.equal(dimensionToCss({ mode: 'token', token: 'lg' }, 'space'), 'var(--site-space-lg)');
  assert.equal(dimensionToCss({ mode: 'token', token: 'pill' }, 'radius'), 'var(--site-radius-pill)');
  assert.equal(dimensionToCss(undefined, 'space'), undefined);
});

test('rechaza dimensiones mal formadas', () => {
  assert.equal(isDimensionValue({ mode: 'custom', value: 40, unit: 'em' }), false);
  assert.equal(isDimensionValue({ mode: 'custom', value: Number.NaN, unit: 'px' }), false);
  assert.equal(isDimensionValue({ mode: 'token' }), false);
  assert.equal(isDimensionValue(40), false);
});

test('el estilo exacto sobrevive a serializar, guardar y reabrir', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks[0].style = blockStyle({ padding: 40, margin: 24, radius: 18 });
  const { document } = migrateToSiteDocument(site);

  const reopened = JSON.parse(JSON.stringify(document));
  const style = reopened.pages[0].sections[0].children[0].children[0].style;
  assert.equal(style.spacing.paddingBlock.value, 40);
  assert.equal(style.border.radius.value, 18);
  assert.equal(validateSiteDocument(reopened).valid, true);
});

// 7
test('conserva el orden de secciones y de nodos', () => {
  const { document } = migrateToSiteDocument(legacySite());
  const ids = document.pages[0].sections[0].children[0].children.map((node) => node.id);
  assert.deepEqual(ids, ['b-1', 'b-2', 'b-3']);
});

// 8
test('conserva el templateId', () => {
  const { document } = migrateToSiteDocument(legacySite());
  assert.equal(document.templateId, 'maximal');
});

// 9
test('impide dos páginas con la misma dirección', () => {
  const document = validDocument();
  document.pages.push({ ...document.pages[0], id: 'page-2', home: false });
  const result = validateSiteDocument(document);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === 'duplicate-slug'));
});

// 10
test('impide dos páginas marcadas como inicio', () => {
  const document = validDocument();
  document.pages.push({ ...document.pages[0], id: 'page-2', slug: '/otra', home: true });
  const result = validateSiteDocument(document);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === 'duplicate-home'));
});

// 11
test('impide un anidamiento excesivo', () => {
  const document = validDocument();
  let node = { id: 'deep-0', type: 'container', name: 'c', children: [] };
  document.pages[0].sections[0].children.push(node);
  for (let level = 1; level <= MAX_NODE_DEPTH + 2; level += 1) {
    const child = { id: `deep-${level}`, type: 'container', name: 'c', children: [] };
    node.children.push(child);
    node = child;
  }
  const result = validateSiteDocument(document);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === 'depth-exceeded'));
});

// 12
test('se serializa y deserializa sin pérdida', () => {
  const document = validDocument();
  const roundTrip = JSON.parse(JSON.stringify(document));
  assert.deepEqual(roundTrip, document);
  assert.equal(validateSiteDocument(roundTrip).valid, true);
});

// 13
test('la migración es idempotente', () => {
  const once = migrateToSiteDocument(legacySite());
  const twice = migrateToSiteDocument(once.document);
  assert.equal(twice.migrated, false);
  assert.deepEqual(twice.document, once.document);
  // Y determinista: la misma entrada produce la misma salida, ids incluidos.
  assert.deepEqual(migrateToSiteDocument(legacySite()).document, once.document);
});

// 14
test('abre un sitio serializado como lo guarda el navegador', () => {
  const stored = JSON.stringify([legacySite()]);
  const [parsed] = JSON.parse(stored);
  const { document, migrated } = migrateToSiteDocument(parsed);
  assert.equal(migrated, true);
  assert.equal(document.id, 'site-1');
  assert.equal(validateSiteDocument(document).valid, true);
});

test('detecta nodos sin identificador y de tipo desconocido', () => {
  const document = validDocument();
  document.pages[0].sections[0].children.push({ id: '', type: 'inventado', name: 'x', children: [] });
  const result = validateSiteDocument(document);
  assert.ok(result.issues.some((issue) => issue.code === 'node-without-id'));
  assert.ok(result.issues.some((issue) => issue.code === 'unknown-node-type'));
});

test('avisa de un enlace interno roto sin invalidar el documento', () => {
  const document = validDocument();
  document.pages[0].sections[0].children[0].children.push({
    id: 'link-1', type: 'link', name: 'link', label: 'Ir', link: { kind: 'page', pageId: 'no-existe' },
  });
  const result = validateSiteDocument(document);
  assert.equal(result.valid, true, 'un enlace roto es recuperable y no debe cerrar el editor');
  assert.ok(result.issues.some((issue) => issue.code === 'broken-internal-link' && issue.severity === 'warning'));
});

test('un grupo de botones se convierte en una fila con sus dos acciones', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks = [{ id: 'b-9', type: 'button-group', content: 'Ver menú · Reservar', style: blockStyle() }];
  const { document } = migrateToSiteDocument(site);
  const row = document.pages[0].sections[0].children[0].children[0];
  assert.equal(row.type, 'row');
  assert.deepEqual(row.children.map((node) => node.label), ['Ver menú', 'Reservar']);
});

test('una tarjeta conserva sus tres textos como nodos hijos', () => {
  const site = legacySite();
  site.pages[0].sections[0].blocks = [{
    id: 'b-card', type: 'card', content: 'Encina y paciencia', eyebrow: 'BRASA', body: 'Sobre brasa viva.', style: blockStyle(),
  }];
  const { document } = migrateToSiteDocument(site);
  const card = document.pages[0].sections[0].children[0].children[0];
  assert.equal(card.type, 'card');
  assert.deepEqual(card.children.map((node) => node.type), ['badge', 'heading', 'paragraph']);
});
