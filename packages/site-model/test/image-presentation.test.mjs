import assert from 'node:assert/strict';
import test from 'node:test';

import {
  NODE_IMAGE_FITS, NODE_IMAGE_RATIOS, imageAltAttribute, imageAspectRatio, imageDistorts,
  imageNeedsAlt, imageObjectFit, imageObjectPosition, imageOpacity, imagePresentation,
} from '../dist/index.js';

const imagen = (extra = {}) => ({ id: 'i1', type: 'image', assetId: 'a1', alt: 'Un plato', ...extra });

test('los modos de ajuste incluyen fill y cover es el de omisión', () => {
  assert.deepEqual([...NODE_IMAGE_FITS], ['cover', 'contain', 'fill']);
  assert.equal(imageObjectFit(imagen()), 'cover');
  assert.equal(imageObjectFit(imagen({ fit: 'contain' })), 'contain');
  // Sólo `fill` deforma, y el editor tiene que poder advertirlo.
  assert.equal(imageDistorts(imagen({ fit: 'fill' })), true);
  assert.equal(imageDistorts(imagen({ fit: 'cover' })), false);
  assert.equal(imageDistorts(imagen({ fit: 'contain' })), false);
});

test('cada proporción del catálogo produce un aspect-ratio válido', () => {
  const esperado = {
    '1:1': '1 / 1', '4:3': '4 / 3', '3:2': '3 / 2', '16:9': '16 / 9',
    '9:16': '9 / 16', '21:9': '21 / 9', '3:4': '3 / 4',
  };
  for (const [ratio, css] of Object.entries(esperado)) {
    assert.equal(imageAspectRatio(imagen({ ratio })), css, ratio);
  }
  // `original` y `free` dejan mandar a la imagen: no se fija proporción.
  assert.equal(imageAspectRatio(imagen({ ratio: 'original' })), undefined);
  assert.equal(imageAspectRatio(imagen({ ratio: 'free' })), undefined);
  assert.equal(imageAspectRatio(imagen()), undefined);
  // Todas las del catálogo están cubiertas: ninguna queda sin traducción.
  for (const ratio of NODE_IMAGE_RATIOS) {
    assert.doesNotThrow(() => imageAspectRatio(imagen({ ratio })), ratio);
  }
});

test('una proporción a mano se acota en vez de degenerar', () => {
  assert.equal(imageAspectRatio(imagen({ ratio: 'custom', customRatio: { width: 3, height: 2 } })), '1.5 / 1');
  // Una tira de un píxel no es una proporción: se recorta al límite.
  assert.equal(imageAspectRatio(imagen({ ratio: 'custom', customRatio: { width: 1000, height: 1 } })), '5 / 1');
  assert.equal(imageAspectRatio(imagen({ ratio: 'custom', customRatio: { width: 1, height: 1000 } })), '0.2 / 1');
  assert.equal(imageAspectRatio(imagen({ ratio: 'custom', customRatio: { width: 0, height: 0 } })), '1 / 1');
  assert.equal(imageAspectRatio(imagen({ ratio: 'custom' })), '1 / 1');
});

test('el punto focal se acota y cae al centro cuando no está', () => {
  assert.equal(imageObjectPosition(imagen()), '50% 50%');
  assert.equal(imageObjectPosition(imagen({ focalX: 20, focalY: 80 })), '20% 80%');
  // Fuera de rango no acerca el encuadre: lo sacaría del cuadro.
  assert.equal(imageObjectPosition(imagen({ focalX: -30, focalY: 400 })), '0% 100%');
  assert.equal(imageObjectPosition(imagen({ focalX: Number.NaN, focalY: 50 })), '0% 50%');
});

test('una imagen decorativa se anuncia con alt vacío, no sin alt', () => {
  assert.equal(imageAltAttribute(imagen({ alt: 'Un plato' })), 'Un plato');
  assert.equal(imageAltAttribute(imagen({ alt: 'Un plato', decorative: true })), '');
  // Sin describir y sin marcar: eso sí es un aviso para el editor.
  assert.equal(imageNeedsAlt(imagen({ alt: '' })), true);
  assert.equal(imageNeedsAlt(imagen({ alt: '   ' })), true);
  assert.equal(imageNeedsAlt(imagen({ alt: '', decorative: true })), false);
  assert.equal(imageNeedsAlt(imagen({ alt: 'Un plato' })), false);
});

