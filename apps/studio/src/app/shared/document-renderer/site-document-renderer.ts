import { Component, computed, input } from '@angular/core';
import { ensureContrastAgainst, fontStack, mixWeighted, readableForeground } from '@redpoll/site-model';
import type { ContainerWidth, PreviewDevice, SiteDocumentV3, SiteFont, SiteTheme } from '@redpoll/site-model';

import { PageRenderer } from './page-renderer';
import type { RenderMode } from './render-mode';

/**
 * Renderer del sitio: el único punto donde un documento v3 se convierte en DOM.
 *
 * Editor y preview consumen este mismo componente y difieren sólo en `mode`.
 * El tema se aplica exclusivamente por variables CSS declaradas aquí, así que
 * una plantilla aporta valores y jamás una hoja de estilo propia.
 */
@Component({
  selector: 'app-site-document-renderer',
  imports: [PageRenderer],
  templateUrl: './site-document-renderer.html',
  styleUrl: './site-document-renderer.scss',
})
export class SiteDocumentRenderer {
  readonly document = input.required<SiteDocumentV3>();
  readonly mode = input<RenderMode>('preview');
  readonly device = input<PreviewDevice>('desktop');
  /** Página mostrada; por defecto la de inicio. */
  readonly pageId = input<string | null>(null);

  protected readonly page = computed(() => {
    const pages = this.document().pages;
    const requested = this.pageId();
    return (requested ? pages.find((page) => page.id === requested) : undefined)
      ?? pages.find((page) => page.home)
      ?? pages[0];
  });

  protected readonly themeVars = computed(() => themeToVars(this.document().theme));
}

/**
 * Tokens del tema. Los escalones de spacing, radio, sombra y texto viven aquí
 * una sola vez: cambiar una plantilla es cambiar estos valores, no el HTML.
 */
export function themeToVars(theme: SiteTheme): Record<string, string> {
  const density = theme.spacing === 'compact' ? 0.78 : theme.spacing === 'airy' ? 1.3 : 1;
  const scale = theme.scale ?? 1;
  const bodyFont = fontStack(theme.bodyFont ?? theme.font);
  const headingFont = fontStack(theme.headingFont ?? theme.font);
  const containerWidth = theme.containerWidth ?? 'contained';
  const surface = theme.surface ?? 'soft';
  const border = theme.border ?? 'hairline';
  const step = (rem: number) => `${(rem * density * scale).toFixed(3)}rem`;
  const surfaceBase = surfaceColor(surface, theme);
  // Los fondos reales sobre los que puede caer texto de marca. Se calculan de
  // las mismas recetas que el CSS, así que son exactamente los que el navegador
  // va a pintar detrás.
  const canvases = [theme.background, ...(['base', 'subtle', 'raised'] as const)
    .map((slot) => mixWeighted(surfaceRecipes(surface, theme)[slot]))];
  // De menos a más, en rem. Son las cuatro medidas del contrato: no hay un
  // ancho libre que el usuario pueda escribir.
  const containerWidths: Record<ContainerWidth, number> = {
    narrow: 52,
    contained: 64,
    wide: 76,
    full: 92,
  };
  return {
    '--site-primary': theme.primary,
    '--site-secondary': theme.secondary,
    '--site-background': theme.background,
    '--site-text': theme.text,
    // El texto atenuado era el texto al 62 % de opacidad, y sobre un fondo claro
    // se quedaba en 4,3. Se calcula como mezcla real con el fondo y se ajusta
    // hasta el umbral: sigue leyéndose como secundario, pero se lee.
    '--site-muted': ensureContrastAgainst(mixWeighted([[theme.text, 62], [theme.background, 38]]), canvases),
    // Se calculan por luminancia, no se fijan: `#fff` a secas dejaba el texto
    // invisible en cuanto una plantilla usaba un primario claro. Ver
    // `readableForeground` en el modelo.
    '--site-on-primary': readableForeground(theme.primary),
    '--site-on-secondary': readableForeground(theme.secondary),
    '--site-on-background': readableForeground(theme.background),
    // El color de marca **como texto**. Un primario medio —verde lima, cian,
    // naranja— se queda en 3,2 de contraste y dejaba ilegible el botón
    // secundario de media biblioteca; se ajusta conservando el matiz en vez de
    // sustituirlo por negro, y contra el fondo **más desfavorable** de los que
    // el motor genera,
    // no contra el del tema: así el mismo color se lee sobre la cabecera, sobre
    // una tarjeta y sobre la superficie sutil, sin ningún margen inventado.
    '--site-primary-readable': ensureContrastAgainst(theme.primary, canvases),
    '--site-secondary-readable': ensureContrastAgainst(theme.secondary, canvases),
    '--site-font-heading': headingFont,
    '--site-font-body': bodyFont,
    '--site-scale': String(scale),
    '--site-container-width': `${(containerWidths[containerWidth] ?? 64) * scale}rem`,
    '--site-surface-canvas': theme.background,
    '--site-surface-base': surfaceBase.base,
    '--site-surface-subtle': surfaceBase.subtle,
    '--site-surface-raised': surfaceBase.raised,
    '--site-surface-overlay': surfaceBase.overlay,
    '--site-radius-none': '0',
    '--site-radius-sm': `${Math.min(theme.radius, 8)}px`,
    '--site-radius-md': `${theme.radius}px`,
    '--site-radius-lg': `${theme.radius * 1.6}px`,
    '--site-radius-pill': theme.buttonStyle === 'square' ? '0' : theme.buttonStyle === 'rounded' ? `${theme.radius}px` : '999px',
    '--site-radius-circle': '50%',
    '--site-shadow-none': 'none',
    '--site-shadow-soft': shadowValue('soft', theme),
    '--site-shadow-medium': shadowValue('medium', theme),
    '--site-shadow-strong': shadowValue('strong', theme),
    '--site-border-none': '0',
    '--site-border-hairline': borderValue('hairline', border, theme),
    '--site-border-solid': borderValue('solid', border, theme),
    '--site-border-thick': borderValue('thick', border, theme),
    '--site-space-none': '0',
    '--site-space-xs': step(0.35),
    '--site-space-sm': step(0.7),
    '--site-space-md': step(1.25),
    '--site-space-lg': step(2.25),
    '--site-space-xl': step(3.5),
    '--site-space-2xl': step(5),
    '--site-text-xs': '0.68rem',
    '--site-text-sm': '0.82rem',
    '--site-text-md': '1rem',
    '--site-text-lg': '1.2rem',
    '--site-text-xl': '1.55rem',
    '--site-text-2xl': '2.1rem',
    '--site-text-3xl': '2.9rem',
    '--site-text-4xl': '3.8rem',
    '--site-weight-regular': '400',
    '--site-weight-medium': '520',
    '--site-weight-semibold': '640',
    '--site-weight-bold': '760',
    '--site-weight-black': '860',
  };
}

