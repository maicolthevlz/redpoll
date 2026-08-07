import type { BlockSize, BlockStyle, ImageAspectRatio, ImagePosition } from '../index.js';
import type { NodeStyle, RadiusValue, ShadowStep, SpacingValue, TextSize } from './node-style.js';
import type { NodeImageFit, NodeImageRatio, SiteNode } from './nodes.js';

/**
 * Traducción de estilo entre el modelo anterior y el documento v3, en los dos
 * sentidos y en un solo sitio.
 *
 * Vive junta a propósito. Mientras el canvas siga hablando en `BlockStyle`, cada
 * guardado atraviesa la ida y cada dibujado la vuelta: si las dos direcciones se
 * escribieran por separado acabarían discrepando en un campo, y esa discrepancia
 * se manifestaría como una degradación silenciosa del trabajo del usuario en el
 * segundo guardado. Con ambas aquí, la prueba de ida y vuelta las ata.
 *
 * Regla de exactitud: un campo sólo se emite cuando difiere de su valor por
 * omisión. Así el documento no engorda con ruido y la vuelta reconstruye el
 * valor omitido sin ambigüedad.
 */

/** Estilo por omisión de un bloque del modelo anterior. */
export const DEFAULT_BLOCK_STYLE: BlockStyle = {
  alignment: 'left', textColor: '', backgroundColor: '', size: 'medium',
  padding: 16, margin: 8, border: false, radius: 12, width: 'full', link: '#', alt: '',
  bold: false, italic: false, imageFit: 'cover', imagePosition: 'center',
  imageAspectRatio: '16:9', imageShadow: 'none',
};

/** Equivalencia en píxeles de los escalones, para cuando el nodo trae un token. */
const SPACING_STEP_PX: Readonly<Record<string, number>> = {
  none: 0, xs: 4, sm: 8, md: 16, lg: 24, xl: 40, '2xl': 64,
};

const RADIUS_STEP_PX: Readonly<Record<string, number>> = {
  none: 0, sm: 6, md: 12, lg: 20, pill: 999, circle: 999,
};

const TEXT_SIZE_OF_BLOCK_SIZE: Readonly<Record<BlockSize, TextSize>> = {
  small: 'sm', medium: 'md', large: 'lg',
};

const SMALL_TEXT_SIZES = new Set<string>(['xs', 'sm']);
const LARGE_TEXT_SIZES = new Set<string>(['lg', 'xl', '2xl', '3xl', '4xl']);

/**
 * Las nueve posiciones del editor son tres cortes por eje. Se guardan como punto
 * de interés porque eso es lo que un recorte necesita, y porque el nodo ya tenía
 * `focalX`/`focalY`: no hace falta un campo paralelo que signifique lo mismo.
 */
const POSITION_AXES: Readonly<Record<ImagePosition, readonly [number, number]>> = {
  'top-left': [0, 0], 'top-center': [50, 0], 'top-right': [100, 0],
  'center-left': [0, 50], center: [50, 50], 'center-right': [100, 50],
  'bottom-left': [0, 100], 'bottom-center': [50, 100], 'bottom-right': [100, 100],
};

const HORIZONTAL = ['left', 'center', 'right'] as const;
const VERTICAL = ['top', 'center', 'bottom'] as const;

function nearestThird(value: number): 0 | 1 | 2 {
  if (value < 25) return 0;
  if (value > 75) return 2;
  return 1;
}

export function focalFromImagePosition(position: ImagePosition): { focalX: number; focalY: number } {
  const [focalX, focalY] = POSITION_AXES[position] ?? POSITION_AXES.center;
  return { focalX, focalY };
}

export function imagePositionFromFocal(focalX: number | undefined, focalY: number | undefined): ImagePosition {
  if (focalX === undefined && focalY === undefined) return 'center';
  const horizontal = HORIZONTAL[nearestThird(focalX ?? 50)]!;
  const vertical = VERTICAL[nearestThird(focalY ?? 50)]!;
  if (horizontal === 'center' && vertical === 'center') return 'center';
  return `${vertical}-${horizontal}` as ImagePosition;
}

/**
 * El valor heredado se conserva exacto. Sólo el cero se expresa como escalón,
 * porque `none` significa lo mismo en cualquier plantilla y no arrastra unidad.
 */
export function spacingFromPixels(value: number | undefined): SpacingValue | undefined {
  if (value === undefined) return undefined;
  if (value <= 0) return { mode: 'token', token: 'none' };
  return { mode: 'custom', value, unit: 'px' };
}

export function radiusFromPixels(value: number): RadiusValue {
  if (value <= 0) return { mode: 'token', token: 'none' };
  if (value >= 999) return { mode: 'token', token: 'pill' };
  return { mode: 'custom', value, unit: 'px' };
}

function pixelsFromSpacing(value: SpacingValue | undefined, fallback: number): number {
  if (!value) return fallback;
  if (value.mode === 'custom') return value.value;
  return SPACING_STEP_PX[value.token] ?? fallback;
}

function pixelsFromRadius(value: RadiusValue | undefined, fallback: number): number {
  if (!value) return fallback;
  if (value.mode === 'custom') return value.value;
  return RADIUS_STEP_PX[value.token] ?? fallback;
}

