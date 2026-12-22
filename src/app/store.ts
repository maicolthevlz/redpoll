import { signal, computed, batch } from '@preact/signals';
import type { Site, Breakpoint, RNode, Page, Style, Fragment } from '../model/types';
import { clone, findPage, uid } from '../model/core';
import { migrate } from '../model/migrate';
import { sanitizeSite } from '../model/sanitize';
import { logError } from './errors';
import * as sync from './sync';

/* ---------- Persistencia (IndexedDB con respaldo en memoria) ---------- */
const DB = 'redpoll'; const VER = 1;
let dbp: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  if (!dbp) dbp = new Promise(res => {
    try {
      const r = indexedDB.open(DB, VER);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects', { keyPath: 'id' }); if (!d.objectStoreNames.contains('blocks')) d.createObjectStore('blocks', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
  return dbp;
}
const mem: Record<string, Map<string, any>> = { projects: new Map(), blocks: new Map() };
/** false cuando el navegador no ofrece IndexedDB: los cambios viven solo en memoria y hay que avisar. */
export const persistent = signal(true);
async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const d = await db();
  if (!d) { persistent.value = false; throw new Error('nodb'); }
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode); const r = fn(t.objectStore(store));
    r.onerror = () => rej(r.error);
    // Una escritura solo cuenta cuando la transacción se confirma (cuota llena o disco lleno fallan aquí).
    if (mode === 'readwrite') { t.oncomplete = () => res(r.result as T); t.onabort = () => rej(t.error || r.error); }
    else r.onsuccess = () => res(r.result as T);
  });
}
export const storage = {
  async all(store: 'projects' | 'blocks'): Promise<any[]> { try { return await tx(store, 'readonly', s => s.getAll()); } catch { return [...mem[store].values()]; } },
  /** Guarda y falla de verdad si IndexedDB rechaza la escritura. Sin IndexedDB guarda en memoria. */
  async put(store: 'projects' | 'blocks', v: any) { mem[store].set(v.id, v); try { await tx(store, 'readwrite', s => s.put(v)); } catch (e: any) { if (e?.message !== 'nodb') throw e; } },
  async del(store: 'projects' | 'blocks', id: string) { mem[store].delete(id); try { await tx(store, 'readwrite', s => s.delete(id)); } catch (e: any) { if (e?.message !== 'nodb') throw e; } },
  async get(store: 'projects' | 'blocks', id: string) { try { return (await tx(store, 'readonly', s => s.get(id))) || mem[store].get(id); } catch { return mem[store].get(id); } }
};

/* ---------- Estado del editor ---------- */
export type LeftTab = 'layers' | 'insert' | 'pages' | 'assets' | 'data' | 'system';
export type InspTab = 'style' | 'motion' | 'interact' | 'content';
export type StyleSlot = 'base' | 'hover' | 'press' | 'focus' | `state:${string}`;

export const route = signal<{ view: 'home' } | { view: 'editor'; id: string }>({ view: 'home' });
export const site = signal<Site | null>(null);
export const pageId = signal('');
export const selected = signal<string | null>(null);
export const hovered = signal<string | null>(null);
export const bp = signal<Breakpoint>('desktop');
export const slot = signal<StyleSlot>('base');
export const leftTab = signal<LeftTab>('layers');
export const inspTab = signal<InspTab>('style');
export const sheet = signal<null | LeftTab | InspTab | 'more'>(null);
export const testMode = signal(false);
export const showTimeline = signal(false);
export const previewOpen = signal(false);
export const exportOpen = signal(false);
export const varPreview = signal<Record<string, any>>({});
export const picking = signal<null | { label: string; done: (id: string) => void }>(null);
export const toastMsg = signal<{ text: string; k: number } | null>(null);
export const saveState = signal<'saved' | 'saving' | 'error'>('saved');
export const dragging = signal(false);

export const page = computed<Page | null>(() => (site.value ? findPage(site.value, pageId.value) : null));
export const node = computed<RNode | null>(() => (page.value && selected.value ? page.value.nodes[selected.value] || null : null));

export function toast(text: string) { toastMsg.value = { text, k: Date.now() }; }

/* ---------- Historial ---------- */
const past: Site[] = []; const future: Site[] = [];
let lastKey = ''; let lastAt = 0;
export const canUndo = signal(false); export const canRedo = signal(false);
const syncHist = () => { canUndo.value = past.length > 0; canRedo.value = future.length > 0; };

