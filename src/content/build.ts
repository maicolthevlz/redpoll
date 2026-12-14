import type { RNode, NodeType, Motion, Interaction, Bindings, Effects, Style, Page, Fragment, Action, Cond } from '../model/types';
import { makeNode, uid } from '../model/core';

/* Atajo para describir árboles de nodos. El resultado es JSON idéntico al que produce
   el editor: las plantillas y demos no tienen ninguna capacidad que el usuario no tenga. */

export interface T {
  t: NodeType; id?: string; n?: string;
  p?: RNode['props']; s?: Style; tb?: Style; mb?: Style; hv?: Style; pr?: Style; fc?: Style; st?: Record<string, Style>;
  m?: Motion[]; e?: Interaction[]; b?: Bindings; fx?: Effects; hidden?: boolean; c?: T[];
}

export function flatten(tree: T, nodes: Record<string, RNode> = {}): { root: string; nodes: Record<string, RNode> } {
  const walk = (x: T): string => {
    const n = makeNode(x.t);
    if (x.id) n.id = x.id;
    if (x.n) n.name = x.n;
    n.props = { ...n.props, ...(x.p || {}) };
    if (x.t === 'scene3d' && x.p?.scene) n.props.scene = { ...makeNode('scene3d').props.scene!, ...x.p.scene };
    n.style = { base: x.s || {} };
    if (x.tb) n.style.tablet = x.tb; if (x.mb) n.style.mobile = x.mb; if (x.hv) n.style.hover = x.hv; if (x.pr) n.style.press = x.pr; if (x.fc) n.style.focus = x.fc; if (x.st) n.style.states = x.st;
    if (x.m) n.motion = x.m; if (x.e) n.events = x.e; if (x.b) n.bind = x.b; if (x.fx) n.fx = x.fx; if (x.hidden) n.hidden = true;
    n.children = (x.c || []).map(walk);
    nodes[n.id] = n; return n.id;
  };
  const root = walk(tree);
  return { root, nodes };
}
export function page(name: string, slug: string, tree: T, extra: Partial<Page> = {}): Page {
  const { root, nodes } = flatten(tree); return { id: uid('pg'), name, slug, root, nodes, ...extra };
}
export function frag(tree: T, deps: Partial<Fragment> = {}): Fragment { return { ...flatten(tree), ...deps }; }

/* ---------- Atajos de nodos ---------- */
export const box = (s: Style, c: T[] = [], o: Partial<T> = {}): T => ({ t: 'box', s: { display: 'flex', flexDirection: 'column', ...s }, c, ...o });
export const txt = (tag: string, text: string, s: Style = {}, o: Partial<T> = {}): T => ({ t: 'text', p: { tag, text }, s, ...o });
export const btn = (text: string, s: Style = {}, o: Partial<T> = {}): T => ({ t: 'button', ...o, p: { text, ...(o.p || {}) }, s: { cursor: 'pointer', ...s } });
export const svg = (markup: string, s: Style = {}, o: Partial<T> = {}): T => ({ t: 'svg', p: { svg: markup }, s, ...o });

/* ---------- Atajos de interacción ---------- */
let ev = 0;
export const on = (trigger: Interaction['on'], actions: Action[], cond?: Cond[]): Interaction => ({ id: 'ev' + (ev++).toString(36) + Math.random().toString(36).slice(2, 5), on: trigger, actions, ...(cond ? { if: cond } : {}) });
export const when = (v: string, op: Cond['op'], value?: string): Cond => ({ var: v, op, value });
