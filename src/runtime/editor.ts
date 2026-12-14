import type { Engine } from './engine';
import { previewMotion } from './motion';

/* Puente del lienzo: corre dentro del iframe en modo edición. Dibuja la selección,
   gestiona arrastrar, soltar, redimensionar y la edición de texto, y habla con el
   editor por postMessage. Ningún cambio se aplica aquí: todo vuelve al modelo. */

type Out = (msg: any) => void;
const CONTAINERS = new Set(['box', 'repeat', 'button']);

export class EditBridge {
  private ov: HTMLElement; private hov: HTMLElement; private sel: HTMLElement; private tag: HTMLElement; private drop: HTMLElement; private svg: SVGSVGElement;
  selected: string | null = null; hovered: string | null = null;
  pick = false; showLinks = true; private editing: HTMLElement | null = null;
  private drag: null | { id: string; el: HTMLElement; sx: number; sy: number; mode: 'pending' | 'move' | 'abs' | 'resize'; handle?: string; ox?: number; oy?: number; ow?: number; oh?: number; touch: boolean; timer?: any; target?: { parent: string; index: number } | null } = null;
  private raf = 0;
  constructor(private eng: Engine, private send: Out) {
    const d = eng.doc;
    const st = d.createElement('style'); st.textContent = `
#rp-ov{position:absolute;left:0;top:0;width:0;height:0;z-index:2147483600;pointer-events:none;font:500 11px/1 "Instrument Sans Variable",system-ui,sans-serif}
#rp-ov .b{position:absolute;box-sizing:border-box;pointer-events:none}
#rp-ov .hov{border:1px solid #c8102e88}
#rp-ov .sel{border:1.5px solid #c8102e;box-shadow:0 0 0 1px #fff6}
#rp-ov .tag{position:absolute;left:-1.5px;top:-24px;background:#c8102e;color:#fff;padding:5px 8px;border-radius:6px 6px 6px 0;white-space:nowrap;letter-spacing:.01em}
#rp-ov .tag.in{top:2px;left:2px;border-radius:6px}
#rp-ov .h{position:absolute;width:12px;height:12px;border-radius:50%;background:#c8102e;border:2px solid #fff;box-shadow:0 1px 3px #0005;pointer-events:auto;touch-action:none}
#rp-ov .h[data-h=e]{right:-7px;top:50%;margin-top:-6px;cursor:ew-resize}
#rp-ov .h[data-h=s]{bottom:-7px;left:50%;margin-left:-6px;cursor:ns-resize}
#rp-ov .h[data-h=se]{right:-7px;bottom:-7px;cursor:nwse-resize}
#rp-ov .drop{background:#c8102e;border-radius:2px}
#rp-ov .drop.into{background:#c8102e1f;border:1.5px dashed #c8102e}
#rp-ov svg{position:absolute;left:0;top:0;overflow:visible}
@media (pointer:coarse){#rp-ov .h{width:20px;height:20px;margin:0}#rp-ov .h[data-h=e]{right:-11px;margin-top:-10px}#rp-ov .h[data-h=s]{bottom:-11px;margin-left:-10px}#rp-ov .h[data-h=se]{right:-11px;bottom:-11px}}
[data-rp-ghost]{opacity:.55}
[contenteditable]{outline:2px dashed #c8102e!important;outline-offset:4px;cursor:text}
html.rp-picking,html.rp-picking *{cursor:crosshair!important}
`; d.head.appendChild(st);
    this.ov = d.createElement('div'); this.ov.id = 'rp-ov';
    this.hov = this.box('hov'); this.sel = this.box('sel'); this.drop = this.box('drop');
    this.tag = d.createElement('div'); this.tag.className = 'tag'; this.sel.appendChild(this.tag);
    for (const h of ['e', 's', 'se']) { const k = d.createElement('div'); k.className = 'h'; k.dataset.h = h; this.sel.appendChild(k); }
    this.svg = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.ov.appendChild(this.svg);
    d.body.appendChild(this.ov);
    this.bind();
    const loop = () => { this.raf = eng.win.requestAnimationFrame(loop); this.layout(); };
    loop();
  }
  private box(c: string) { const b = this.eng.doc.createElement('div'); b.className = 'b ' + c; b.style.display = 'none'; this.ov.appendChild(b); return b; }
  private idOf(t: EventTarget | null): string | null {
    const el = (t as HTMLElement)?.closest?.('[data-rp-id]') as HTMLElement | null;
    return el && !el.closest('#rp-ov') ? el.getAttribute('data-rp-id') : null;
  }
  elOf(id: string | null): HTMLElement | null {
    if (!id) return null;
    return this.eng.doc.querySelector(`[data-rp-id="${id}"]:not([data-rp-ghost])`) || this.eng.doc.querySelector(`[data-rp-id="${id}"]`);
  }
  private node(id: string) { return this.eng.page.nodes[id]; }
  private parentId(id: string) { for (const k in this.eng.page.nodes) if (this.eng.page.nodes[k].children.includes(id)) return k; return null; }

