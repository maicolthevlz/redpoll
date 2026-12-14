import type { Fragment, RNode, NodeType } from '../model/types';
import { makeNode, extract, insertFragment, removeNode, parentOf, moveNode, canHaveChildren, mergeDeps, clone, uid, referencesTo, descendants } from '../model/core';
import { mutate, selected, page, site, toast, clipboard, undo, redo, showTimeline, previewOpen, saveBlock, sheet } from './store';

/** Dónde insertar: dentro del contenedor seleccionado o justo después del elemento. */
function insertionPoint(): { parent: string; index: number } {
  const pg = page.value!; const id = selected.value;
  if (!id) return { parent: pg.root, index: pg.nodes[pg.root].children.length };
  const n = pg.nodes[id];
  if (n && canHaveChildren(n) && n.type !== 'button') return { parent: id, index: n.children.length };
  const p = parentOf(pg, id) || pg.root;
  return { parent: p, index: pg.nodes[p].children.indexOf(id) + 1 };
}

export function insertFrag(f: Fragment, label = 'Elemento') {
  let newId = '';
  mutate((s, p) => { mergeDeps(s, f); const at = insertionPoint(); newId = insertFragment(p, f, at.parent, at.index); });
  selected.value = newId; toast(`${label} añadido`);
}
export function insertNode(type: NodeType, over: Partial<RNode> = {}) {
  const n = makeNode(type, over); insertFrag({ root: n.id, nodes: { [n.id]: n } }, n.name);
}

export function duplicate() {
  const id = selected.value; const pg = page.value; if (!id || !pg || id === pg.root) return;
  let nid = '';
  mutate((_, p) => { const par = parentOf(p, id)!; nid = insertFragment(p, extract(p, id), par, p.nodes[par].children.indexOf(id) + 1); });
  selected.value = nid;
}
export function remove() {
  const id = selected.value; const pg = page.value; if (!id || !pg || id === pg.root) return;
  const refs = site.value ? referencesTo(site.value, id) : [];
  const par = parentOf(pg, id);
  mutate((_, p) => removeNode(p, id));
  selected.value = par;
  toast(refs.length ? `Eliminado. Revisa las interacciones de: ${[...new Set(refs)].slice(0, 3).join(', ')}` : 'Eliminado. Deshacer con Ctrl+Z');
}
export function nudge(dir: -1 | 1) {
  const id = selected.value; const pg = page.value; if (!id || !pg) return;
  const par = parentOf(pg, id); if (!par) return;
  const i = pg.nodes[par].children.indexOf(id); const j = i + dir;
  if (j < 0 || j >= pg.nodes[par].children.length) return;
  mutate((_, p) => moveNode(p, id, par, dir > 0 ? j + 1 : j));
}
export function selectParent() { const pg = page.value; if (pg && selected.value) selected.value = parentOf(pg, selected.value) || selected.value; }
export function wrap() {
  const id = selected.value; const pg = page.value; if (!id || !pg || id === pg.root) return;
  const box = makeNode('box', { name: 'Grupo', style: { base: { display: 'flex', flexDirection: 'column', gap: 16 } } });
  mutate((_, p) => { const par = parentOf(p, id)!; const i = p.nodes[par].children.indexOf(id); p.nodes[box.id] = clone(box); p.nodes[par].children.splice(i, 1, box.id); p.nodes[box.id].children = [id]; });
  selected.value = box.id;
}
export function unwrap() {
  const id = selected.value; const pg = page.value; if (!id || !pg || id === pg.root) return;
  const n = pg.nodes[id]; if (!n.children.length) return;
  mutate((_, p) => { const par = parentOf(p, id)!; const i = p.nodes[par].children.indexOf(id); p.nodes[par].children.splice(i, 1, ...p.nodes[id].children); delete p.nodes[id]; });
  selected.value = null;
}
export function copy() { const id = selected.value; const pg = page.value; if (!id || !pg) return; clipboard.value = extract(pg, id); toast('Copiado'); }
export function paste() { if (clipboard.value) insertFrag(clipboard.value, 'Pegado'); }

/** Convierte la selección en componente reutilizable y deja una instancia en su lugar. */
export function makeComponent() {
  const id = selected.value; const pg = page.value; if (!id || !pg || id === pg.root) return;
  const f = extract(pg, id); const cid = uid('cmp'); const name = pg.nodes[id].name;
  const inst = makeNode('instance', { name, props: { component: cid } });
  mutate((s, p) => {
    s.components.push({ id: cid, name, root: f.root, nodes: f.nodes, variants: Object.keys(f.nodes[f.root].style.states || {}) });
    const par = parentOf(p, id)!; const i = p.nodes[par].children.indexOf(id);
    descendants(p, id).forEach(k => k !== id && delete p.nodes[k]); delete p.nodes[id];
    p.nodes[inst.id] = inst; p.nodes[par].children.splice(i, 1, inst.id);
  });
  selected.value = inst.id; toast(`"${name}" ahora es un componente`);
}
/** Desvincula una instancia: la convierte en nodos normales editables. */
export function detachInstance() {
  const id = selected.value; const pg = page.value; const s = site.value; if (!id || !pg || !s) return;
  const n = pg.nodes[id]; const comp = s.components.find(c => c.id === n.props.component); if (!comp) return;
  mutate((_, p) => {
    const par = parentOf(p, id)!; const i = p.nodes[par].children.indexOf(id);
    const nid = insertFragment(p, { root: comp.root, nodes: comp.nodes }, par, i);
    p.nodes[par].children = p.nodes[par].children.filter(c => c !== id); delete p.nodes[id]; selected.value = nid;
  });
}
export async function saveSelectionAsBlock() {
  const id = selected.value; const pg = page.value; const s = site.value; if (!id || !pg || !s) return;
  const f = extract(pg, id);
  const used = JSON.stringify(f.nodes);
  f.vars = s.vars.filter(v => used.includes(v.name)); f.collections = s.collections.filter(c => used.includes(c.id));
  f.components = s.components.filter(c => used.includes(c.id));
  await saveBlock(pg.nodes[id].name, f); toast('Guardado en Mis bloques. Disponible en todos tus proyectos.');
}

export function handleKey(e: { key: string; meta: boolean; shift: boolean; alt?: boolean }): boolean {
  const k = e.key.toLowerCase();
  if (e.meta && k === 'z') { e.shift ? redo() : undo(); return true; }
  if (e.meta && k === 'y') { redo(); return true; }
  if (e.meta && k === 'd') { duplicate(); return true; }
  if (e.meta && k === 'c') { copy(); return true; }
  if (e.meta && k === 'v') { paste(); return true; }
  if (e.meta && k === 'g') { e.shift ? unwrap() : wrap(); return true; }
  if (e.meta && k === 'p') { previewOpen.value = true; return true; }
  if (!e.meta && (k === 'delete' || k === 'backspace')) { remove(); return true; }
  if (k === 'escape') { if (sheet.value) sheet.value = null; else selectParent(); return true; }
  if (k === 'arrowup' && e.alt) { nudge(-1); return true; }
  if (k === 'arrowdown' && e.alt) { nudge(1); return true; }
  if (k === 't' && !e.meta) { showTimeline.value = !showTimeline.value; return true; }
  return false;
}
