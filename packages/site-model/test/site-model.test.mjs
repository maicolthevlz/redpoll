import assert from 'node:assert/strict';
import test from 'node:test';

import {
  BLOCK_ROLES,
  BLOCK_TYPES,
  HERO_VARIANTS,
  MEDIA_SOURCES,
  NAVBAR_VARIANTS,
  ROLE_BLOCK_TYPE,
  SECTION_TYPES,
  SECTION_VARIANTS,
  TEMPLATE_IDS,
  missingRoles,
  variantContract,
} from '../dist/index.js';

test('expone el catálogo compartido del editor mobile-first', () => {
  assert.equal(BLOCK_TYPES.length, 15);
  assert.equal(SECTION_TYPES.length, 14);
  assert.equal(TEMPLATE_IDS.length, 8);
  assert.ok(BLOCK_TYPES.includes('gallery'));
  assert.ok(SECTION_TYPES.includes('pricing'));
  assert.ok(SECTION_TYPES.includes('about'));
  assert.ok(SECTION_TYPES.includes('services'));
  assert.ok(SECTION_TYPES.includes('products'));
  assert.ok(TEMPLATE_IDS.includes('spatial'));
  assert.deepEqual(MEDIA_SOURCES, ['upload', 'url', 'builtin']);
  assert.ok(HERO_VARIANTS.includes('hero-restaurant'));
  assert.ok(HERO_VARIANTS.includes('hero-full-bleed'));
  assert.ok(NAVBAR_VARIANTS.includes('navbar-restaurant'));
  assert.ok(BLOCK_ROLES.includes('media'));
});

test('el relato en oscuro declara qué necesita y qué enriquece', () => {
  const contract = variantContract('story-dark');
  assert.ok(contract, 'story-dark tiene que declarar contrato');
  assert.equal(contract.section, 'about');
  // Sin título ni cuerpo la sección no cuenta nada; las cifras sólo enriquecen.
  assert.deepEqual([...contract.required], ['title', 'body']);
  assert.ok(contract.optional.includes('item'));
  assert.deepEqual([...missingRoles('story-dark', ['title', 'body'])], []);
  assert.deepEqual([...missingRoles('story-dark', ['title'])], ['body']);
});

test('el papel de icono tiene bloque propio y lo aceptan los beneficios', () => {
  assert.ok(BLOCK_ROLES.includes('icon'));
  assert.equal(ROLE_BLOCK_TYPE.icon, 'icon');
  for (const variant of ['benefits-cards', 'benefits-rows']) {
    assert.ok(variantContract(variant).optional.includes('icon'), `${variant} acepta icono`);
  }
  // Es opcional: una sección de beneficios sin iconos sigue completa.
  assert.deepEqual([...missingRoles('benefits-cards', ['title', 'item'])], []);
});

test('el footer editorial admite datos prácticos y acción de cierre', () => {
  const contract = variantContract('footer-editorial');
  assert.ok(contract.optional.includes('detail'));
  assert.ok(contract.optional.includes('action'));
});

test('toda variante declarada tiene contrato', () => {
  for (const variant of SECTION_VARIANTS) {
    assert.ok(variantContract(variant), `${variant} sin contrato`);
  }
});

test('los identificadores públicos son únicos y estables', () => {
  assert.equal(new Set(BLOCK_TYPES).size, BLOCK_TYPES.length);
  assert.equal(new Set(SECTION_TYPES).size, SECTION_TYPES.length);
  assert.equal(new Set(TEMPLATE_IDS).size, TEMPLATE_IDS.length);
  assert.equal(new Set(HERO_VARIANTS).size, HERO_VARIANTS.length);
  assert.equal(new Set(NAVBAR_VARIANTS).size, NAVBAR_VARIANTS.length);
  assert.equal(new Set(BLOCK_ROLES).size, BLOCK_ROLES.length);
});
