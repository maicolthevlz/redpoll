/**
 * Estilo tipado de un nodo del documento v3.
 *
 * No se almacena CSS libre ni propiedades arbitrarias: cada campo es una unión
 * cerrada o un número acotado. Esa restricción es deliberada — es lo que permite
 * validar un documento, migrarlo y renderizarlo en varios destinos sin que el
 * usuario pueda producir un sitio que no se sostenga.
 */

export const NODE_ALIGNMENTS = ['start', 'center', 'end', 'justify'] as const;
export const NODE_WIDTHS = ['content', 'wide', 'full'] as const;
export const SPACING_STEPS = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
export const RADIUS_STEPS = ['none', 'sm', 'md', 'lg', 'pill', 'circle'] as const;
export const SHADOW_STEPS = ['none', 'soft', 'medium', 'strong'] as const;
export const BORDER_STEPS = ['none', 'hairline', 'solid', 'thick'] as const;
export const FONT_ROLES = ['display', 'heading', 'body', 'ui', 'mono'] as const;
export const FONT_WEIGHTS = ['regular', 'medium', 'semibold', 'bold', 'black'] as const;
export const TEXT_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const;
export const BACKGROUND_KINDS = ['none', 'solid', 'gradient', 'image'] as const;
export const COLOR_ROLES = ['inherit', 'primary', 'secondary', 'background', 'text', 'muted', 'on-primary'] as const;

export type NodeAlignment = (typeof NODE_ALIGNMENTS)[number];
export type NodeWidth = (typeof NODE_WIDTHS)[number];
export type SpacingStep = (typeof SPACING_STEPS)[number];
export type RadiusStep = (typeof RADIUS_STEPS)[number];
export type ShadowStep = (typeof SHADOW_STEPS)[number];
export type BorderStep = (typeof BORDER_STEPS)[number];
export type FontRole = (typeof FONT_ROLES)[number];
export type FontWeight = (typeof FONT_WEIGHTS)[number];
export type TextSize = (typeof TEXT_SIZES)[number];
export type BackgroundKind = (typeof BACKGROUND_KINDS)[number];
export type ColorRole = (typeof COLOR_ROLES)[number];

/**
 * Un color es un papel del tema o un valor explícito. El papel se prefiere: al
 * cambiar la paleta, los nodos que lo usan siguen la identidad del sitio.
 */
export interface NodeColor {
  role: ColorRole;
  /** Sólo se respeta cuando `role` es `inherit`; en otro caso manda el tema. */
  custom?: string;
}

export interface NodeBackground {
  kind: BackgroundKind;
  color?: NodeColor;
  /** Extremos del gradiente; se ignoran salvo con `kind: 'gradient'`. */
  from?: NodeColor;
  to?: NodeColor;
  angle?: number;
  assetId?: string;
  overlay?: NodeColor;
  overlayOpacity?: number;
}

export interface NodeTypography {
  font?: FontRole;
  size?: TextSize;
  weight?: FontWeight;
  italic?: boolean;
  uppercase?: boolean;
  /** Interlineado en centésimas para no arrastrar decimales por JSON. */
  leading?: number;
  tracking?: number;
}

export const CSS_UNITS = ['px', 'rem', '%'] as const;

export type CssUnit = (typeof CSS_UNITS)[number];

/**
 * Una dimensión es un escalón del sistema o un valor exacto.
 *
 * El modo `custom` existe por una razón concreta: sin él, un `padding: 40`
 * heredado se redondeaba al escalón más cercano y volvía como ~49 px. Eso
 * convertía cada guardado en una degradación silenciosa del trabajo del usuario.
 *
 * `token` sigue siendo el modo preferido —es lo que mantiene coherente un sitio
 * al cambiar de plantilla—, pero `custom` garantiza que ningún valor existente
 * se pierda al migrar ni al reabrir.
 */
export type DimensionValue<Token extends string> =
  | { mode: 'token'; token: Token }
  | { mode: 'custom'; value: number; unit: CssUnit };

export type SpacingValue = DimensionValue<SpacingStep>;
export type RadiusValue = DimensionValue<RadiusStep>;

export function spacingToken(token: SpacingStep): SpacingValue {
  return { mode: 'token', token };
}

export function radiusToken(token: RadiusStep): RadiusValue {
  return { mode: 'token', token };
}

export function customDimension<Token extends string>(value: number, unit: CssUnit = 'px'): DimensionValue<Token> {
  return { mode: 'custom', value, unit };
}

/**
 * Resuelve una dimensión a CSS. El escalón se delega a la variable del tema, de
 * modo que la plantilla sigue decidiendo cuánto vale `lg`; el valor exacto se
 * emite tal cual.
 */
export function dimensionToCss(dimension: DimensionValue<string> | undefined, scale: 'space' | 'radius'): string | undefined {
  if (!dimension) return undefined;
  return dimension.mode === 'custom'
    ? `${dimension.value}${dimension.unit}`
    : `var(--site-${scale}-${dimension.token})`;
}

export function isDimensionValue(value: unknown): value is DimensionValue<string> {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as { mode?: unknown; token?: unknown; value?: unknown; unit?: unknown };
  if (candidate.mode === 'token') return typeof candidate.token === 'string';
  if (candidate.mode === 'custom') {
    return typeof candidate.value === 'number'
      && Number.isFinite(candidate.value)
      && (CSS_UNITS as readonly string[]).includes(candidate.unit as string);
  }
  return false;
}

export interface NodeSpacing {
  paddingBlock?: SpacingValue;
  paddingInline?: SpacingValue;
  marginBlock?: SpacingValue;
  gap?: SpacingValue;
}

export interface NodeBorder {
  style?: BorderStep;
  color?: NodeColor;
  radius?: RadiusValue;
}

export interface NodeLayoutStyle {
  /** Columnas cuando el nodo es `grid`; se ignora en el resto. */
  columns?: number;
  /** Proporciones por columna, en partes. `[2,1]` es dos tercios y un tercio. */
  ratio?: readonly number[];
  align?: NodeAlignment;
  justify?: NodeAlignment;
  reverse?: boolean;
}

export interface NodeStyle {
  background?: NodeBackground;
  color?: NodeColor;
  typography?: NodeTypography;
  align?: NodeAlignment;
  width?: NodeWidth;
  spacing?: NodeSpacing;
  border?: NodeBorder;
  shadow?: ShadowStep;
  layout?: NodeLayoutStyle;
}

export const BREAKPOINTS = ['mobile', 'tablet'] as const;

export type Breakpoint = (typeof BREAKPOINTS)[number];

/**
 * Sólo se admiten anulaciones en móvil y tablet, y sólo de un subconjunto.
 * Escritorio es la fuente de verdad; permitir tres juegos completos de estilo
 * llevaría a sitios que sólo se sostienen en un ancho.
 */
export interface ResponsiveOverride {
  hidden?: boolean;
  align?: NodeAlignment;
  width?: NodeWidth;
  spacing?: NodeSpacing;
  typography?: Pick<NodeTypography, 'size' | 'leading'>;
  layout?: Pick<NodeLayoutStyle, 'columns' | 'ratio' | 'reverse'>;
}

export type ResponsiveOverrides = Partial<Record<Breakpoint, ResponsiveOverride>>;
