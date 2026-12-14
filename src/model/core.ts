import type { RNode, NodeType, Site, Page, Fragment, StyleSet, SceneProps, Variable, Collection, ComponentDef } from './types';
import { SCHEMA_VERSION } from './types';

let seq = 0;
export const uid = (p = 'n') =>
  p + Date.now().toString(36).slice(-4) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);

export const clone = <T>(v: T): T => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

export const FONTS: { family: string; pkg: string; label: string; kind: 'sans' | 'serif' | 'display' | 'mono' }[] = [
  { family: 'Bricolage Grotesque Variable', pkg: '@fontsource-variable/bricolage-grotesque', label: 'Bricolage Grotesque', kind: 'display' },
  { family: 'Instrument Sans Variable', pkg: '@fontsource-variable/instrument-sans', label: 'Instrument Sans', kind: 'sans' },
  { family: 'Instrument Serif', pkg: '@fontsource/instrument-serif', label: 'Instrument Serif', kind: 'serif' },
  { family: 'Fraunces Variable', pkg: '@fontsource-variable/fraunces', label: 'Fraunces', kind: 'serif' },
  { family: 'Bodoni Moda Variable', pkg: '@fontsource-variable/bodoni-moda', label: 'Bodoni Moda', kind: 'serif' },
  { family: 'Cormorant Garamond Variable', pkg: '@fontsource-variable/cormorant-garamond', label: 'Cormorant Garamond', kind: 'serif' },
  { family: 'Playfair Display Variable', pkg: '@fontsource-variable/playfair-display', label: 'Playfair Display', kind: 'serif' },
  { family: 'DM Serif Display', pkg: '@fontsource/dm-serif-display', label: 'DM Serif Display', kind: 'serif' },
  { family: 'Space Grotesk Variable', pkg: '@fontsource-variable/space-grotesk', label: 'Space Grotesk', kind: 'sans' },
  { family: 'Hanken Grotesk Variable', pkg: '@fontsource-variable/hanken-grotesk', label: 'Hanken Grotesk', kind: 'sans' },
  { family: 'Manrope Variable', pkg: '@fontsource-variable/manrope', label: 'Manrope', kind: 'sans' },
  { family: 'Onest Variable', pkg: '@fontsource-variable/onest', label: 'Onest', kind: 'sans' },
  { family: 'Inter Variable', pkg: '@fontsource-variable/inter', label: 'Inter', kind: 'sans' },
  { family: 'Archivo Variable', pkg: '@fontsource-variable/archivo', label: 'Archivo', kind: 'sans' },
  { family: 'Syne Variable', pkg: '@fontsource-variable/syne', label: 'Syne', kind: 'display' },
  { family: 'Unbounded Variable', pkg: '@fontsource-variable/unbounded', label: 'Unbounded', kind: 'display' },
  { family: 'Big Shoulders Display Variable', pkg: '@fontsource-variable/big-shoulders-display', label: 'Big Shoulders', kind: 'display' },
  { family: 'Anton', pkg: '@fontsource/anton', label: 'Anton', kind: 'display' },
  { family: 'Archivo Black', pkg: '@fontsource/archivo-black', label: 'Archivo Black', kind: 'display' },
  { family: 'JetBrains Mono Variable', pkg: '@fontsource-variable/jetbrains-mono', label: 'JetBrains Mono', kind: 'mono' }
];

export const defaultScene = (): SceneProps => ({
  source: 'primitive', primitive: 'flacon', material: 'glass', color: '#ffffff', accent: '#c9a24d',
  liquid: { color: '#f2a93b', level: 0.85 }, environment: 'studio', light: 1, fov: 30, autoRotate: 0.3,
  drag: true, float: true, pointer: true,
  poses: [{ id: 'p0', name: 'Inicio', x: 0, y: 0, scale: 1, rx: 8, ry: 0, rz: 0 }], pose: 'p0', quality: 'auto'
});

const S = (base: StyleSet['base'], extra: Partial<StyleSet> = {}): StyleSet => ({ base, ...extra });