  private place(b: HTMLElement, el: HTMLElement | null) {
    if (!el || !el.isConnected || el.hasAttribute('data-rp-hide')) { b.style.display = 'none'; return null; }
    const r = el.getBoundingClientRect(); const w = this.eng.win;
    b.style.display = 'block'; b.style.left = r.left + w.scrollX + 'px'; b.style.top = r.top + w.scrollY + 'px'; b.style.width = r.width + 'px'; b.style.height = r.height + 'px';
    return r;
  }
  layout() {
    this.place(this.hov, this.hovered && this.hovered !== this.selected && !this.drag ? this.elOf(this.hovered) : null);
    const r = this.place(this.sel, this.elOf(this.selected));
    if (r && this.selected) {
      const n = this.node(this.selected); const name = n?.name || '';
      if (this.tag.textContent !== name) this.tag.textContent = name;
      this.tag.classList.toggle('in', r.top + this.eng.win.scrollY < 26);
      const root = this.selected === this.eng.page.root;
      this.sel.querySelectorAll<HTMLElement>('.h').forEach(h => (h.style.display = root || n?.locked ? 'none' : ''));
    }
    this.drawLinks();
  }
  private lastLinks = '';
  private drawLinks() {
    const id = this.selected; const n = id ? this.node(id) : null;
    const targets = new Set<string>();
    if (this.showLinks && n?.events) for (const e of n.events) for (const a of e.actions as any[]) if (a.target && !a.target.startsWith('$')) targets.add(a.target);
    const from = this.elOf(id); const w = this.eng.win;
    let html = '';
    if (from && targets.size) {
      const a = from.getBoundingClientRect(); const ax = a.left + a.width / 2 + w.scrollX, ay = a.top + a.height / 2 + w.scrollY;
      targets.forEach(t => {
        const el = this.elOf(t); if (!el || el === from) return;
        const b = el.getBoundingClientRect(); const bx = b.left + b.width / 2 + w.scrollX, by = b.top + b.height / 2 + w.scrollY;
        const mx = (ax + bx) / 2, my = Math.min(ay, by) - 60;
        html += `<path d="M${ax} ${ay} Q${mx} ${my} ${bx} ${by}" fill="none" stroke="#c8102e" stroke-width="1.5" stroke-dasharray="5 5"/><circle cx="${ax}" cy="${ay}" r="4" fill="#c8102e"/><circle cx="${bx}" cy="${by}" r="6" fill="#fff" stroke="#c8102e" stroke-width="2"/>`;
        html += `<rect x="${b.left + w.scrollX}" y="${b.top + w.scrollY}" width="${b.width}" height="${b.height}" fill="#c8102e10" stroke="#c8102e66" stroke-dasharray="3 4"/>`;
      });
    }
    if (html !== this.lastLinks) { this.svg.innerHTML = html; this.lastLinks = html; }
  }
  select(id: string | null, tell = true) {
    this.selected = id; this.layout();
    if (tell) this.send({ type: 'select', id });
  }