/** Estilo de nodo a partir del estilo de un bloque del modelo anterior. */
export function nodeStyleFromBlockStyle(style: BlockStyle): NodeStyle {
  const padding = spacingFromPixels(style.padding);
  const margin = spacingFromPixels(style.margin);
  return {
    align: style.alignment === 'center' ? 'center' : style.alignment === 'right' ? 'end' : 'start',
    width: style.width === 'content' ? 'content' : 'full',
    spacing: {
      ...(padding ? { paddingBlock: padding, paddingInline: padding } : {}),
      ...(margin ? { marginBlock: margin } : {}),
    },
    border: {
      style: style.border ? 'solid' : 'none',
      radius: radiusFromPixels(style.radius),
    },
    typography: {
      weight: style.bold ? 'bold' : 'regular',
      ...(style.italic ? { italic: true } : {}),
      ...(style.size !== 'medium' ? { size: TEXT_SIZE_OF_BLOCK_SIZE[style.size] } : {}),
    },
    ...(style.imageShadow !== 'none' ? { shadow: style.imageShadow as ShadowStep } : {}),
    ...(style.textColor ? { color: { role: 'inherit' as const, custom: style.textColor } } : {}),
    ...(style.backgroundColor
      ? { background: { kind: 'solid' as const, color: { role: 'inherit' as const, custom: style.backgroundColor } } }
      : {}),
  };
}

/** Campos de `ImageNode` que el estilo anterior guardaba dentro de `BlockStyle`. */
export function imageFieldsFromBlockStyle(style: BlockStyle): {
  fit?: NodeImageFit;
  ratio?: NodeImageRatio;
  focalX?: number;
  focalY?: number;
} {
  const focal = focalFromImagePosition(style.imagePosition);
  return {
    ...(style.imageFit !== 'cover' ? { fit: style.imageFit } : {}),
    ...(style.imageAspectRatio !== '16:9' ? { ratio: style.imageAspectRatio } : {}),
    ...(style.imagePosition !== 'center' ? { focalX: focal.focalX, focalY: focal.focalY } : {}),
  };
}

/**
 * Estilo de bloque a partir de un nodo. Reconstruye también los campos que el
 * modelo anterior guardaba en `style` y que en v3 son propiedades del nodo
 * —enlace, texto alternativo y encuadre—, para que el canvas siga leyendo un
 * `BlockStyle` completo sin conocer el árbol.
 */
export function blockStyleFromNode(node: SiteNode): BlockStyle {
  const style = node.style;
  const spacing = style?.spacing;
  const typography = style?.typography;
  const size: BlockSize = typography?.size === undefined
    ? 'medium'
    : SMALL_TEXT_SIZES.has(typography.size) ? 'small'
      : LARGE_TEXT_SIZES.has(typography.size) ? 'large' : 'medium';

  const image = node.type === 'image' ? node : undefined;
  return {
    alignment: style?.align === 'center' ? 'center' : style?.align === 'end' ? 'right' : 'left',
    textColor: style?.color?.custom ?? '',
    backgroundColor: style?.background?.color?.custom ?? '',
    size,
    padding: pixelsFromSpacing(spacing?.paddingBlock, DEFAULT_BLOCK_STYLE.padding),
    margin: pixelsFromSpacing(spacing?.marginBlock, DEFAULT_BLOCK_STYLE.margin),
    border: (style?.border?.style ?? 'none') !== 'none',
    radius: pixelsFromRadius(style?.border?.radius, DEFAULT_BLOCK_STYLE.radius),
    width: style?.width === 'content' ? 'content' : 'full',
    link: legacyLinkOf(node),
    alt: image?.alt ?? '',
    bold: typography?.weight === 'bold',
    italic: typography?.italic === true,
    // El vocabulario anterior no sabe decir `fill` ni las proporciones nuevas.
    // Se traduce a lo más cercano que sí sabe dibujar en vez de ampliarlo: el
    // documento conserva el valor real, y esto es sólo lo que ve el canvas.
    imageFit: image?.fit === 'contain' ? 'contain' : 'cover',
    imagePosition: imagePositionFromFocal(image?.focalX, image?.focalY),
    imageAspectRatio: legacyRatioOf(image?.ratio),
    imageShadow: style?.shadow === 'soft' || style?.shadow === 'strong' ? style.shadow : 'none',
  };
}

/**
 * Proporción del documento a la que el canvas anterior sabe dibujar.
 *
 * Las que no existían allí caen a `free`, que significa «la que traiga la
 * imagen»: es preferible a fingir una proporción que el usuario no eligió.
 */
function legacyRatioOf(ratio: string | undefined): ImageAspectRatio {
  switch (ratio) {
    case '16:9':
    case '4:3':
    case '1:1':
    case '3:4':
    case 'free':
      return ratio;
    // Sin proporción declarada, el modelo anterior asumía `16:9`. Cambiarlo aquí
    // rompería la ida y vuelta de todo bloque que no sea una imagen.
    case undefined:
      return '16:9';
    default:
      return 'free';
  }
}

/** Cadena de enlace del modelo anterior a partir del enlace tipado de un nodo. */
export function legacyLinkOf(node: SiteNode): string {
  const link = (node as { link?: { kind?: string; href?: string; anchor?: string } }).link;
  if (!link) return DEFAULT_BLOCK_STYLE.link;
  if (link.kind === 'anchor') return `#${link.anchor ?? ''}`;
  if (link.kind === 'external') return link.href ?? '';
  return '';
}

/** Enlace tipado a partir de la cadena que escribe el canvas. */
export function nodeLinkFromLegacy(value: string): { kind: 'none' | 'external' | 'anchor'; href?: string; anchor?: string } {
  if (value.startsWith('#')) return { kind: 'anchor', anchor: value.slice(1) };
  if (value) return { kind: 'external', href: value };
  return { kind: 'none' };
}
