/**
 * Contraste de color según WCAG 2.1.
 *
 * Existe porque el color de primer plano sobre una superficie de marca **no se
 * puede fijar en la hoja de estilo**: `--site-on-primary` estaba escrito a
 * `#fff`, y una plantilla cuyo primario es casi blanco —el amarillo de un
 * festival, el crema de una panadería— dibujaba texto blanco sobre fondo blanco.
 * El texto desaparecía sin que ninguna prueba lo notara, porque el DOM era
 * correcto: lo que fallaba era el color.
 *
 * Vive en el modelo y no en el renderer para que se pueda probar sin navegador y
 * para que cualquier consumidor del documento —editor, exportación, vista
 * previa— resuelva el mismo color a partir del mismo tema.
 */

/** Umbral AA de WCAG para texto normal. */
export const CONTRAST_AA = 4.5;
/** Umbral AA para texto grande y componentes de interfaz. */
export const CONTRAST_AA_LARGE = 3;

/** Los dos extremos entre los que se elige. No son `#000`/`#fff` puros: */
export const FOREGROUND_LIGHT = '#ffffff';
/**
 * un negro absoluto sobre una marca saturada vibra y cansa; `#111` mantiene el
 * contraste y se lee como tinta, no como agujero.
 */
export const FOREGROUND_DARK = '#111111';

export interface Rgb { r: number; g: number; b: number }

/**
 * Interpreta `#rgb`, `#rrggbb` y `rgb()`. Devuelve `null` para lo que no sepa
 * leer —`color-mix()`, `currentColor`, un nombre CSS— en vez de adivinar: quien
 * llama decide qué hacer sin un valor, y adivinar produciría un color peor que
 * no tocar nada.
 */
export function parseColor(value: string): Rgb | null {
  const input = value.trim().toLowerCase();

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(input);
  if (hex) {
    const digits = hex[1]!;
    const full = digits.length === 3 ? digits.split('').map((d) => d + d).join('') : digits;
    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16),
    };
  }

  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(input);
  if (rgb) {
    const channel = (raw: string) => Math.min(255, Math.max(0, Math.round(Number(raw))));
    return { r: channel(rgb[1]!), g: channel(rgb[2]!), b: channel(rgb[3]!) };
  }

  return null;
}

/** Canal sRGB a lineal, tal como define WCAG. */
function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Luminancia relativa, de 0 (negro) a 1 (blanco). */
export function relativeLuminance(color: string | Rgb): number {
  const rgb = typeof color === 'string' ? parseColor(color) : color;
  if (!rgb) return 0;
  return 0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);
}

/** Relación de contraste entre dos colores: de 1 (iguales) a 21 (negro/blanco). */
export function contrastRatio(one: string | Rgb, other: string | Rgb): number {
  const a = relativeLuminance(one);
  const b = relativeLuminance(other);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Color de texto legible sobre un fondo.
 *
 * El criterio es explícito y en este orden: **se prefiere el claro cuando llega
 * al umbral**, porque sobre una marca saturada es lo que se espera de un botón
 * o un banner; si no llega, se prueba el oscuro; y si ninguno alcanza el umbral
 * —un fondo de luminancia media, donde ningún extremo es cómodo— gana el de
 * mayor contraste, que siempre es mejor que insistir en el preferido.
 *
 * Si el fondo no se puede interpretar se devuelve el claro, que es lo que había
 * antes: sin dato, no se empeora lo conocido.
 */
export function readableForeground(
  background: string,
  options: { minimum?: number; light?: string; dark?: string } = {},
): string {
  const minimum = options.minimum ?? CONTRAST_AA;
  const light = options.light ?? FOREGROUND_LIGHT;
  const dark = options.dark ?? FOREGROUND_DARK;

  if (!parseColor(background)) return light;

  const onLight = contrastRatio(background, light);
  if (onLight >= minimum) return light;

  const onDark = contrastRatio(background, dark);
  if (onDark >= minimum) return dark;

  return onDark > onLight ? dark : light;
}

/** Si un par de colores alcanza el umbral pedido. */
export function meetsContrast(foreground: string, background: string, minimum = CONTRAST_AA): boolean {
  return contrastRatio(foreground, background) >= minimum;
}

function toHex(rgb: Rgb): string {
  const channel = (value: number) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, '0');
  return `#${channel(rgb.r)}${channel(rgb.g)}${channel(rgb.b)}`;
}

