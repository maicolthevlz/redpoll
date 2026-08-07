import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  CONTRAST_AA, CONTRAST_AA_LARGE, FOREGROUND_DARK, FOREGROUND_LIGHT,
  contrastRatio, ensureContrast, ensureContrastAgainst, meetsContrast, mixColors, mixWeighted,
  parseColor, readableForeground, relativeLuminance,
} from '../dist/index.js';

/**
 * El color de texto sobre una superficie de marca se calcula, no se escribe.
 *
 * Estas pruebas cubren los fondos que rompían el valor fijo `#fff`: los muy
 * claros —donde blanco sobre blanco desaparecía— y los muy oscuros, además de
 * los intermedios donde la elección no es evidente.
 */

test('lee hexadecimal de tres y seis dígitos y rgb()', () => {
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255 });
  assert.deepEqual(parseColor('#000000'), { r: 0, g: 0, b: 0 });
  assert.deepEqual(parseColor('#B4321F'), { r: 180, g: 50, b: 31 });
  assert.deepEqual(parseColor('rgb(18, 52, 86)'), { r: 18, g: 52, b: 86 });
});

test('no adivina lo que no sabe leer', () => {
  // `color-mix()` y los nombres CSS existen en el tema; devolver un color
  // inventado sería peor que no tocar nada.
  assert.equal(parseColor('color-mix(in srgb, #fff 50%, transparent)'), null);
  assert.equal(parseColor('currentColor'), null);
});

test('la luminancia va de negro a blanco', () => {
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(relativeLuminance('#ffffff'), 1);
  assert.ok(relativeLuminance('#f5f5f5') > 0.85, 'un gris casi blanco es casi 1');
});

test('el contraste entre negro y blanco es el máximo de la escala', () => {
  assert.equal(Math.round(contrastRatio('#000', '#fff')), 21);
  assert.equal(contrastRatio('#345678', '#345678'), 1);
});

/**
 * Los ocho fondos del encargo. Se comprueba **qué extremo se elige y que el
 * resultado es legible de verdad**, no sólo que devuelva algo.
 */
const FONDOS = [
  ['blanco', '#ffffff', FOREGROUND_DARK],
  ['negro', '#000000', FOREGROUND_LIGHT],
  ['amarillo', '#ffd21f', FOREGROUND_DARK],
  ['beige', '#f5e6c8', FOREGROUND_DARK],
  ['verde claro', '#a3e635', FOREGROUND_DARK],
  ['rojo', '#dc2626', FOREGROUND_LIGHT],
  ['azul oscuro', '#0f2438', FOREGROUND_LIGHT],
  ['violeta', '#5b21b6', FOREGROUND_LIGHT],
];

for (const [nombre, fondo, esperado] of FONDOS) {
  test(`sobre ${nombre} elige un primer plano legible`, () => {
    const elegido = readableForeground(fondo);

    assert.equal(elegido, esperado, `${nombre} (${fondo})`);
    assert.ok(
      meetsContrast(elegido, fondo, CONTRAST_AA),
      `${nombre}: contraste ${contrastRatio(elegido, fondo).toFixed(2)} por debajo de ${CONTRAST_AA}`,
    );
  });
}

test('los dos casos que se veían rotos en la biblioteca', () => {
  // Sonora: primario casi blanco. El valor fijo `#fff` dejaba el botón «Abonos»
  // con texto blanco sobre fondo blanco.
  const sonora = readableForeground('#f5f5f5');
  assert.equal(sonora, FOREGROUND_DARK);
  assert.ok(contrastRatio(sonora, '#f5f5f5') > 15);

  // Brasa y Sal: primario rojo oscuro. Aquí el blanco sí vale, y debe seguir
  // eligiéndose para no estropear lo que ya funcionaba.
  const brasa = readableForeground('#b4321f');
  assert.equal(brasa, FOREGROUND_LIGHT);
  assert.ok(meetsContrast(brasa, '#b4321f'));
});

test('prefiere el claro cuando ambos extremos superan el umbral', () => {
  // Sobre este violeta los dos son legibles; el claro es lo que se espera de un
  // botón de marca.
  const fondo = '#6d28d9';
  assert.ok(meetsContrast(FOREGROUND_LIGHT, fondo));
  assert.equal(readableForeground(fondo), FOREGROUND_LIGHT);
});

test('cuando ningún extremo llega al umbral, gana el de más contraste', () => {
  // Este gris es el punto ciego: blanco se queda en 4,29 y oscuro en 4,40, así
  // que no hay respuesta buena, sólo la menos mala.
  const fondo = '#7a7a7a';
  const elegido = readableForeground(fondo);
  const otro = elegido === FOREGROUND_LIGHT ? FOREGROUND_DARK : FOREGROUND_LIGHT;

  assert.ok(contrastRatio(elegido, fondo) >= contrastRatio(otro, fondo));
});

test('un umbral más laxo permite el claro donde el estricto no', () => {
  // Sobre este rojo claro el blanco se queda en 3,76: no llega a AA normal pero
  // sí a AA grande, que es el listón razonable para un botón o un titular.
  const fondo = '#ef4444';
  assert.equal(readableForeground(fondo), FOREGROUND_DARK);
  assert.equal(readableForeground(fondo, { minimum: CONTRAST_AA_LARGE }), FOREGROUND_LIGHT);
});