export function makeNode(type: NodeType, over: Partial<RNode> = {}): RNode {
  const id = uid();
  const base: Record<NodeType, () => Partial<RNode>> = {
    box: () => ({ name: 'Caja', props: { tag: 'div' }, style: S({ display: 'flex', flexDirection: 'column', gap: 16, padding: 24, minHeight: 80 }) }),
    text: () => ({ name: 'Texto', props: { tag: 'p', text: 'Escribe algo que valga la pena leer.' }, style: S({ fontSize: 18, lineHeight: 1.5 }) }),
    button: () => ({ name: 'Botón', props: { tag: 'button', text: 'Empezar' }, style: S({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '14px 26px', background: 'token:accent', color: 'token:onAccent', borderRadius: 999, fontWeight: 600, cursor: 'pointer', transition: 'all .3s cubic-bezier(.23,1,.32,1)' }, { press: { scale: 0.97 } }) }),
    image: () => ({ name: 'Imagen', props: { src: '', alt: '' }, style: S({ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block', background: 'token:surface' }) }),
    video: () => ({ name: 'Video', props: { src: '', autoplay: true, loop: true, muted: true, controls: false }, style: S({ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block', background: '#000' }) }),
    svg: () => ({ name: 'Gráfico', props: { svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/></svg>' }, style: S({ width: 48, height: 48, color: 'token:ink' }) }),
    input: () => ({ name: 'Campo', props: { inputType: 'text', name: 'campo', label: 'Etiqueta', placeholder: '' }, style: S({ display: 'grid', gap: 6, width: '100%' }) }),
    scene3d: () => ({ name: 'Escena 3D', props: { scene: defaultScene() }, style: S({ width: '100%', height: 480, position: 'relative' }) }),
    repeat: () => ({ name: 'Repetidor', props: { tag: 'div', collection: '', limit: 0 }, style: S({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 20 }, { mobile: { gridTemplateColumns: '1fr' } }) }),
    instance: () => ({ name: 'Instancia', props: { component: '' }, style: S({}) })
  };
  const d = base[type]();
  return { id, type, children: [], name: d.name!, props: { ...d.props }, style: d.style!, ...over } as RNode;
}

export function newSite(name = 'Sitio sin título'): Site {
  const root = makeNode('box', { name: 'Página', props: { tag: 'main' }, style: { base: { display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body' } } });
  const page: Page = { id: uid('pg'), name: 'Inicio', slug: 'inicio', root: root.id, nodes: { [root.id]: root } };
  return {
    schema: SCHEMA_VERSION, id: uid('site'), name, created: Date.now(), updated: Date.now(),
    tokens: {
      colors: [
        { id: 'bg', name: 'Fondo', value: '#f6f5f2' },
        { id: 'surface', name: 'Superficie', value: '#e9e6df' },
        { id: 'ink', name: 'Tinta', value: '#17151c' },
        { id: 'muted', name: 'Secundario', value: '#6b6672' },
        { id: 'accent', name: 'Acento', value: '#c8102e' },
        { id: 'onAccent', name: 'Sobre acento', value: '#ffffff' }
      ],
      fonts: [
        { id: 'display', name: 'Títulos', family: 'Bricolage Grotesque Variable' },
        { id: 'body', name: 'Texto', family: 'Instrument Sans Variable' }
      ],
      radius: 14, spacing: 8
    },
    pages: [page], components: [], vars: [], collections: [], assets: [],
    settings: { lang: 'es', smoothScroll: true, cursor: { enabled: false, size: 34, color: '#c8102e', blend: 'normal', ring: true }, reducedMotion: 'respect' }
  };
}

/* ---------- Árbol ---------- */
export type Tree = { root: string; nodes: Record<string, RNode> };

export function parentOf(t: Tree, id: string): string | null {
  for (const k in t.nodes) if (t.nodes[k].children.includes(id)) return k;
  return null;
}
export function pathTo(t: Tree, id: string): string[] {
  const out: string[] = []; let cur: string | null = id;
  while (cur) { out.unshift(cur); cur = parentOf(t, cur); }
  return out;
}
export function descendants(t: Tree, id: string): string[] {
  const out: string[] = []; const walk = (k: string) => { const n = t.nodes[k]; if (!n) return; out.push(k); n.children.forEach(walk); };
  walk(id); return out;
}
export function isAncestor(t: Tree, anc: string, id: string): boolean { return descendants(t, anc).includes(id); }

export function removeNode(t: Tree, id: string) {
  if (id === t.root) return;
  const p = parentOf(t, id); if (p) t.nodes[p].children = t.nodes[p].children.filter(c => c !== id);
  descendants(t, id).forEach(k => delete t.nodes[k]);
}

export function moveNode(t: Tree, id: string, to: string, index: number) {
  if (id === t.root || isAncestor(t, id, to)) return false;
  const p = parentOf(t, id); if (!p) return false;
  const from = t.nodes[p].children; const oldIdx = from.indexOf(id);
  from.splice(oldIdx, 1);
  if (p === to && oldIdx < index) index--;
  const arr = t.nodes[to].children; arr.splice(Math.max(0, Math.min(index, arr.length)), 0, id);
  return true;
}

/** Copia un subárbol con ids nuevos. Devuelve el fragmento y el mapa viejo→nuevo. */
export function extract(t: Tree, id: string): Fragment {
  const nodes: Record<string, RNode> = {};
  descendants(t, id).forEach(k => (nodes[k] = clone(t.nodes[k])));
  return { root: id, nodes };
}
export function reid(f: Fragment): { frag: Fragment; map: Record<string, string> } {
  const map: Record<string, string> = {};
  Object.keys(f.nodes).forEach(k => (map[k] = uid()));
  const nodes: Record<string, RNode> = {};
  const swap = (s: string) => map[s] || s;
  for (const k in f.nodes) {
    const n = clone(f.nodes[k]); n.id = map[k]; n.children = n.children.map(swap);
    n.events?.forEach(ev => { ev.id = uid('ev'); ev.actions.forEach((a: any) => { if (a.target) a.target = swap(a.target); }); });
    n.motion?.forEach(m => { m.id = uid('m'); if (m.scroll?.source && map[m.scroll.source]) m.scroll.source = map[m.scroll.source]; });
    nodes[map[k]] = n;
  }
  return { frag: { ...f, root: map[f.root], nodes }, map };
}
export function insertFragment(t: Tree, f: Fragment, parent: string, index: number): string {
  const { frag } = reid(f);
  Object.assign(t.nodes, frag.nodes);
  const arr = t.nodes[parent].children; arr.splice(Math.max(0, Math.min(index, arr.length)), 0, frag.root);
  return frag.root;
}

/** Mezcla variables, colecciones y componentes que trae un fragmento sin pisar los existentes. */
export function mergeDeps(site: Site, f: Fragment) {
  f.vars?.forEach((v: Variable) => { if (!site.vars.some(x => x.name === v.name)) site.vars.push(clone(v)); });
  f.collections?.forEach((c: Collection) => { if (!site.collections.some(x => x.id === c.id)) site.collections.push(clone(c)); });
  f.components?.forEach((c: ComponentDef) => { if (!site.components.some(x => x.id === c.id)) site.components.push(clone(c)); });
}

export const CONTAINER_TYPES: NodeType[] = ['box', 'repeat', 'button'];
export const canHaveChildren = (n: RNode) => CONTAINER_TYPES.includes(n.type);

export function findPage(site: Site, id: string) { return site.pages.find(p => p.id === id) || site.pages[0]; }

/** Todas las referencias a un nodo (para avisar antes de borrar). */
export function referencesTo(site: Site, id: string): string[] {
  const out: string[] = [];
  site.pages.forEach(p => Object.values(p.nodes).forEach(n => n.events?.forEach(e => e.actions.forEach((a: any) => { if (a.target === id) out.push(n.name); }))));
  return out;
}
