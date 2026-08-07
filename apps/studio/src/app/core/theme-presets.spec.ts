import { CONTAINER_WIDTHS, BORDER_STEPS } from '@redpoll/site-model';

import { THEME_PRESETS, normalizeTheme, themePresetById } from './theme-presets';

const PEDIDOS = ['minimal', 'elegant', 'bold', 'glass', 'bento', 'spatial', 'brutalist', 'clay', 'dark'];

describe('Presets visuales', () => {
  it('están los nueve que pedía el encargo, y son datos, no hojas de estilo', () => {
    const ids = THEME_PRESETS.map((preset) => preset.id);

    for (const pedido of PEDIDOS) expect(ids).toContain(pedido);
    // Cada preset es un tema tipado: si esto fuera CSS suelto, no habría objeto.
    expect(THEME_PRESETS.every((preset) => typeof preset.theme === 'object')).toBe(true);
  });

  it('cada preset habla el vocabulario cerrado del contrato', () => {
    for (const preset of THEME_PRESETS) {
      const theme = normalizeTheme(preset.theme);
      expect(CONTAINER_WIDTHS).toContain(theme.containerWidth);
      expect(BORDER_STEPS).toContain(theme.border);
      expect(['flat', 'soft', 'raised', 'glass']).toContain(theme.surface);
      expect(['compact', 'comfortable', 'airy']).toContain(theme.spacing);
    }
  });

  it('los nueve son distintos entre sí: un preset que no cambia nada no es un preset', () => {
    const huellas = THEME_PRESETS.map((preset) => JSON.stringify(normalizeTheme(preset.theme)));

    expect(new Set(huellas).size).toBe(THEME_PRESETS.length);
  });

  it('normalizar rellena lo que el documento no trae, sin inventar colores', () => {
    // Un documento de schema 7 anterior al motor de temas: sin fuentes por
    // papel, sin ancho, sin superficie y sin borde.
    const antiguo = {
      primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f',
      font: 'Georgia' as const, radius: 18, buttonStyle: 'pill' as const,
      shadow: 'strong' as const, spacing: 'comfortable' as const,
    };

    const tema = normalizeTheme(antiguo);

    // Los colores que ya había se respetan: normalizar no es reestilizar.
    expect(tema.primary).toBe('#e52c4f');
    expect(tema.background).toBe('#fff3df');
    // Las fuentes por papel heredan de la única que había.
    expect(tema.headingFont).toBe('Georgia');
    expect(tema.bodyFont).toBe('Georgia');
    expect(tema.scale).toBe(1);
    expect(CONTAINER_WIDTHS).toContain(tema.containerWidth);
    expect(tema.surface).toBeTruthy();
    expect(tema.border).toBeTruthy();
  });

  it('normalizar no pierde lo que el documento sí trae', () => {
    const tema = normalizeTheme({
      ...themePresetById('dark').theme, headingFont: 'Manrope', scale: 1.15, containerWidth: 'narrow',
    });

    expect(tema.headingFont).toBe('Manrope');
    expect(tema.scale).toBe(1.15);
    expect(tema.containerWidth).toBe('narrow');
  });

  it('pedir un preset que no existe devuelve el primero en vez de romper el editor', () => {
    // Un tema es apariencia: quedarse sin ella no justifica tirar la sesión de
    // trabajo del usuario. Cae al primero, y siempre devuelve un tema completo.
    const caido = themePresetById('inexistente' as never);

    expect(caido).toBe(THEME_PRESETS[0]);
    expect(normalizeTheme(caido.theme).containerWidth).toBeTruthy();
  });
});
