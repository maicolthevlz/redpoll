import { Component, computed, input } from '@angular/core';
import { fontStack } from '@redpoll/site-model';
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
    '--site-muted': `color-mix(in srgb, ${theme.text} 62%, transparent)`,
    '--site-on-primary': '#fff',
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

function surfaceColor(surface: NonNullable<SiteTheme['surface']>, theme: SiteTheme): { base: string; subtle: string; raised: string; overlay: string } {
  const background = theme.background;
  const text = theme.text;
  switch (surface) {
    case 'glass':
      return {
        base: `color-mix(in srgb, ${background} 72%, #ffffff 28%)`,
        subtle: `color-mix(in srgb, ${background} 62%, ${theme.primary} 12%, #ffffff 26%)`,
        raised: `color-mix(in srgb, ${background} 52%, ${theme.primary} 18%, #ffffff 30%)`,
        overlay: `color-mix(in srgb, ${background} 40%, ${text} 12%, #ffffff 48%)`,
      };
    case 'raised':
      return {
        base: `color-mix(in srgb, ${background} 86%, #ffffff 14%)`,
        subtle: `color-mix(in srgb, ${background} 78%, ${theme.primary} 8%, #ffffff 14%)`,
        raised: `color-mix(in srgb, ${background} 66%, ${text} 12%, #ffffff 22%)`,
        overlay: `color-mix(in srgb, ${background} 58%, ${text} 16%, #ffffff 26%)`,
      };
    case 'flat':
      return {
        base: background,
        subtle: `color-mix(in srgb, ${background} 92%, ${text} 8%)`,
        raised: `color-mix(in srgb, ${background} 84%, ${text} 16%)`,
        overlay: `color-mix(in srgb, ${background} 74%, ${text} 26%)`,
      };
    case 'soft':
    default:
      return {
        base: `color-mix(in srgb, ${background} 94%, ${theme.secondary} 6%)`,
        subtle: `color-mix(in srgb, ${background} 88%, ${theme.primary} 12%)`,
        raised: `color-mix(in srgb, ${background} 80%, ${text} 20%)`,
        overlay: `color-mix(in srgb, ${background} 68%, ${text} 10%, #ffffff 22%)`,
      };
  }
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
