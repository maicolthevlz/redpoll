import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fromLegacyStudio } from '../src/model/legacy';
import { validateSite } from '../src/model/validate';

/* Conversión de un almacén real de REDPOLL Studio (App_Data/sites.json de la API .NET).
   Solo corre si REDPOLL_LEGACY_FIXTURE apunta a una copia del archivo: los datos del usuario no van al repositorio. */
const path = process.env.REDPOLL_LEGACY_FIXTURE;
describe.skipIf(!path)('almacén real de REDPOLL Studio', () => {
  it('convierte todos los proyectos sin perder texto', () => {
    const rows = JSON.parse(readFileSync(path!, 'utf8'));
    const summary: any[] = [];
    for (const r of rows) {
      const texts: string[] = [];
      const walk = (n: any) => { for (const k of ['text', 'label']) if (n[k]) texts.push(String(n[k])); (n.items || []).forEach((i: string) => texts.push('— ' + i)); (n.children || []).forEach(walk); };
      r.document.pages.forEach((p: any) => p.sections.forEach(walk));
      const { site, report } = fromLegacyStudio(structuredClone(r.document));
      expect(validateSite(site)).toEqual([]);
      const out = new Set(site.pages.flatMap(p => Object.values(p.nodes).map(n => n.props.text)));
      const lost = texts.filter(t => !out.has(t));
      expect(lost).toEqual([]);
      summary.push({ name: r.name, pages: report.pages, sections: report.sections, nodes: report.nodes, texts: texts.length, missingImages: report.missingImages, unknown: report.unknown.join(',') });
    }
    console.table(summary);
  });
});