/** Qué cambió en la última escritura. 'style' permite al lienzo reestilar sin reconstruir el DOM. */
export type ChangeKind = 'style' | 'full';
export let lastChange: ChangeKind = 'full';
/** Propiedades de estilo que el runtime también lee al construir (no basta con el CSS). */
const STRUCTURAL_STYLE = new Set(['overflow', 'overflowX', 'overflowY']);
export const isStyleOnlyPatch = (patch: Style) => Object.keys(patch).every(k => !STRUCTURAL_STYLE.has(k));

/* Las versiones del documento son inmutables: una vez publicadas en `site` nadie las modifica.
   Por eso un nodo que no cambió puede reutilizar el objeto de la versión anterior, y la
   interfaz (capas, inspector) solo vuelve a pintar lo que cambió. */
const sig = new WeakMap<object, string>();
const sigOf = (o: object) => { let v = sig.get(o); if (v === undefined) { v = JSON.stringify(o); sig.set(o, v); } return v; };
export function shareUnchanged(prev: Site, next: Site) {
  for (let i = 0; i < next.pages.length; i++) {
    const np = next.pages[i]; const op = prev.pages.find(x => x.id === np.id); if (!op) continue;
    let same = np.root === op.root && Object.keys(np.nodes).length === Object.keys(op.nodes).length;
    for (const id in np.nodes) {
      const a = op.nodes[id]; if (!a) { same = false; continue; }
      const b = np.nodes[id];
      if (JSON.stringify(b) === sigOf(a)) np.nodes[id] = a; else same = false;
    }
    const meta = (p: Page) => JSON.stringify([p.name, p.slug, p.title, p.description, p.root]);
    if (same && meta(np) === meta(op)) next.pages[i] = op;
  }
}

/** Única puerta de escritura del documento. `key` agrupa cambios rápidos (deslizar, escribir). */
export function mutate(fn: (s: Site, p: Page) => void, key = '', kind: ChangeKind = 'full') {
  const cur = site.value; if (!cur) return;
  const next = clone(cur); const p = findPage(next, pageId.value);
  fn(next, p);
  shareUnchanged(cur, next);
  const now = Date.now();
  if (!(key && key === lastKey && now - lastAt < 900)) { past.push(cur); if (past.length > 120) past.shift(); }
  lastKey = key; lastAt = now; future.length = 0;
  next.updated = now; lastChange = kind;
  site.value = next; syncHist(); scheduleSave();
}
export function undo() { const p = past.pop(); if (!p || !site.value) return; future.push(site.value); lastChange = 'full'; site.value = p; lastKey = ''; fixSelection(); syncHist(); scheduleSave(); }
export function redo() { const f = future.pop(); if (!f || !site.value) return; past.push(site.value); lastChange = 'full'; site.value = f; lastKey = ''; fixSelection(); syncHist(); scheduleSave(); }
function fixSelection() { const pg = page.value; if (selected.value && pg && !pg.nodes[selected.value]) selected.value = null; }

let saveT: any = 0; let firstPending = 0;
/** Guardado local agrupado: 450 ms después del último cambio y, si los cambios no paran
    (arrastrar un deslizador), como mucho cada 2 s. */
function scheduleSave() {
  saveState.value = 'saving'; clearTimeout(saveT);
  const now = Date.now(); if (!firstPending) firstPending = now;
  const wait = Math.max(0, Math.min(450, 2000 - (now - firstPending)));
  saveT = setTimeout(() => { void writeNow(); }, wait);
}
async function writeNow() {
  clearTimeout(saveT); saveT = 0; firstPending = 0;
  const s = site.value; if (!s) return;
  try { await storage.put('projects', s); saveState.value = 'saved'; afterSave(s); }
  catch (e) { saveState.value = 'error'; logError('guardado', e); }
}
export async function flushSave() { if (saveState.value === 'saving' || saveT) await writeNow(); }
// Al cerrar la pestaña o pasar la app a segundo plano se guarda lo pendiente.
if (typeof addEventListener === 'function') {
  addEventListener('pagehide', () => { void flushSave(); });
  addEventListener('visibilitychange', () => { if (typeof document !== 'undefined' && document.visibilityState === 'hidden') void flushSave(); });
}

/* ---------- Servidor (opcional) ---------- */
let syncT: any = 0;
function afterSave(s: Site) {
  if (!sync.config.value.enabled) return;
  clearTimeout(syncT);
  syncT = setTimeout(() => { void pushSite(s.id); }, 1500);
}
/** Sube el proyecto abierto. Si el servidor tiene una versión más nueva de otro dispositivo,
    se guarda como proyecto aparte y luego se sube la local: ninguna de las dos se pierde. */
