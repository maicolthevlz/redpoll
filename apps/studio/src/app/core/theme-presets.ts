import type { BorderStep, ContainerWidth, SiteFont, SiteTheme, SurfaceStyle } from '@redpoll/site-model';

export type ThemePresetId =
  | 'minimal'
  | 'editorial'
  | 'elegant'
  | 'bold'
  | 'glass'
  | 'bento'
  | 'spatial'
  | 'brutalist'
  | 'clay'
  | 'dark';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  description: string;
  theme: SiteTheme;
}

export type NormalizedTheme = SiteTheme & {
  headingFont: SiteFont;
  bodyFont: SiteFont;
  scale: number;
  containerWidth: ContainerWidth;
  surface: SurfaceStyle;
  border: BorderStep;
};

const DEFAULT_THEME: NormalizedTheme = {
  primary: '#111827',
  secondary: '#ffffff',
  background: '#ffffff',
  text: '#111827',
  font: 'Inter',
  headingFont: 'Inter',
  bodyFont: 'Inter',
  scale: 1,
  radius: 0,
  buttonStyle: 'rounded',
  shadow: 'none',
  spacing: 'comfortable',
  containerWidth: 'wide',
  surface: 'soft',
  border: 'hairline',
};

export function normalizeTheme(theme: SiteTheme): NormalizedTheme {
  const headingFont = theme.headingFont ?? theme.font ?? DEFAULT_THEME.headingFont;
  const bodyFont = theme.bodyFont ?? theme.font ?? DEFAULT_THEME.bodyFont;

  return {
    ...DEFAULT_THEME,
    ...theme,
    headingFont,
    bodyFont,
    scale: theme.scale ?? DEFAULT_THEME.scale,
    containerWidth: theme.containerWidth ?? DEFAULT_THEME.containerWidth,
    surface: theme.surface ?? DEFAULT_THEME.surface,
    border: theme.border ?? DEFAULT_THEME.border,
  };
}

const theme = (value: SiteTheme): NormalizedTheme => normalizeTheme(value);

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Blanco, ritmo moderado y superficies limpias.',
    theme: theme({
      primary: '#0f172a',
      secondary: '#2563eb',
      background: '#f8fafc',
      text: '#0f172a',
      font: 'Inter',
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: 0.98,
      radius: 8,
      buttonStyle: 'rounded',
      shadow: 'none',
      spacing: 'comfortable',
      containerWidth: 'contained',
      surface: 'flat',
      border: 'hairline',
    }),
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Contraste cálido con tipografía de serifa.',
    theme: theme({
      primary: '#7c2d12',
      secondary: '#d97706',
      background: '#fff7ed',
      text: '#431407',
      font: 'Georgia',
      headingFont: 'Georgia',
      bodyFont: 'Manrope',
      scale: 1.06,
      radius: 18,
      buttonStyle: 'pill',
      shadow: 'soft',
      spacing: 'airy',
      containerWidth: 'wide',
      surface: 'soft',
      border: 'solid',
    }),
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Suave, pulido y con tarjetas elevadas.',
    theme: theme({
      primary: '#5b21b6',
      secondary: '#c084fc',
      background: '#faf5ff',
      text: '#2e1065',
      font: 'Manrope',
      headingFont: 'Space Grotesk',
      bodyFont: 'Manrope',
      scale: 1.02,
      radius: 24,
      buttonStyle: 'pill',
      shadow: 'soft',
      spacing: 'comfortable',
      containerWidth: 'wide',
      surface: 'raised',
      border: 'hairline',
    }),
  },
  {
    id: 'bold',
    name: 'Bold',
    description: 'Altos contrastes, fuerte jerarquía y gesto editorial.',
    theme: theme({
      primary: '#111827',
      secondary: '#ef4444',
      background: '#fef2f2',
      text: '#111827',
      font: 'Space Grotesk',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      scale: 1.12,
      radius: 6,
      buttonStyle: 'square',
      shadow: 'strong',
      spacing: 'compact',
      containerWidth: 'contained',
      surface: 'flat',
      border: 'thick',
    }),
  },
  {
    id: 'glass',
    name: 'Glass',
    description: 'Capas translúcidas y sensación ligera.',
    theme: theme({
      primary: '#0f766e',
      secondary: '#38bdf8',
      background: '#ecfeff',
      text: '#134e4a',
      font: 'Inter',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      scale: 1,
      radius: 22,
      buttonStyle: 'pill',
      shadow: 'soft',
      spacing: 'airy',
      containerWidth: 'wide',
      surface: 'glass',
      border: 'hairline',
    }),
  },
  {
    id: 'bento',
    name: 'Bento',
    description: 'Tarjetas contenidas, estructura ordenada y limpia.',
    theme: theme({
      primary: '#1d4ed8',
      secondary: '#06b6d4',
      background: '#eff6ff',
      text: '#172554',
      font: 'Inter',
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: 1.04,
      radius: 20,
      buttonStyle: 'rounded',
      shadow: 'soft',
      spacing: 'comfortable',
      containerWidth: 'contained',
      surface: 'raised',
      border: 'solid',
    }),
  },
  {
    id: 'spatial',
    name: 'Spatial',
    description: 'Amplio, respirado y con escala generosa.',
    theme: theme({
      primary: '#0f4c81',
      secondary: '#8b5cf6',
      background: '#f8fafc',
      text: '#0f172a',
      font: 'Manrope',
      headingFont: 'Space Grotesk',
      bodyFont: 'Manrope',
      scale: 1.1,
      radius: 26,
      buttonStyle: 'pill',
      shadow: 'soft',
      spacing: 'airy',
      containerWidth: 'full',
      surface: 'soft',
      border: 'hairline',
    }),
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    description: 'Bloques duros, bordes marcados y sin suavizado.',
    theme: theme({
      primary: '#111111',
      secondary: '#a3e635',
      background: '#f5f5f4',
      text: '#111111',
      font: 'Space Grotesk',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      scale: 1.08,
      radius: 0,
      buttonStyle: 'square',
      shadow: 'none',
      spacing: 'compact',
      containerWidth: 'wide',
      surface: 'flat',
      border: 'thick',
    }),
  },
  {
    id: 'clay',
    name: 'Clay',
    description: 'Blando, cálido y táctil, con sombras suaves.',
    theme: theme({
      primary: '#c2410c',
      secondary: '#f97316',
      background: '#fff7ed',
      text: '#431407',
      font: 'Georgia',
      headingFont: 'Georgia',
      bodyFont: 'Manrope',
      scale: 1.03,
      radius: 24,
      buttonStyle: 'pill',
      shadow: 'soft',
      spacing: 'airy',
      containerWidth: 'wide',
      surface: 'soft',
      border: 'solid',
    }),
  },
  {
    id: 'dark',
    name: 'Dark',
    description: 'Nocturno, elegante y de alto contraste.',
    theme: theme({
      primary: '#38bdf8',
      secondary: '#f59e0b',
      background: '#0f172a',
      text: '#e2e8f0',
      font: 'Inter',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      scale: 1,
      radius: 18,
      buttonStyle: 'rounded',
      shadow: 'strong',
      spacing: 'comfortable',
      containerWidth: 'wide',
      surface: 'raised',
      border: 'hairline',
    }),
  },
];

export function themePresetById(id: ThemePresetId): ThemePreset {
  return THEME_PRESETS.find((preset) => preset.id === id) ?? THEME_PRESETS[0]!;
}
