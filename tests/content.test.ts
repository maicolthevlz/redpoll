import { describe, it, expect } from 'vitest';
import { vitrea } from '../src/content/demos/vitrea';
import { pulso } from '../src/content/demos/pulso';
import { niebla } from '../src/content/demos/niebla';
import { validateSite } from '../src/model/validate';
import { migrate } from '../src/model/migrate';
import { newSite, insertFragment, mergeDeps } from '../src/model/core';
import { ELEMENTS, COMPOSITIONS } from '../src/app/library';

const NATIVE = new Set(['box', 'text', 'button', 'image', 'video', 'svg', 'input', 'scene3d', 'repeat', 'instance']);

describe('demos nativas', () => {
  for (const [name, make] of [['Vitrea', vitrea], ['Pulso', pulso], ['Niebla', niebla]] as const) {
    it(`${name}: referencias completas, solo nodos nativos y sobrevive a migrate()`, () => {
      const s = make();
      expect(validateSite(s)).toEqual([]);
      for (const n of Object.values(s.pages[0].nodes)) expect(NATIVE.has(n.type)).toBe(true);
      const json = JSON.stringify(s);
      expect(json).not.toMatch(/<script/i);
      const again = migrate(JSON.parse(json));
      expect(JSON.stringify(again.pages)).toBe(JSON.stringify(s.pages));
    });
  }
});

describe('biblioteca', () => {
  for (const it_ of [...ELEMENTS, ...COMPOSITIONS]) {
    it(`"${it_.name}" se inserta y queda consistente`, () => {
      const s = newSite(); const pg = s.pages[0]; const f = it_.make();
      mergeDeps(s, f); insertFragment(pg, f, pg.root, 0); insertFragment(pg, it_.make(), pg.root, 0);
      expect(validateSite(s)).toEqual([]);
    });
  }
});