  private bind() {
    const d = this.eng.doc, w = this.eng.win;
    d.addEventListener('click', e => { if (!this.editing || !this.editing.contains(e.target as Node)) e.preventDefault(); }, true);
    d.addEventListener('submit', e => e.preventDefault(), true);
    d.addEventListener('pointermove', e => {
      if (this.drag) return this.dragMove(e);
      const id = this.idOf(e.target); if (id !== this.hovered) { this.hovered = id; this.send({ type: 'hover', id }); }
    });
    d.addEventListener('pointerleave', () => { this.hovered = null; this.send({ type: 'hover', id: null }); });
    d.addEventListener('pointerdown', e => this.down(e), true);
    d.addEventListener('pointerup', e => this.up(e));
    d.addEventListener('pointercancel', () => this.cancelDrag());
    d.addEventListener('touchmove', e => { if (this.drag && this.drag.mode !== 'pending') e.preventDefault(); }, { passive: false });
    d.addEventListener('dblclick', e => { const id = this.idOf(e.target); if (id) this.editText(id); });
    d.addEventListener('keydown', e => {
      if (this.editing) { if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); this.editing.blur(); } return; }
      const t = e.target as HTMLElement; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      this.send({ type: 'key', key: e.key, meta: e.metaKey || e.ctrlKey, shift: e.shiftKey, alt: e.altKey });
      if ([' ', 'ArrowUp', 'ArrowDown', 'Backspace', 'Delete'].includes(e.key) || (e.metaKey || e.ctrlKey) && 'zydcvgs'.includes(e.key.toLowerCase())) e.preventDefault();
    });
    w.addEventListener('scroll', () => this.send({ type: 'scroll', y: w.scrollY }), { passive: true });
  }
  private down(e: PointerEvent) {
    if (this.editing && this.editing.contains(e.target as Node)) return;
    const h = (e.target as HTMLElement).closest?.('.h') as HTMLElement | null;
    if (h && this.selected) {
      e.preventDefault(); e.stopPropagation();
      const el = this.elOf(this.selected)!; const r = el.getBoundingClientRect();
      this.drag = { id: this.selected, el, sx: e.clientX, sy: e.clientY, mode: 'resize', handle: h.dataset.h, ow: r.width, oh: r.height, touch: e.pointerType !== 'mouse' };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId); return;
    }
    const id = this.idOf(e.target); if (!id) return;
    if (this.pick) { e.preventDefault(); e.stopPropagation(); this.send({ type: 'picked', id }); return; }
    if (e.button && e.button !== 0) return;
    const el = this.elOf(id)!; const touch = e.pointerType !== 'mouse';
    this.drag = { id, el, sx: e.clientX, sy: e.clientY, mode: 'pending', touch };
    if (touch && id === this.selected && id !== this.eng.page.root) {
      this.drag.timer = setTimeout(() => { if (this.drag?.mode === 'pending') this.startMove(); }, 380);
    }
  }
  private startMove() {
    const dr = this.drag!; const n = this.node(dr.id); if (!n || dr.id === this.eng.page.root || n.locked) { this.drag = null; return; }
    const cs = this.eng.win.getComputedStyle(dr.el);
    if (cs.position === 'absolute' || cs.position === 'fixed') { dr.mode = 'abs'; dr.ox = parseFloat(cs.left) || 0; dr.oy = parseFloat(cs.top) || 0; }
    else dr.mode = 'move';
    if (this.selected !== dr.id) this.select(dr.id);
    dr.el.style.opacity = '.55'; this.send({ type: 'dragging', on: true });
    try { this.eng.win.navigator.vibrate?.(8); } catch {}
  }
  private dragMove(e: PointerEvent) {
    const dr = this.drag!; const dx = e.clientX - dr.sx, dy = e.clientY - dr.sy;
    if (dr.mode === 'pending') {
      if (Math.hypot(dx, dy) > 6) { if (dr.touch) { clearTimeout(dr.timer); this.drag = null; return; } this.startMove(); }
      return;
    }
    if (dr.mode === 'resize') {
      if (dr.handle!.includes('e')) dr.el.style.width = Math.max(8, dr.ow! + dx) + 'px';
      if (dr.handle!.includes('s')) dr.el.style.height = Math.max(8, dr.oh! + dy) + 'px';
      return;
    }
    if (dr.mode === 'abs') { dr.el.style.left = dr.ox! + dx + 'px'; dr.el.style.top = dr.oy! + dy + 'px'; return; }
    dr.target = this.dropTarget(e.clientX, e.clientY, dr.id);
  }
  private dropTarget(x: number, y: number, dragId: string): { parent: string; index: number } | null {
    const d = this.eng.doc; const dragEl = this.drag!.el;
    dragEl.style.pointerEvents = 'none';
    const under = d.elementFromPoint(x, y) as HTMLElement | null;
    dragEl.style.pointerEvents = '';
    const tid = this.idOf(under); this.drop.style.display = 'none'; this.drop.classList.remove('into');
    if (!tid || tid === dragId) return null;
    const tel = this.elOf(tid)!; if (dragEl.contains(tel)) return null;
    const tn = this.node(tid); if (!tn) return null;
    const r = tel.getBoundingClientRect(); const w = this.eng.win;
    const parent = this.parentId(tid);
    const pel = parent ? this.elOf(parent) : null; const pcs = pel ? w.getComputedStyle(pel) : null;
    const horiz = !!pcs && ((pcs.display.includes('flex') && pcs.flexDirection.startsWith('row')) || (pcs.display.includes('grid') && r.width < pel!.getBoundingClientRect().width * 0.8));
    const rel = horiz ? (x - r.left) / r.width : (y - r.top) / r.height;
    const isCont = CONTAINERS.has(tn.type) && tn.type !== 'button';
    if (isCont && (tn.children.length === 0 ? rel > 0.15 && rel < 0.85 : rel > 0.3 && rel < 0.7) || !parent) {
      this.place(this.drop, tel); this.drop.classList.add('into');
      return { parent: tid, index: tn.children.length };
    }
    const after = rel >= 0.5; const sib = this.node(parent!).children; const idx = sib.indexOf(tid) + (after ? 1 : 0);
    this.drop.style.display = 'block';
    if (horiz) { this.drop.style.left = (after ? r.right : r.left) + w.scrollX - 1.5 + 'px'; this.drop.style.top = r.top + w.scrollY + 'px'; this.drop.style.width = '3px'; this.drop.style.height = r.height + 'px'; }
    else { this.drop.style.left = r.left + w.scrollX + 'px'; this.drop.style.top = (after ? r.bottom : r.top) + w.scrollY - 1.5 + 'px'; this.drop.style.width = r.width + 'px'; this.drop.style.height = '3px'; }
    return { parent: parent!, index: idx };
  }
  private up(e: PointerEvent) {
    const dr = this.drag; if (!dr) return; clearTimeout(dr.timer); this.drag = null;
    dr.el.style.opacity = ''; this.drop.style.display = 'none';
    if (dr.mode === 'pending') { const id = this.idOf(e.target); if (id && !this.pick) this.select(id); return; }
    this.send({ type: 'dragging', on: false });
    if (dr.mode === 'resize') { const patch: any = {}; if (dr.handle!.includes('e')) patch.width = Math.round(parseFloat(dr.el.style.width)); if (dr.handle!.includes('s')) patch.height = Math.round(parseFloat(dr.el.style.height)); this.send({ type: 'style', id: dr.id, patch }); return; }
    if (dr.mode === 'abs') { this.send({ type: 'style', id: dr.id, patch: { left: Math.round(parseFloat(dr.el.style.left)), top: Math.round(parseFloat(dr.el.style.top)) } }); return; }
    if (dr.target) this.send({ type: 'move', id: dr.id, parent: dr.target.parent, index: dr.target.index });
  }
  private cancelDrag() { if (!this.drag) return; clearTimeout(this.drag.timer); this.drag.el.style.opacity = ''; this.drag = null; this.drop.style.display = 'none'; }

  editText(id: string) {
    const n = this.node(id); if (!n || (n.type !== 'text' && n.type !== 'button') || n.locked) return;
    let el = this.elOf(id)!; if (n.type === 'button') el = (el.querySelector('[data-rp-label]') as HTMLElement) || el;
    if (n.bind?.text) { this.send({ type: 'notice', text: 'Este texto viene de un enlace de datos. Edítalo en Contenido.' }); return; }
    this.editing = el;
    try { el.contentEditable = 'plaintext-only'; } catch { el.contentEditable = 'true'; }
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
    el.textContent = n.props.text || '';
    el.focus();
    const range = this.eng.doc.createRange(); range.selectNodeContents(el); const s = this.eng.win.getSelection(); s?.removeAllRanges(); s?.addRange(range);
    const done = () => { el.removeEventListener('blur', done); el.removeAttribute('contenteditable'); this.editing = null; this.send({ type: 'text', id, text: el.innerText.replace(/\n$/, '') }); };
    el.addEventListener('blur', done);
    this.send({ type: 'editing', on: true });
  }
  preview(ids: string[]) {
    for (const id of ids) {
      const n = this.node(id); const el = this.elOf(id); if (!n?.motion || !el) continue;
      n.motion.forEach(m => previewMotion(el, m));
    }
  }
  previewAll() {
    const all = Object.values(this.eng.page.nodes).filter(n => n.motion?.some(m => m.trigger === 'load' || m.trigger === 'inView'));
    all.forEach(n => { const el = this.elOf(n.id); if (el) n.motion!.filter(m => m.trigger === 'load' || m.trigger === 'inView').forEach(m => previewMotion(el, m)); });
  }
  setPick(on: boolean) { this.pick = on; this.eng.doc.documentElement.classList.toggle('rp-picking', on); }
  rect(id: string | null) {
    const el = this.elOf(id); if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  reveal(id: string) { const el = this.elOf(id); el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  destroy() { this.eng.win.cancelAnimationFrame(this.raf); this.ov.remove(); }
}
