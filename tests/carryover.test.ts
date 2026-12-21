import { describe, expect, it } from 'vitest';
import { carryOverPrevious, carriedId, CARRYOVER_MARK, PREVIOUS_KEY } from '../src/app/carryover';

class MemLS { m = new Map<string, string>(); getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; } setItem(k: string, v: string) { this.m.set(k, String(v)); } removeItem(k: string) { this.m.delete(k); } }
const mkStore = (fail = false) => { const m = new Map<string, any>(); return { m, all: async () => [...m.values()], put: async (_: 'projects', v: any) => { if (fail) throw new Error('quota'); m.set(v.id, v); } }; };

const doc = (id: string, name: string) => ({
  schemaVersion: 7, id, name, slug: 'x', templateId: 'maximal', createdAt: '2026-08-02T20:16:38.597Z', updatedAt: '2026-08-03T10:00:00.000Z',
  theme: { primary: '#6c3cff', secondary: '#ffd21f', background: '#fff3df', text: '#1b1630', fontFamily: 'Georgia' },
  pages: [{ id: 'p1', name: 'Inicio', slug: 'inicio', sections: [{ id: 's1', type: 'hero', blocks: [{ id: 'b1', type: 'heading', content: { text: 'Hola' } }] }] }]
});

describe('traer proyectos de la versión anterior', () => {
  it('importa una vez, conserva el original y no duplica', async () => {
    const ls = new MemLS() as any as Storage; const st = mkStore();
    const raw = JSON.stringify([doc('a-1', 'Uno'), doc('b-2', 'Dos'), { basura: true }]);
    ls.setItem(PREVIOUS_KEY, raw);
    const r = await carryOverPrevious(st, ls);
    expect(r).toEqual({ imported: 2, skipped: 1, missingImages: 0 });
    expect([...st.m.keys()].sort()).toEqual([carriedId('a-1'), carriedId('b-2')]);
    expect(st.m.get(carriedId('a-1')).name).toBe('Uno');
    expect(ls.getItem(PREVIOUS_KEY)).toBe(raw);
    expect(ls.getItem(CARRYOVER_MARK)).toBeTruthy();
    expect(await carryOverPrevious(st, ls)).toBeNull();
    expect(st.m.size).toBe(2);
  });

  it('si el guardado falla no marca la tarea y reintenta después', async () => {
    const ls = new MemLS() as any as Storage;
    ls.setItem(PREVIOUS_KEY, JSON.stringify([doc('a-1', 'Uno')]));
    await expect(carryOverPrevious(mkStore(true), ls)).rejects.toThrow('quota');
    expect(ls.getItem(CARRYOVER_MARK)).toBeNull();
    const ok = mkStore();
    expect((await carryOverPrevious(ok, ls))?.imported).toBe(1);
  });

  it('sin datos anteriores no hace nada', async () => {
    const ls = new MemLS() as any as Storage;
    expect(await carryOverPrevious(mkStore(), ls)).toBeNull();
    expect(ls.getItem(CARRYOVER_MARK)).toBeNull();
  });

});
