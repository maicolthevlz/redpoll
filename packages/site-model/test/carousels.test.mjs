import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SITE_DOCUMENT_VERSION, addCarouselImage, addSlide, allowedChildTypes, canContain, findNodeById,
  duplicateCarouselImage, moveCarouselImage, removeCarouselImage, removeSlide, updateCarouselImage,
  updateSlideBehaviour, validateSiteDocument,
} from '../dist/index.js';

const imagen = (id, alt) => ({ id, assetId: `asset-${id}`, alt });

const slide = (id, texto) => ({
  id, type: 'slide', name: texto,
  children: [{ id: `${id}-h`, type: 'heading', name: 'Título', text: texto, level: 2 }],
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

const conCarrusel = (behaviour = {}) => documento({
  id: 'car1', type: 'imageCarousel', name: 'Carrusel', lightbox: true,
  images: [imagen('i1', 'Uno'), imagen('i2', 'Dos'), imagen('i3', 'Tres')],
  behaviour: { arrows: true, indicators: true, ...behaviour },
  children: [],
});

const conSlider = () => documento({
  id: 'sld1', type: 'slider', name: 'Slider',
  behaviour: { arrows: true, initialSlide: 1 },
  children: [slide('s1', 'Primera'), slide('s2', 'Segunda')],
});

const nodo = (doc, id) => findNodeById(doc, id).node;
const ids = (doc) => nodo(doc, 'car1').images.map((image) => image.id);

// 1
test('un carrusel de imágenes nace válido dentro del documento', () => {
  const doc = conCarrusel();
  assert.equal(validateSiteDocument(doc).valid, true);
  const carrusel = nodo(doc, 'car1');
  assert.equal(carrusel.images.length, 3);
  assert.equal(carrusel.behaviour.arrows, true);
  assert.equal(carrusel.lightbox, true);
});

// 2 y 8
test('añadir una imagen respeta la posición y rechaza identificadores repetidos', () => {
  const doc = conCarrusel();
  const añadida = addCarouselImage(doc, 'car1', imagen('i4', 'Cuatro'), 1);
  assert.ok(añadida.ok);
  assert.deepEqual(ids(añadida.value), ['i1', 'i4', 'i2', 'i3']);

  assert.equal(addCarouselImage(doc, 'car1', imagen('i2', 'Repetida')).ok, false, 'el id ya está en la serie');
  assert.equal(addCarouselImage(doc, 'car1', imagen('i9', 'Nueve'), 99).ok, false, 'posición inválida');
  assert.equal(addCarouselImage(doc, 'sec1', imagen('i9', 'Nueve')).ok, false, 'una sección no es un carrusel');
});

// 3 y 8
test('duplicar coloca la copia detrás y le da identificador nuevo', () => {
  const doc = conCarrusel();
  const copiada = duplicateCarouselImage(doc, 'car1', 'i2', () => 'nuevo');
  assert.ok(copiada.ok);
  assert.deepEqual(ids(copiada.value), ['i1', 'i2', 'nuevo', 'i3']);
  assert.equal(new Set(ids(copiada.value)).size, 4);
  // La copia conserva el contenido del original.
  assert.equal(nodo(copiada.value, 'car1').images[2].alt, 'Dos');
});

// 4, 5 y 7
test('eliminar respeta el mínimo y reencaja la diapositiva inicial', () => {
  const doc = conCarrusel({ initialSlide: 2 });
  const quitada = removeCarouselImage(doc, 'car1', 'i3');
  assert.ok(quitada.ok);
  assert.deepEqual(ids(quitada.value), ['i1', 'i2']);
  // La inicial apuntaba a la que ya no está: se elige una válida.
  assert.equal(nodo(quitada.value, 'car1').behaviour.initialSlide, 1);

  const unaSola = documento({
    id: 'car1', type: 'imageCarousel', name: 'Carrusel', images: [imagen('i1', 'Única')], children: [],
  });
  const rechazada = removeCarouselImage(unaSola, 'car1', 'i1');
  assert.equal(rechazada.ok, false);
  assert.match(rechazada.error.message, /al menos una diapositiva/);
});

// 6
test('reordenar mueve dentro de la serie y rechaza índices imposibles', () => {
  const doc = conCarrusel();
  const movida = moveCarouselImage(doc, 'car1', 'i3', 0);
  assert.ok(movida.ok);
  assert.deepEqual(ids(movida.value), ['i3', 'i1', 'i2']);

  assert.equal(moveCarouselImage(doc, 'car1', 'i1', 9).ok, false);
  assert.equal(moveCarouselImage(doc, 'car1', 'fantasma', 0).ok, false);
});

// 9
test('las operaciones no mutan el documento de partida', () => {
  const doc = conCarrusel();
  const antes = JSON.stringify(doc);

  addCarouselImage(doc, 'car1', imagen('i4', 'Cuatro'));
  removeCarouselImage(doc, 'car1', 'i1');
  moveCarouselImage(doc, 'car1', 'i2', 0);
  updateCarouselImage(doc, 'car1', 'i1', { caption: 'Pie' });
  updateSlideBehaviour(doc, 'car1', { autoplay: true });

  assert.equal(JSON.stringify(doc), antes);
});

test('actualizar una imagen escribe pie, enlace y encuadre acotado', () => {
  const doc = conCarrusel();
  const cambiada = updateCarouselImage(doc, 'car1', 'i1', {
    caption: 'Brasa de encina',
    link: { kind: 'external', href: 'https://ejemplo.com' },
    focalX: 250, focalY: -40,
    alt: 'Una imagen descrita',
  });
  assert.ok(cambiada.ok);
  const imagenEditada = nodo(cambiada.value, 'car1').images[0];
  assert.equal(imagenEditada.caption, 'Brasa de encina');
  assert.equal(imagenEditada.link.href, 'https://ejemplo.com');
  assert.equal(imagenEditada.alt, 'Una imagen descrita');
  // El foco se acota igual que en cualquier otra imagen del sitio.
  assert.equal(imagenEditada.focalX, 100);
  assert.equal(imagenEditada.focalY, 0);
});

test('la configuración se acota: un intervalo imposible no se guarda', () => {
  const doc = conCarrusel();
  const rapido = updateSlideBehaviour(doc, 'car1', { autoplay: true, interval: 100 });
  assert.ok(rapido.ok);
  // Por debajo de dos segundos nadie llega a leer una diapositiva.
  assert.equal(nodo(rapido.value, 'car1').behaviour.interval, 2000);

  const lento = updateSlideBehaviour(doc, 'car1', { interval: 999999 });
  assert.equal(nodo(lento.value, 'car1').behaviour.interval, 30000);

  const fuera = updateSlideBehaviour(doc, 'car1', { initialSlide: 99 });
  assert.equal(nodo(fuera.value, 'car1').behaviour.initialSlide, 2);
});

// 10
test('una diapositiva de contenido acepta nodos hijos reales', () => {
  const doc = conSlider();
  const primera = nodo(doc, 's1');
  assert.equal(primera.children[0].type, 'heading');
  // Dentro de una diapositiva cabe una composición completa, no sólo texto.
  for (const tipo of ['container', 'stack', 'card', 'image', 'button', 'badge']) {
    assert.ok(allowedChildTypes(primera).includes(tipo), tipo);
  }
  assert.equal(canContain(primera, { id: 'x', type: 'paragraph', name: 'p', text: 'x' }), true);

  const añadida = addSlide(doc, 'sld1', slide('s3', 'Tercera'));
  assert.ok(añadida.ok);
  assert.equal(nodo(añadida.value, 'sld1').children.length, 3);
  assert.equal(addSlide(doc, 'sld1', { id: 'x', type: 'card', name: 'c', children: [] }).ok, false);
});

test('un slider no se queda sin diapositivas y reencaja su inicial', () => {
  const doc = conSlider();
  const quitada = removeSlide(doc, 's2');
  assert.ok(quitada.ok);
  assert.equal(nodo(quitada.value, 'sld1').children.length, 1);
  assert.equal(nodo(quitada.value, 'sld1').behaviour.initialSlide, 0, 'la inicial apuntaba a la que se fue');

  const rechazada = removeSlide(quitada.value, 's1');
  assert.equal(rechazada.ok, false);
  assert.match(rechazada.error.message, /al menos una diapositiva/);
});

// 11
test('un carrusel de tarjetas es una colección con reparto de carrusel', () => {
  // No se inventa un tipo nuevo: la serie de tarjetas ya existe y sabe deslizar.
  const doc = documento({
    id: 'col1', type: 'collection', name: 'Servicios', layout: 'carousel', columns: 3,
    children: [
      { id: 'c1', type: 'card', name: 'Uno', children: [] },
      { id: 'c2', type: 'card', name: 'Dos', children: [] },
    ],
  });
  assert.equal(validateSiteDocument(doc).valid, true);
  assert.equal(nodo(doc, 'col1').layout, 'carousel');
  assert.deepEqual([...allowedChildTypes(nodo(doc, 'col1'))], ['card']);
});

test('el estado de ejecución no tiene dónde guardarse', () => {
  const carrusel = nodo(conCarrusel(), 'car1');
  const slider = nodo(conSlider(), 'sld1');
  // Ni la diapositiva que se está viendo, ni el lightbox abierto, ni el gesto.
  for (const campo of ['activeSlide', 'currentIndex', 'lightboxOpen', 'dragging']) {
    assert.equal(campo in carrusel, false, campo);
    assert.equal(campo in slider, false, campo);
  }
  // Lo que sí se guarda es con qué diapositiva abre.
  assert.equal(slider.behaviour.initialSlide, 1);
});
