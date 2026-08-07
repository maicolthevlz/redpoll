/**
 * Decoraciones controladas.
 *
 * El principio que las hace posibles sin convertir el editor en Photoshop:
 * **la variante decide dónde y con qué forma; el usuario decide de qué tipo y
 * cuánto.** No hay coordenadas, desenfoque ni opacidad expuestos. Una variante
 * declara las ranuras que su composición reserva, y en cada ranura el usuario
 * elige un tipo de adorno y su intensidad.
 *
 * Así una decoración nunca puede descolocar la composición que la plantilla
 * entregó, que es lo que exige el principio 4 de la ruta de calidad visual.
 */

export const DECOR_KINDS = ['none', 'glow', 'blob', 'texture', 'grain', 'beam', 'ring'] as const;

export const DECOR_INTENSITIES = ['subtle', 'medium', 'bold'] as const;

/** Capas que una variante puede reservar. El orden es de atrás hacia adelante. */
export const DECOR_SLOTS = ['behind-media', 'behind-content', 'edge'] as const;

export type DecorKind = (typeof DECOR_KINDS)[number];
export type DecorIntensity = (typeof DECOR_INTENSITIES)[number];
export type DecorSlot = (typeof DECOR_SLOTS)[number];

export interface SectionDecor {
  slot: DecorSlot;
  kind: DecorKind;
  intensity: DecorIntensity;
}

export const DECOR_KIND_LABELS: Readonly<Record<DecorKind, string>> = {
  none: 'Sin adorno',
  glow: 'Halo',
  blob: 'Mancha orgánica',
  texture: 'Textura de puntos',
  grain: 'Grano',
  beam: 'Haz de luz',
  ring: 'Anillo',
};

export const DECOR_SLOT_LABELS: Readonly<Record<DecorSlot, string>> = {
  'behind-media': 'Detrás de la imagen',
  'behind-content': 'Detrás del texto',
  edge: 'Borde de la sección',
};

export const DECOR_INTENSITY_LABELS: Readonly<Record<DecorIntensity, string>> = {
  subtle: 'Sutil',
  medium: 'Media',
  bold: 'Marcada',
};

export function isDecorKind(value: unknown): value is DecorKind {
  return typeof value === 'string' && (DECOR_KINDS as readonly string[]).includes(value);
}

export function isDecorIntensity(value: unknown): value is DecorIntensity {
  return typeof value === 'string' && (DECOR_INTENSITIES as readonly string[]).includes(value);
}

export function isDecorSlot(value: unknown): value is DecorSlot {
  return typeof value === 'string' && (DECOR_SLOTS as readonly string[]).includes(value);
}
