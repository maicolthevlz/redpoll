import { describe, it, expect } from 'vitest';
import { fromLegacyStudio, isLegacyStudioDoc, contrast } from '../src/model/legacy';
import { validateSite } from '../src/model/validate';
import { migrate } from '../src/model/migrate';

const st = { align: 'start', width: 'full', spacing: { paddingBlock: { mode: 'custom', value: 16, unit: 'px' } }, border: { style: 'none' }, typography: { weight: 'regular' } };
const legacy = {
  schemaVersion: 7, id: 'a9d6', name: 'Fuego y Sal', slug: 'fuego', templateId: 'restaurante',
  createdAt: '2026-08-02T20:29:24.207Z', updatedAt: '2026-08-03T10:00:00.000Z',
  theme: { primary: '#b4321f', secondary: '#e8a33d', background: '#fbf3e7', text: '#2a1a12', font: 'Georgia', radius: 18, buttonStyle: 'pill' },
  shell: {}, assets: [{ id: 'builtin:fuego:hero', kind: 'image' }], settings: { locale: 'es' },
  pages: [
    { id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0, sections: [
      { id: 's1', type: 'section', name: 'Navbar', role: 'header', children: [{ id: 's1c', type: 'container', name: 'Contenido', children: [
        { id: 'h', type: 'heading', text: 'Fuego y Sal', level: 1, style: st },
        { id: 'b1', type: 'button', label: 'La carta', emphasis: 'secondary', link: { kind: 'page', pageId: 'p2' }, style: st },
        { id: 'b2', type: 'button', label: 'Reservar', emphasis: 'primary', link: { kind: 'url', url: 'https://ejemplo.com/reservas' }, style: st }] }] },
      { id: 's2', type: 'section', name: 'Hero', role: 'hero', children: [{ id: 's2c', type: 'container', name: 'Contenido', children: [
        { id: 'bd', type: 'badge', text: 'COCINA ABIERTA', style: st },
        { id: 'h2', type: 'heading', text: 'Brasa de encina desde 2011', level: 1, style: st },
        { id: 'pp', type: 'paragraph', text: 'Producto de temporada.', style: st },
        { id: 'im', type: 'image', assetId: 'builtin:fuego:hero', alt: 'Corte a la parrilla', ratio: '4:3', style: st },
        { id: 'c1', type: 'button', label: 'Reservar mesa', emphasis: 'primary', link: { kind: 'anchor', anchor: 'contacto' }, style: st },
        { id: 'c2', type: 'button', label: 'Ver la carta', emphasis: 'secondary', link: { kind: 'none' }, style: st }] }] },
      { id: 's3', type: 'section', name: 'Beneficios', role: 'benefits', children: [{ id: 's3c', type: 'container', name: 'Contenido', children: [
        { id: 'k1', type: 'card', style: st, children: [{ id: 'k1h', type: 'heading', level: 3, text: 'Brasa', style: st }, { id: 'k1p', type: 'paragraph', text: 'Encina y paciencia.', style: st }] },
        { id: 'k2', type: 'card', style: st, children: [{ id: 'k2h', type: 'heading', level: 3, text: 'Huerta', style: st }] },
        { id: 'ls', type: 'list', items: ['Martes a domingo', '13:00–23:30'], style: st }] }] },
      { id: 's4', type: 'section', name: 'CTA', role: 'cta', children: [{ id: 's4c', type: 'container', name: 'Contenido', children: [{ id: 'x', type: 'heading', level: 2, text: '¿Mesa para esta noche?', style: st }] }] },
      { id: 's5', type: 'section', name: 'Pie', role: 'footer', children: [{ id: 's5c', type: 'container', name: 'Contenido', children: [{ id: 'f', type: 'paragraph', text: 'Calle del Horno 4', style: st }] }] }
    ] },
    { id: 'p2', title: 'La carta', slug: '/carta', order: 1, sections: [] }
  ]
};

describe('importar proyectos de REDPOLL Studio', () => {
  it('reconoce el documento anterior y no confunde un sitio actual', () => {
    expect(isLegacyStudioDoc(legacy)).toBe(true);
    expect(isLegacyStudioDoc({ schema: 3, pages: [{ nodes: {} }] })).toBe(false);
  });

  it('conserva páginas, textos, enlaces y tema, y produce un sitio válido', () => {
    const { site, report } = fromLegacyStudio(structuredClone(legacy));
    expect(validateSite(site)).toEqual([]);
    expect(() => migrate(structuredClone(site))).not.toThrow();
    expect(site.pages.map(p => [p.name, p.slug])).toEqual([['Inicio', 'inicio'], ['La carta', 'carta']]);
    const texts = Object.values(site.pages[0].nodes).map(n => n.props.text).filter(Boolean);
    for (const t of ['Fuego y Sal', 'La carta', 'Reservar', 'COCINA ABIERTA', 'Brasa de encina desde 2011', 'Producto de temporada.', 'Reservar mesa', 'Ver la carta', 'Brasa', 'Encina y paciencia.', 'Huerta', '— Martes a domingo', '¿Mesa para esta noche?', 'Calle del Horno 4'])
      expect(texts).toContain(t);
    const byText = (t: string) => Object.values(site.pages[0].nodes).find(n => n.props.text === t)!;
    expect(byText('La carta').props.href).toBe('#/carta');
    expect(byText('Reservar').props.href).toBe('https://ejemplo.com/reservas');
    expect(byText('Reservar mesa').props.href).toBe('#contacto');
    expect(byText('Ver la carta').props.href).toBeUndefined();
    expect(site.tokens.colors.find(c => c.id === 'accent')!.value).toBe('#b4321f');
    expect(site.tokens.fonts[0].family).toBe('Fraunces Variable');
    expect(report).toMatchObject({ pages: 2, sections: 5, missingImages: 1, unknown: [] });
    expect(site.created).toBe(Date.parse(legacy.createdAt));
  });

  it('agrupa tarjetas en rejilla y botones en fila', () => {
    const { site } = fromLegacyStudio(structuredClone(legacy));
    const nodes = Object.values(site.pages[0].nodes);
    const grid = nodes.find(n => n.name === 'Rejilla de tarjetas')!;
    expect(grid.children.length).toBe(2);
    const row = nodes.find(n => n.name === 'Botones')!;
    expect(row.children.map(id => site.pages[0].nodes[id].props.text)).toEqual(['Reservar mesa', 'Ver la carta']);
  });

  it('el texto sobre el acento conserva contraste legible', () => {
    const { site } = fromLegacyStudio(structuredClone(legacy));
    const c = Object.fromEntries(site.tokens.colors.map(x => [x.id, x.value]));
    expect(contrast(c.accent, c.onAccent)).toBeGreaterThanOrEqual(4.5);
  });
});
