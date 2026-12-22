import { describe, it, expect } from 'vitest';
import { evalExpr, template, testCond, listView, resolveBinding } from '../src/runtime/expr';
import { newSite, makeNode, moveNode, removeNode, extract, insertFragment, descendants, parentOf } from '../src/model/core';
import { migrate } from '../src/model/migrate';
import { decls, siteCSS } from '../src/runtime/css';
import { sanitizeSVG } from '../src/runtime/engine';
import { SCHEMA_VERSION } from '../src/model/types';
import { JSDOM } from 'jsdom';

describe('expresiones', () => {
  const cart = listView([{ key: 'a', qty: 2, price: 10 }, { key: 'b', qty: 1, price: 5 }]);
  const scope = { cart, size: 1, item: { name: 'Rosa', price: 82 } };
  it('rutas, aritmética y filtros', () => {
    expect(evalExpr('item.price * 2', scope)).toBe(164);
    expect(evalExpr('cart.count', scope)).toBe(3);
    expect(evalExpr('cart.total', scope)).toBe(25);
    expect(template('{{ item.name | upper }} — {{ cart.total | money:USD }}', scope)).toBe('ROSA — $25');
    expect(template('{{ cart.count | plural:artículo,artículos }}', scope)).toBe('3 artículos');
  });
  it('tablas de valores', () => {
    expect(resolveBinding({ map: 'size', cases: { '0': 'S', '1': 'M' } }, scope)).toBe('M');
    expect(resolveBinding({ map: 'size', cases: {}, fallback: 'x' }, scope)).toBe('x');
  });
  it('condiciones', () => {
    expect(testCond({ var: 'size', op: '==', value: '1' }, scope)).toBe(true);
    expect(testCond({ var: 'cart', op: 'truthy' }, scope)).toBe(true);
    expect(testCond({ var: 'cart', op: 'contains', value: 'b' }, scope)).toBe(true);
    expect(testCond({ var: 'size', op: '>', value: '3' }, scope)).toBe(false);
  });
  it('no ejecuta código', () => {
    expect(() => template('{{ constructor.constructor("x")() }}', {})).not.toThrow();
  });
});

describe('árbol', () => {
  it('mueve, extrae e inserta con ids nuevos', () => {
    const s = newSite(); const pg = s.pages[0];
    const a = makeNode('box'), b = makeNode('text'), c = makeNode('text');
    Object.assign(pg.nodes, { [a.id]: a, [b.id]: b, [c.id]: c });
    pg.nodes[pg.root].children.push(a.id, b.id); a.children.push(c.id);
    expect(moveNode(pg, b.id, a.id, 0)).toBe(true);
    expect(a.children).toEqual([b.id, c.id]);
    expect(moveNode(pg, a.id, b.id, 0)).toBe(false);
    const frag = extract(pg, a.id);
    const nid = insertFragment(pg, frag, pg.root, 0);
    expect(nid).not.toBe(a.id);
    expect(descendants(pg, nid)).toHaveLength(3);
    removeNode(pg, a.id);
    expect(pg.nodes[c.id]).toBeUndefined();
    expect(parentOf(pg, nid)).toBe(pg.root);
  });
});

describe('migraciones', () => {
  it('lleva un proyecto v1 al formato actual', () => {
    const v1 = { name: 'Viejo', pages: [{ id: 'p', name: 'Inicio', slug: 'inicio', root: 'r', nodes: { r: { id: 'r', type: 'box', name: 'R', children: [], props: {}, style: { color: 'red', responsive: { mobile: { color: 'blue' } } }, animations: [] } } }], vars: [{ name: 'n', initial: 3 }] };
    const s = migrate(v1);
    expect(s.schema).toBe(SCHEMA_VERSION);
    const r = s.pages[0].nodes.r;
    expect(r.style.base.color).toBe('red');
    expect(r.style.mobile?.color).toBe('blue');
    expect(r.motion).toEqual([]);
    expect(s.vars[0].type).toBe('number');
    expect(s.tokens.colors.length).toBeGreaterThan(0);
  });
  it('rechaza archivos ajenos y versiones futuras', () => {
    expect(() => migrate({ foo: 1 })).toThrow();
    expect(() => migrate({ schema: 99, pages: [] })).toThrow();
  });
});

describe('CSS', () => {
  const s = newSite();
  it('unidades, tokens y atajos', () => {
    const c = decls({ padding: 12, opacity: 0.5, color: 'token:accent', fontFamily: 'token:display', x: 10, rotate: 4, lineHeight: 1.2 }, s);
    expect(c).toContain('padding:12px'); expect(c).toContain('opacity:0.5');
    expect(c).toContain('color:var(--rp-c-accent)'); expect(c).toContain('font-family:var(--rp-f-display)');
    expect(c).toContain('translate:10px 0px'); expect(c).toContain('rotate:4deg'); expect(c).toContain('line-height:1.2');
  });
  it('responsive y estados', () => {
    const n = makeNode('box', { style: { base: { color: 'red' }, mobile: { color: 'blue' }, states: { open: { opacity: 1 } }, hover: { color: 'green' } } });
    const css = siteCSS(s, [n]);
    expect(css).toContain(`@media (max-width:640px){.rp-${n.id}{color:blue}}`);
    expect(css).toContain(`.rp-${n.id}[data-rp-s~="open"]{opacity:1}`);
    expect(css).toContain(`:hover{color:green}`);
  });
  it('limpia SVG peligroso', () => {
    // El saneador usa el DOM del navegador (DOMPurify); en Node se le da uno de jsdom.
    const out = sanitizeSVG('<svg onload="x()"><script>alert(1)</script><a href="javascript:x">a</a><circle r="2"/></svg>', new JSDOM('').window as any);
    expect(out).not.toMatch(/onload|script|javascript/);
    expect(out).toContain('<circle');
  });
});

describe('búsquedas en colecciones', () => {
  it('from y filtros con variables', () => {
    const scope = { sel: 'b', k: 2, __cols: { piezas: [{ id: 'a', name: 'Uno', price: 10 }, { id: 'b', name: 'Dos', price: 20 }] } };
    expect(template('{{ sel | from:piezas,name }}', scope)).toBe('Dos');
    expect(template('{{ sel | from:piezas,price | mul:k }}', scope)).toBe('40');
  });
});
