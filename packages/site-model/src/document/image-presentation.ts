import type { ImageNode, NodeImageFit, NodeImageRatio } from './nodes.js';

/**
 * Cómo se dibuja una imagen: del contrato tipado a CSS válido.
 *
 * Vive en el modelo y no en cada renderer porque el editor, el preview y la
 * futura exportación tienen que dibujar exactamente lo mismo. Y porque es aquí
 * donde se acota: el usuario elige entre proporciones cerradas y valores con
 * límite, nunca escribe CSS. Un número fuera de rango no se rechaza con un
 * error, se recorta —quien mueve un punto focal con el dedo no quiere un aviso,
 * quiere que el encuadre pare en el borde.
 */

/** Proporciones cerradas, en el orden en que se ofrecen. */
export const IMAGE_RATIO_VALUES: Readonly<Record<Exclude<NodeImageRatio, 'original' | 'free' | 'custom'>, string>> = {
  '1:1': '1 / 1',
  '4:3': '4 / 3',
  '3:2': '3 / 2',
  '16:9': '16 / 9',
  '9:16': '9 / 16',
  '21:9': '21 / 9',
  '3:4': '3 / 4',
};

/** Una proporción a mano no puede degenerar en una tira de un píxel. */
export const CUSTOM_RATIO_MIN = 0.2;
export const CUSTOM_RATIO_MAX = 5;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Valor de `aspect-ratio`, o `undefined` cuando la imagen manda.
 *
 * `original` y `free` no fijan proporción a propósito: la imagen se muestra con
 * la suya, que es lo que evita el recorte que nadie pidió.
 */
export function imageAspectRatio(node: Pick<ImageNode, 'ratio' | 'customRatio'>): string | undefined {
  const ratio = node.ratio;
  if (!ratio || ratio === 'original' || ratio === 'free') return undefined;
  if (ratio === 'custom') {
    const width = node.customRatio?.width ?? 1;
    const height = node.customRatio?.height ?? 1;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return '1 / 1';
    const proportion = clamp(width / height, CUSTOM_RATIO_MIN, CUSTOM_RATIO_MAX);
    return `${Number(proportion.toFixed(4))} / 1`;
  }
  return IMAGE_RATIO_VALUES[ratio];
}

/**
 * `object-position` a partir del punto focal, con centro por omisión.
 *
 * Se acota a 0–100 porque un porcentaje mayor no acerca más el encuadre: lo
 * saca del cuadro.
 */
export function imageObjectPosition(node: Pick<ImageNode, 'focalX' | 'focalY'>): string {
  const x = clamp(node.focalX ?? 50, 0, 100);
  const y = clamp(node.focalY ?? 50, 0, 100);
  return `${Number(x.toFixed(2))}% ${Number(y.toFixed(2))}%`;
}

/** `cover` por omisión: llena sin deformar, que es lo que casi siempre se quiere. */
export function imageObjectFit(node: Pick<ImageNode, 'fit'>): NodeImageFit {
  return node.fit ?? 'cover';
}

/** `fill` es el único modo que deforma; el editor tiene que advertirlo. */
export function imageDistorts(node: Pick<ImageNode, 'fit'>): boolean {
  return imageObjectFit(node) === 'fill';
}

/**
 * Texto alternativo tal como debe salir al HTML.
 *
 * Una imagen decorativa lleva `alt=""` —cadena vacía, no ausente— para que el
 * lector de pantalla la salte. Sin el atributo, muchos lectores leen el nombre
 * del archivo, que es peor que el silencio.
 */
export function imageAltAttribute(node: Pick<ImageNode, 'alt' | 'decorative'>): string {
  return node.decorative ? '' : (node.alt ?? '').trim();
}

/** Falta describir la imagen: ni tiene texto ni se ha marcado como decorativa. */
export function imageNeedsAlt(node: Pick<ImageNode, 'alt' | 'decorative'>): boolean {
  return !node.decorative && !(node.alt ?? '').trim();
}

export function imageOpacity(node: Pick<ImageNode, 'opacity'>): number {
  return node.opacity === undefined ? 1 : clamp(node.opacity, 0, 1);
}

export interface ImagePresentation {
  objectFit: NodeImageFit;
  objectPosition: string;
  aspectRatio?: string;
  maxWidth?: string;
  height?: string;
  opacity: number;
  alt: string;
  needsAlt: boolean;
  distorts: boolean;
  hasCaption: boolean;
}

/** Todo lo que un renderer necesita para dibujar la imagen, ya acotado. */
export function imagePresentation(node: ImageNode): ImagePresentation {
  const ratio = imageAspectRatio(node);
  const maxWidth = node.maxWidth !== undefined ? clamp(node.maxWidth, 16, 4096) : undefined;
  const height = node.height !== undefined ? clamp(node.height, 16, 4096) : undefined;
  return {
    objectFit: imageObjectFit(node),
    objectPosition: imageObjectPosition(node),
    ...(ratio ? { aspectRatio: ratio } : {}),
    ...(maxWidth !== undefined ? { maxWidth: `${Math.round(maxWidth)}px` } : {}),
    ...(height !== undefined ? { height: `${Math.round(height)}px` } : {}),
    opacity: imageOpacity(node),
    alt: imageAltAttribute(node),
    needsAlt: imageNeedsAlt(node),
    distorts: imageDistorts(node),
    hasCaption: Boolean((node.caption ?? '').trim()),
  };
}