/** Mezcla lineal de dos colores. `amount` es cuánto del segundo entra. */
export function mixColors(one: string, other: string, amount: number): string {
  const a = parseColor(one);
  const b = parseColor(other);
  if (!a || !b) return one;
  const t = Math.min(1, Math.max(0, amount));
  return toHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

/**
 * Mezcla varios colores con pesos, como hace `color-mix()` en CSS.
 *
 * El renderer construye sus superficies con `color-mix(in srgb, fondo 88%,
 * primario 12%)` y esas cadenas no se pueden medir desde JavaScript. Replicar
 * aquí la mezcla permite conocer el color real sobre el que va a caer el texto,
 * que es lo único que decide si se lee.
 *
 * Los pesos se normalizan, igual que en CSS: `[a 88, b 12]` y `[a 44, b 6]`
 * producen el mismo color.
 */
export function mixWeighted(parts: readonly (readonly [string, number])[]): string {
  const resolved = parts
    .map(([color, weight]) => [parseColor(color), weight] as const)
    .filter((entry): entry is readonly [Rgb, number] => entry[0] !== null && entry[1] > 0);
  const total = resolved.reduce((sum, [, weight]) => sum + weight, 0);
  if (!resolved.length || total <= 0) return parts[0]?.[0] ?? '#000000';

  const mixed = resolved.reduce(
    (acc, [rgb, weight]) => ({
      r: acc.r + rgb.r * (weight / total),
      g: acc.g + rgb.g * (weight / total),
      b: acc.b + rgb.b * (weight / total),
    }),
    { r: 0, g: 0, b: 0 },
  );
  return toHex(mixed);
}

/**
 * Ajusta un color hasta que se lea sobre **todos** los fondos indicados.
 *
 * Un botón secundario no vive sólo sobre el fondo del tema: cae sobre la
 * cabecera, sobre una tarjeta y sobre la superficie sutil, que son colores
 * distintos. Calcular el ajuste contra el fondo puro dejaba el texto en 4,46
 * encima de la superficie más teñida. Se toma el fondo más desfavorable —el de
 * menor contraste— y se ajusta contra él, de modo que el resto quedan cubiertos
 * por construcción y no hace falta ningún margen inventado.
 */
export function ensureContrastAgainst(
  color: string,
  backgrounds: readonly string[],
  minimum = CONTRAST_AA,
): string {
  const usable = backgrounds.filter((background) => parseColor(background));
  if (!usable.length) return color;

  let adjusted = color;
  // Cada pasada resuelve el peor fondo del momento; al cambiar el color puede
  // pasar a serlo otro, así que se repite hasta que ninguno queda por debajo.
  for (let pass = 0; pass < usable.length + 1; pass += 1) {
    const worst = usable.reduce((a, b) => (contrastRatio(adjusted, a) <= contrastRatio(adjusted, b) ? a : b));
    if (contrastRatio(adjusted, worst) >= minimum) return adjusted;
    adjusted = ensureContrast(adjusted, worst, minimum);
  }
  return adjusted;
}

/**
 * Acerca un color al umbral de contraste conservando su matiz.
 *
 * El color de marca no siempre se lee sobre el fondo del sitio: un verde lima,
 * un cian o un naranja medio dejaban los botones secundarios en 3,2 sobre
 * blanco. Sustituirlos por negro resolvería el contraste y borraría la
 * identidad, así que en vez de reemplazarlos se **oscurecen o aclaran por
 * pasos** hacia el extremo que more contraste da contra ese fondo, y se para en
 * cuanto se alcanza el umbral: el resultado sigue siendo reconocible como el
 * color de la marca.
 *
 * Devuelve el color original si ya cumple o si no se puede interpretar.
 */
export function ensureContrast(color: string, background: string, minimum = CONTRAST_AA): string {
  if (!parseColor(color) || !parseColor(background)) return color;
  if (contrastRatio(color, background) >= minimum) return color;

  // Hacia dónde empujar: si el fondo es claro hay que oscurecer, y al revés.
  const target = relativeLuminance(background) > 0.5 ? '#000000' : '#ffffff';
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixColors(color, target, step / 20);
    if (contrastRatio(candidate, background) >= minimum) return candidate;
  }
  return target;
}