export async function pushSite(id: string) {
  const s = site.value?.id === id ? site.value : await storage.get('projects', id);
  if (!s) return;
  const r = await sync.push(s);
  if (r.conflict) {
    try {
      const { site: theirs } = sync.toLocal({ remote: r.conflict, kind: sync.isLegacyStudioDoc(r.conflict.document) ? 'legacy' : 'site' } as any);
      theirs.id = uid('site'); theirs.name = `${theirs.name} (versión del servidor)`; theirs.updated = Date.now();
      await storage.put('projects', theirs);
      sync.adopt(r.conflict);
      toast('Este sitio cambió en otro dispositivo. Guardamos esa versión como proyecto aparte.');
      await sync.push(s);
    } catch (e) { logError('sincronización', e, 'conflicto'); /* el estado de sincronización ya muestra el error */ }
  }
}

export async function openProject(id: string) {
  const raw = await storage.get('projects', id);
  if (!raw) { route.value = { view: 'home' }; toast('No se encontró ese proyecto.'); return; }
  let s: Site;
  // Lo guardado antes de este arreglo puede traer SVG o enlaces sin limpiar: se sanea al abrir.
  try { s = sanitizeSite(migrate(raw)); } catch (e: any) { toast(e.message); route.value = { view: 'home' }; return; }
  past.length = 0; future.length = 0; syncHist(); lastChange = 'full';
  batch(() => { site.value = s; pageId.value = s.pages[0].id; selected.value = null; bp.value = innerWidth < 760 ? 'mobile' : 'desktop'; slot.value = 'base'; varPreview.value = {}; testMode.value = false; exportOpen.value = false; previewOpen.value = false; sheet.value = null; picking.value = null; });
  if (s.schema !== raw.schema) await storage.put('projects', s);
}
export function go(r: typeof route.value) {
  route.value = r;
  try { history.replaceState(null, '', r.view === 'editor' ? `#/p/${r.id}` : '#/'); } catch {}
}

/* ---------- Estilos por dispositivo y estado ---------- */
export function slotStyle(n: RNode, b: Breakpoint, sl: StyleSlot): Style {
  if (sl === 'base') { const s = { ...n.style.base }; if (b !== 'desktop') Object.assign(s, n.style.tablet || {}); if (b === 'mobile') Object.assign(s, n.style.mobile || {}); return s; }
  if (sl.startsWith('state:')) return { ...(n.style.states?.[sl.slice(6)] || {}) };
  return { ...((n.style as any)[sl] || {}) };
}
/** Dónde se guarda un valor según el dispositivo y el estado activos. */
export function writeStyle(n: RNode, b: Breakpoint, sl: StyleSlot, patch: Style) {
  let tgt: Style;
  if (sl === 'base') tgt = b === 'desktop' ? n.style.base : ((n.style as any)[b] ||= {});
  else if (sl.startsWith('state:')) { n.style.states ||= {}; tgt = n.style.states[sl.slice(6)] ||= {}; }
  else tgt = ((n.style as any)[sl] ||= {});
  for (const k in patch) { const v = patch[k]; if (v === '' || v === undefined || v === null) delete tgt[k]; else tgt[k] = v; }
}
export function overriddenHere(n: RNode, b: Breakpoint, k: string) { return b !== 'desktop' && (n.style as any)[b] && k in (n.style as any)[b]; }

export function setStyle(patch: Style, key = '') {
  const id = selected.value; if (!id) return;
  mutate((_, p) => { const n = p.nodes[id]; if (n) writeStyle(n, bp.value, slot.value, patch); }, key ? `${id}:${key}` : '', isStyleOnlyPatch(patch) ? 'style' : 'full');
}
export function setNode(fn: (n: RNode, s: Site, p: Page) => void, key = '') {
  const id = selected.value; if (!id) return;
  mutate((s, p) => { const n = p.nodes[id]; if (n) fn(n, s, p); }, key ? `${id}:${key}` : '');
}

/* ---------- Portapapeles y bloques ---------- */
export const clipboard = signal<Fragment | null>(null);
export interface Block { id: string; name: string; frag: Fragment; created: number }
export const blocks = signal<Block[]>([]);
export async function loadBlocks() { blocks.value = (await storage.all('blocks')).sort((a, b) => b.created - a.created); }
export async function saveBlock(name: string, frag: Fragment) { const b: Block = { id: uid('blk'), name, frag, created: Date.now() }; await storage.put('blocks', b); await loadBlocks(); }
export async function deleteBlock(id: string) { await storage.del('blocks', id); await loadBlocks(); }
