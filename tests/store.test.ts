import { describe, it, expect } from 'vitest';
import { newSite, makeNode, clone } from '../src/model/core';
import { site, pageId, selected, mutate, setStyle, undo, shareUnchanged, isStyleOnlyPatch } from '../src/app/store';
import * as store from '../src/app/store';

function seed() {
  const s = newSite('Prueba');
  const p = s.pages[0];
  const a = makeNode('text', { name: 'A', props: { text: 'Hola' } });
  const b = makeNode('text', { name: 'B', props: { text: 'Adiós' } });
  p.nodes[a.id] = a; p.nodes[b.id] = b; p.nodes[p.root].children.push(a.id, b.id);
  site.value = s; pageId.value = p.id; selected.value = null;
  return { s, p, a, b };
}

describe('historial y versiones del documento', () => {
  it('reutiliza los nodos que no cambiaron y crea uno nuevo para el que sí', () => {
    const { a, b } = seed();
    const before = site.value!.pages[0];
    mutate((_, p) => { p.nodes[a.id].props.text = 'Hola de nuevo'; });
    const after = site.value!.pages[0];
    expect(after).not.toBe(before);
    expect(after.nodes[b.id]).toBe(before.nodes[b.id]);
    expect(after.nodes[a.id]).not.toBe(before.nodes[a.id]);
    expect(after.nodes[a.id].props.text).toBe('Hola de nuevo');
    // La versión anterior queda intacta: deshacer la recupera tal cual.
    expect(before.nodes[a.id].props.text).toBe('Hola');
    undo();
    expect(site.value!.pages[0].nodes[a.id].props.text).toBe('Hola');
  });

  it('una página sin cambios conserva su objeto', () => {
    const { s } = seed();
    const prev = clone(s); const next = clone(s);
    next.name = 'Otro nombre';
    shareUnchanged(prev, next);
    expect(next.pages[0]).toBe(prev.pages[0]);
  });

  it('clasifica los cambios de estilo para el lienzo', () => {
    const { a } = seed();
    selected.value = a.id;
    setStyle({ color: '#c8102e' });
    expect(store.lastChange).toBe('style');
    setStyle({ overflowX: 'auto' });
    expect(store.lastChange).toBe('full');
    mutate((_, p) => { p.nodes[a.id].name = 'Renombrado'; });
    expect(store.lastChange).toBe('full');
    expect(isStyleOnlyPatch({ padding: 12, fontSize: 18 })).toBe(true);
    expect(isStyleOnlyPatch({ overflow: 'hidden' })).toBe(false);
  });
});
