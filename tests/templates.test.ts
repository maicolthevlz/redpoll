import { describe, it, expect } from 'vitest';
import { BUSINESS_TEMPLATES } from '../src/content/templates';
import { validateSite } from '../src/model/validate';
import { migrate } from '../src/model/migrate';
import { contrast } from '../src/model/legacy';
import { siteCSS } from '../src/runtime/css';

describe.each(BUSINESS_TEMPLATES.map(t => [t.name, t] as const))('plantilla %s', (_, t) => {
  const s = t.make();
  it('es un sitio válido que sobrevive a la migración', () => {
    expect(validateSite(s)).toEqual([]);
    expect(() => migrate(structuredClone(s))).not.toThrow();
    expect(s.pages.length).toBeGreaterThan(0);
  });
  it('cada enlace interno apunta a una página o a un ancla existente', () => {
    const slugs = new Set(s.pages.map(p => p.slug));
    for (const p of s.pages) {
      const anchors = Object.values(p.nodes).map(n => n.props.anchor).filter(Boolean) as string[];
      expect(new Set(anchors).size).toBe(anchors.length);
      for (const n of Object.values(p.nodes)) {
        const h = n.props.href; if (!h || !h.startsWith('#')) continue;
        if (h.startsWith('#/')) expect(slugs, `${p.name}: ${n.name} → ${h}`).toContain(h.slice(2));
        else expect(anchors, `${p.name}: ${n.name} → ${h}`).toContain(h.slice(1));
      }
    }
  });
  it('los colores del tema se leen (contraste AA)', () => {
    const c = Object.fromEntries(s.tokens.colors.map(x => [x.id, x.value]));
    expect(contrast(c.ink, c.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(c.ink, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.muted, c.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
  });
  it('tiene estilos para móvil y genera CSS sin tokens sin resolver', () => {
    for (const p of s.pages) {
      const nodes = Object.values(p.nodes);
      expect(nodes.some(n => n.style.mobile)).toBe(true);
      const css = siteCSS(s, nodes);
      expect(css).not.toMatch(/token:/);
    }
  });
});