test('la opacidad se acota entre 0 y 1', () => {
  assert.equal(imageOpacity(imagen()), 1);
  assert.equal(imageOpacity(imagen({ opacity: 0.4 })), 0.4);
  assert.equal(imageOpacity(imagen({ opacity: 8 })), 1);
  assert.equal(imageOpacity(imagen({ opacity: -2 })), 0);
});

test('la presentación reúne todo ya acotado y en unidades reales', () => {
  const presentacion = imagePresentation(imagen({
    fit: 'cover', ratio: '16:9', focalX: 10, focalY: 90,
    maxWidth: 99999, height: 1, opacity: 0.5, caption: 'Brasa de encina',
  }));

  assert.equal(presentacion.objectFit, 'cover');
  assert.equal(presentacion.objectPosition, '10% 90%');
  assert.equal(presentacion.aspectRatio, '16 / 9');
  assert.equal(presentacion.maxWidth, '4096px', 'un ancho absurdo se recorta');
  assert.equal(presentacion.height, '16px', 'un alto de un píxel también');
  assert.equal(presentacion.opacity, 0.5);
  assert.equal(presentacion.hasCaption, true);
  assert.equal(presentacion.distorts, false);

  // Sin pie de foto no se emite `figure`: el renderer lo decide con esto.
  assert.equal(imagePresentation(imagen({ caption: '   ' })).hasCaption, false);
  assert.equal(imagePresentation(imagen()).aspectRatio, undefined);
});

// ── Escritura sobre el nodo ──────────────────────────────────────────────────

import { SITE_DOCUMENT_VERSION, updateImageNode } from '../dist/index.js';

function documentoConImagen(extra = {}) {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 's1', name: 'Sitio', slug: 'sitio', templateId: 'glass',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {}, shell: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    pages: [{
      id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Inicio' },
      sections: [{
        id: 'sec1', type: 'section', name: 'hero', children: [
          { id: 'img1', type: 'image', assetId: 'a1', alt: 'Un plato', ...extra },
        ],
      }],
    }],
  };
}

const imagenDe = (documento) => documento.pages[0].sections[0].children[0];

test('escribir en una imagen acota los números fuera de rango', () => {
  const doc = documentoConImagen();
  const resultado = updateImageNode(doc, 'img1', {
    focalX: 250, focalY: -40, opacity: 9, maxWidth: 99999, height: 2,
    customRatio: { width: 500, height: 0 },
  });

  assert.ok(resultado.ok);
  const imagen = imagenDe(resultado.value);
  assert.equal(imagen.focalX, 100);
  assert.equal(imagen.focalY, 0);
  assert.equal(imagen.opacity, 1);
  assert.equal(imagen.maxWidth, 4096);
  assert.equal(imagen.height, 16);
  assert.deepEqual(imagen.customRatio, { width: 100, height: 1 });
  // La operación es pura: el documento de partida no se toca.
  assert.equal(imagenDe(doc).focalX, undefined);
});

test('marcar decorativa vacía la descripción', () => {
  const resultado = updateImageNode(documentoConImagen(), 'img1', { decorative: true });

  assert.ok(resultado.ok);
  assert.equal(imagenDe(resultado.value).decorative, true);
  // Un alt guardado que nadie lee reaparecería al desmarcarla diciendo algo
  // que quizá ya no es cierto.
  assert.equal(imagenDe(resultado.value).alt, '');
});

test('sólo se escribe sobre una imagen, y sólo si existe', () => {
  const doc = documentoConImagen();
  assert.equal(updateImageNode(doc, 'fantasma', { alt: 'x' }).ok, false);
  assert.equal(updateImageNode(doc, 'sec1', { alt: 'x' }).ok, false, 'una sección no es una imagen');
});

test('el pie de foto, el enlace y el ajuste se guardan tal cual', () => {
  const resultado = updateImageNode(documentoConImagen(), 'img1', {
    caption: 'Brasa de encina', fit: 'fill', ratio: '21:9',
    link: { kind: 'page', pageId: 'p1' },
  });

  assert.ok(resultado.ok);
  const imagen = imagenDe(resultado.value);
  assert.equal(imagen.caption, 'Brasa de encina');
  assert.equal(imagen.fit, 'fill');
  assert.equal(imagen.ratio, '21:9');
  assert.deepEqual(imagen.link, { kind: 'page', pageId: 'p1' });
});