/** Una superficie es una mezcla ponderada de colores del tema. */
type SurfaceRecipe = readonly (readonly [string, number])[];
type SurfaceSet = Record<'base' | 'subtle' | 'raised' | 'overlay', SurfaceRecipe>;

/**
 * Recetas de superficie.
 *
 * Los pesos viven **una sola vez** y alimentan dos cosas: el `color-mix()` que
 * va al CSS y el color real que necesita el cálculo de contraste. Cuando cada
 * uno tenía su copia, el ajuste del color de marca se hacía contra un fondo que
 * no era el que acababa detrás del texto.
 */
function surfaceRecipes(surface: NonNullable<SiteTheme['surface']>, theme: SiteTheme): SurfaceSet {
  const background = theme.background;
  const text = theme.text;
  const { primary, secondary } = theme;
  switch (surface) {
    case 'glass':
      return {
        base: [[background, 72], ['#ffffff', 28]],
        subtle: [[background, 62], [primary, 12], ['#ffffff', 26]],
        raised: [[background, 52], [primary, 18], ['#ffffff', 30]],
        overlay: [[background, 40], [text, 12], ['#ffffff', 48]],
      };
    case 'raised':
      return {
        base: [[background, 86], ['#ffffff', 14]],
        subtle: [[background, 78], [primary, 8], ['#ffffff', 14]],
        raised: [[background, 66], [text, 12], ['#ffffff', 22]],
        overlay: [[background, 58], [text, 16], ['#ffffff', 26]],
      };
    case 'flat':
      return {
        base: [[background, 100]],
        subtle: [[background, 92], [text, 8]],
        raised: [[background, 84], [text, 16]],
        overlay: [[background, 74], [text, 26]],
      };
    case 'soft':
    default:
      return {
        base: [[background, 94], [secondary, 6]],
        subtle: [[background, 88], [primary, 12]],
        raised: [[background, 80], [text, 20]],
        overlay: [[background, 68], [text, 10], ['#ffffff', 22]],
      };
  }
}

function recipeToCss(recipe: SurfaceRecipe): string {
  if (recipe.length === 1) return recipe[0]![0];
  return `color-mix(in srgb, ${recipe.map(([color, weight]) => `${color} ${weight}%`).join(', ')})`;
}

function surfaceColor(surface: NonNullable<SiteTheme['surface']>, theme: SiteTheme): { base: string; subtle: string; raised: string; overlay: string } {
  const recipes = surfaceRecipes(surface, theme);
  return {
    base: recipeToCss(recipes.base),
    subtle: recipeToCss(recipes.subtle),
    raised: recipeToCss(recipes.raised),
    overlay: recipeToCss(recipes.overlay),
  };
}

function borderValue(step: 'hairline' | 'solid' | 'thick', current: NonNullable<SiteTheme['border']>, theme: SiteTheme): string {
  const active = current === step;
  if (step === 'hairline') return `1px solid color-mix(in srgb, ${theme.text} ${active ? 14 : 8}%, transparent)`;
  if (step === 'solid') return `${active ? 2 : 1}px solid color-mix(in srgb, ${theme.text} ${active ? 28 : 18}%, transparent)`;
  return `${active ? 4 : 3}px solid color-mix(in srgb, ${theme.text} ${active ? 34 : 24}%, transparent)`;
}

function shadowValue(step: 'soft' | 'medium' | 'strong', theme: SiteTheme): string {
  const alpha = step === 'soft' ? 12 : step === 'medium' ? 18 : 26;
  const y = step === 'soft' ? 10 : step === 'medium' ? 16 : 22;
  const blur = step === 'soft' ? 26 : step === 'medium' ? 38 : 54;
  return `${0}px ${y}px ${blur}px color-mix(in srgb, ${theme.text} ${alpha}%, transparent)`;
}