test('sin un color interpretable devuelve el claro y no rompe', () => {
  assert.equal(readableForeground('color-mix(in srgb, red 50%, blue)'), FOREGROUND_LIGHT);
});


/**
 * Ajustar un color de marca hasta que se lea, sin dejar de ser ese color. Es lo
 * que rescata los botones secundarios: su texto usa el primario del tema y sobre
 * un fondo claro se quedaba en 3,2.
 */
test('mezcla dos colores en la proporción pedida', () => {
  assert.equal(mixColors('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mixColors('#ff0000', '#000000', 0), '#ff0000');
  assert.equal(mixColors('#ff0000', '#000000', 1), '#000000');
});

test('un color que ya contrasta no se toca', () => {
  const original = '#0f2438';
  assert.equal(ensureContrast(original, '#ffffff'), original);
});

test('oscurece un color de marca claro hasta alcanzar el umbral sobre fondo claro', () => {
  // Verde lima sobre blanco: 1,5 de contraste, ilegible como texto.
  const marca = '#a3e635';
  assert.ok(contrastRatio(marca, '#ffffff') < 2);

  const ajustado = ensureContrast(marca, '#ffffff');
  assert.ok(meetsContrast(ajustado, '#ffffff'), `quedó en ${contrastRatio(ajustado, '#ffffff').toFixed(2)}`);
  // Sigue siendo verde: el canal dominante no cambia de sitio.
  const { r, g, b } = parseColor(ajustado);
  assert.ok(g > r && g > b, `dejó de ser verde: ${ajustado}`);
});

test('aclara un color de marca oscuro sobre fondo oscuro', () => {
  const marca = '#1e3a5f';
  const fondo = '#0f1c22';
  const ajustado = ensureContrast(marca, fondo);

  assert.ok(meetsContrast(ajustado, fondo), `quedó en ${contrastRatio(ajustado, fondo).toFixed(2)}`);
  assert.ok(relativeLuminance(ajustado) > relativeLuminance(marca), 'debería haberse aclarado');
});

test('los cinco primarios que dejaban botones ilegibles quedan legibles', () => {
  // Terrón, Pulso, Cinta, Muelle y Óptica: colores medios sobre fondo claro.
  for (const [marca, fondo] of [
    ['#9c5b3c', '#faf6f1'], ['#5b3df5', '#0b0a14'], ['#c2410c', '#1c1917'],
    ['#0f766e', '#f0fdfa'], ['#14487a', '#f5f8fb'],
  ]) {
    const ajustado = ensureContrast(marca, fondo);
    assert.ok(
      meetsContrast(ajustado, fondo),
      `${marca} sobre ${fondo} quedó en ${contrastRatio(ajustado, fondo).toFixed(2)}`,
    );
  }
});

test('no rompe con un color que no sabe leer', () => {
  assert.equal(ensureContrast('var(--algo)', '#fff'), 'var(--algo)');
});


/**
 * Superficies y fondos múltiples: lo que hacía falta para cerrar los dos textos
 * que seguían por debajo del umbral con el ajuste calculado sólo contra el fondo.
 */
test('mezcla ponderada equivalente a color-mix()', () => {
  assert.equal(mixWeighted([['#000000', 50], ['#ffffff', 50]]), '#808080');
  // Los pesos se normalizan igual que en CSS.
  assert.equal(mixWeighted([['#000000', 88], ['#ffffff', 12]]), mixWeighted([['#000000', 44], ['#ffffff', 6]]));
  assert.equal(mixWeighted([['#ff0000', 100]]), '#ff0000');
});

test('ajusta contra el fondo más desfavorable de todos', () => {
  // Nube Ilustración: rosa de marca sobre el fondo del tema y sobre la
  // superficie sutil, que lleva un 12 % del propio primario y es más oscura.
  const marca = '#db2777';
  const fondo = '#fffbf5';
  const sutil = mixWeighted([[fondo, 88], [marca, 12]]);

  const soloFondo = ensureContrast(marca, fondo);
  assert.ok(contrastRatio(soloFondo, sutil) < CONTRAST_AA, 'el ajuste contra el fondo puro no basta sobre la superficie');

  const ambos = ensureContrastAgainst(marca, [fondo, sutil]);
  assert.ok(meetsContrast(ambos, fondo), `sobre el fondo quedó en ${contrastRatio(ambos, fondo).toFixed(2)}`);
  assert.ok(meetsContrast(ambos, sutil), `sobre la sutil quedó en ${contrastRatio(ambos, sutil).toFixed(2)}`);
});

test('si el color ya se lee sobre todos, no se toca', () => {
  const original = '#0f2438';
  assert.equal(ensureContrastAgainst(original, ['#ffffff', '#f5f5f5']), original);
});

test('sin fondos utilizables devuelve el color tal cual', () => {
  assert.equal(ensureContrastAgainst('#db2777', ['var(--x)']), '#db2777');
});
