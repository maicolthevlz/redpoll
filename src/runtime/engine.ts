import type { Site, Page, RNode, Action, Interaction, Variable } from '../model/types';
import { siteCSS, fontFamiliesUsed, fontLinks } from './css';
import { listView, parseInitial, resolveBinding, template, testAll, hasTemplate, type Scope, type ListItem } from './expr';
import { MotionEngine } from './motion';
import { SceneManager } from './scene';

export type Mode = 'live' | 'edit' | 'thumb';
export interface EngineOpts { mode: Mode; page?: string; reveal?: string[]; varOverrides?: Record<string, any>; onNavigate?: (pageId: string) => void }

const TAGS = new Set(['div', 'section', 'header', 'footer', 'nav', 'main', 'article', 'aside', 'ul', 'ol', 'li', 'figure', 'form', 'a', 'span', 'label', 'fieldset', 'dialog']);
const TEXT_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'blockquote', 'li', 'small', 'strong', 'em', 'label', 'figcaption', 'div', 'dt', 'dd']);

export function sanitizeSVG(s: string): string {
  return String(s || '')
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
}
const safeUrl = (u: string) => (/^\s*javascript:/i.test(u) ? '' : u);

interface Bound { el: HTMLElement; node: RNode; scope: Scope; key: string }
interface Rep { el: HTMLElement; node: RNode; scope: Scope; nodes: Record<string, RNode> }

export class Engine {
  doc: Document; win: Window;
  site!: Site; page!: Page;
  vars: Record<string, any> = {};
  private bound: Bound[] = [];
  private reps: Rep[] = [];
  private cleanup: (() => void)[] = [];
  private styleEl: HTMLStyleElement;
  motion!: MotionEngine;
  scenes: SceneManager;
  private cursor?: HTMLElement;
  private toastEl?: HTMLElement;
  reduced: boolean;
  private compCtx: Record<string, RNode> | null = null;

  constructor(public host: HTMLElement, public opts: EngineOpts) {
    this.doc = host.ownerDocument; this.win = this.doc.defaultView!;
    this.styleEl = this.doc.createElement('style'); this.styleEl.id = 'rp-css'; this.doc.head.appendChild(this.styleEl);
    this.reduced = !!this.win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.scenes = new SceneManager(this.win, opts.mode, this.reduced, s => this.url(s));
  }

  /* ---------- Variables ---------- */
  private storeKey(v: Variable) { return `rp:${this.site.id}:${v.name}`; }
  initVars() {
    const prev = this.vars; this.vars = {};
    for (const v of this.site.vars) {
      let val = parseInitial(v);
      if (v.persist && this.opts.mode === 'live') { try { const s = this.win.localStorage.getItem(this.storeKey(v)); if (s !== null) val = JSON.parse(s); } catch {} }
      if (this.opts.mode === 'live' && v.name in prev) val = prev[v.name];
      this.vars[v.name] = val;
    }
    if (this.opts.varOverrides) for (const k in this.opts.varOverrides) if (k in this.vars) this.vars[k] = this.opts.varOverrides[k];
  }
  scope(extra: Scope = {}): Scope {
    const s: Scope = {};
    for (const k in this.vars) s[k] = Array.isArray(this.vars[k]) ? listView(this.vars[k]) : this.vars[k];
    s.page = { name: this.page?.name, slug: this.page?.slug };
    const cols: Record<string, any[]> = {}; this.site.collections.forEach(c => (cols[c.id] = c.items)); s.__cols = cols;
    return Object.assign(s, extra);
  }
  setVar(name: string, value: any) {
    const def = this.site.vars.find(v => v.name === name); if (!def) return;
    if (def.type === 'number') value = Number(value) || 0;
    if (def.type === 'bool') value = value === true || value === 'true';
    this.vars[name] = value;
    if (def.persist) { try { this.win.localStorage.setItem(this.storeKey(def), JSON.stringify(value)); } catch {} }
    this.refresh();
  }
  refresh() {
    for (const r of this.reps) if (r.el.isConnected) this.fillRepeat(r);
    for (const b of this.bound) if (b.el.isConnected) this.applyBind(b);
  }

  /* ---------- Montaje ---------- */
  mount(site: Site, pageId?: string) {
    this.site = site;
    this.page = site.pages.find(p => p.id === pageId || p.slug === pageId) || site.pages[0];
    this.render();
  }
  /** Cambio solo de estilo: recalcula la hoja y conserva el DOM, las escenas 3D y el estado vivo. */
  restyle(site: Site) {
    const page = site.pages.find(p => p.id === this.page.id);
    if (!page) return this.mount(site);
    this.site = site; this.page = page;
    const all = [...Object.values(page.nodes), ...site.components.flatMap(c => Object.values(c.nodes))];
    const css = siteCSS(site, all);
    if (this.styleEl.textContent !== css) this.styleEl.textContent = css;
    this.loadFonts(all);
  }
  url(s?: string): string {
    if (!s) return '';
    if (s.startsWith('asset:')) return this.site.assets.find(a => a.id === s.slice(6))?.url || '';
    return safeUrl(s);
  }
  private clear() {
    this.cleanup.forEach(f => f()); this.cleanup = [];
    this.motion?.destroy(); this.bound = []; this.reps = [];
  }
  render() {
    const keepScroll = this.win.scrollY;
    this.clear(); this.initVars();
    const all = [...Object.values(this.page.nodes), ...this.site.components.flatMap(c => Object.values(c.nodes))];
    this.styleEl.textContent = siteCSS(this.site, all);
    this.loadFonts(all);
    this.doc.documentElement.lang = this.site.settings.lang || 'es';
    if (this.opts.mode === 'live') this.doc.title = this.page.title || `${this.site.name}${this.site.pages.length > 1 ? ' · ' + this.page.name : ''}`;
    const reduced = this.reduced && this.site.settings.reducedMotion !== 'ignore';
    this.motion = new MotionEngine(this.win, reduced || this.opts.mode !== 'live');
    this.scenes.begin();
    const frag = this.doc.createDocumentFragment();
    this.build(this.page.nodes, this.page.root, frag, this.scope());
    this.host.replaceChildren(frag);
    this.scenes.end();
    if (this.opts.mode === 'live') { this.setupCursor(); this.runLoad(); }
    if (this.opts.mode === 'edit') this.win.scrollTo(0, keepScroll);
  }
  private loadFonts(nodes: RNode[]) {
    for (const href of fontLinks(fontFamiliesUsed(this.site, nodes))) {
      if (this.doc.querySelector(`link[href="${href}"]`)) continue;
      const l = this.doc.createElement('link'); l.rel = 'stylesheet'; l.href = href; this.doc.head.appendChild(l);
    }
  }

  /* ---------- Construcción del DOM ---------- */
  build(nodes: Record<string, RNode>, id: string, parent: Node, scope: Scope, extra: { ghost?: boolean; inst?: string; over?: any; variant?: string; enterDone?: boolean } = {}): HTMLElement | null {
    const n = nodes[id]; if (!n) return null;
    const d = this.doc; let el: HTMLElement;
    const p = n.props;
    const tagOf = (t?: string, set = TAGS, def = 'div') => (t && set.has(t) ? t : def);
    switch (n.type) {
      case 'text': {
        el = d.createElement(p.href ? 'a' : tagOf(p.tag, TEXT_TAGS, 'p'));
        this.setText(el, extra.over?.[n.id]?.text ?? p.text ?? '', scope);
        break;
      }
      case 'button': {
        el = d.createElement(p.href ? 'a' : 'button');
        if (!p.href) (el as HTMLButtonElement).type = p.tag === 'submit' ? 'submit' : 'button';
        if (p.text) { const s = d.createElement('span'); s.setAttribute('data-rp-label', ''); this.setText(s, extra.over?.[n.id]?.text ?? p.text, scope); el.appendChild(s); }
        break;
      }
      case 'image': {
        const src = this.url(extra.over?.[n.id]?.src ?? template(p.src || '', scope));
        el = d.createElement('img');
        if (src) (el as HTMLImageElement).src = src;
        else if (this.opts.mode !== 'live') el.style.background = 'repeating-linear-gradient(135deg,rgba(127,127,127,.12) 0 12px,rgba(127,127,127,.2) 12px 24px)';
        (el as HTMLImageElement).alt = template(p.alt || '', scope);
        (el as HTMLImageElement).loading = 'lazy'; (el as HTMLImageElement).decoding = 'async';
        break;
      }
      case 'video': {
        const v = d.createElement('video'); el = v;
        v.src = this.url(p.src); if (p.poster) v.poster = this.url(p.poster);
        v.muted = p.muted !== false; v.loop = !!p.loop; v.playsInline = true; v.controls = !!p.controls;
        if (p.autoplay && this.opts.mode !== 'thumb') { v.autoplay = true; v.setAttribute('autoplay', ''); }
        v.setAttribute('muted', '');
        break;
      }
      case 'svg': { el = d.createElement('div'); el.classList.add('rp-svg'); el.innerHTML = sanitizeSVG(p.svg || ''); el.setAttribute('aria-hidden', p.ariaLabel ? 'false' : 'true'); if (p.ariaLabel) { el.setAttribute('role', 'img'); } break; }
      case 'input': el = this.buildInput(n, scope); break;
      case 'scene3d': {
        el = d.createElement('div');
        if (p.scene) { const key = n.id + (scope.__i !== undefined ? ':' + scope.__i : ''); const over = this.sceneOver(n, scope); this.scenes.attach(key, el, p.scene, over); }
        break;
      }
      case 'instance': {
        const comp = this.site.components.find(c => c.id === p.component);
        if (!comp) { el = d.createElement('div'); if (this.opts.mode !== 'live') el.textContent = 'Componente no encontrado'; break; }
        const inner = this.build(comp.nodes, comp.root, parent, scope, { ...extra, inst: n.id, over: p.overrides || {}, variant: p.variant });
        if (!inner) return null;
        inner.classList.add(`rp-${n.id}`); inner.setAttribute('data-rp-id', n.id); inner.setAttribute('data-rp-inst', n.id);
        if (p.variant) { inner.setAttribute('data-rp-variant', p.variant); this.syncStates(inner); }
        this.decorate(inner, n, scope, extra);
        return inner;
      }
      default: el = d.createElement(p.href ? 'a' : tagOf(p.tag));
    }
    el.classList.add(`rp-${n.id}`);
    if (extra.inst) { el.setAttribute('data-rp-in', extra.inst); el.setAttribute('data-rp-cid', n.id); }
    else el.setAttribute('data-rp-id', n.id);
    if (extra.ghost) el.setAttribute('data-rp-ghost', '');
    if (p.href) { (el as HTMLAnchorElement).href = safeUrl(template(p.href, scope)); if (p.newTab) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); } }
    if (p.anchor) el.id = p.anchor;
    if (p.ariaLabel && n.type !== 'svg') el.setAttribute('aria-label', p.ariaLabel);
    if (n.type === 'repeat') {
      parent.appendChild(el);
      const r: Rep = { el, node: n, scope, nodes }; this.reps.push(r); this.fillRepeat(r, extra);
      this.decorate(el, n, scope, extra);
      return el;
    }
    if (n.type !== 'input') for (const c of n.children) this.build(nodes, c, el, scope, extra);
    parent.appendChild(el);
    this.decorate(el, n, scope, extra);
    return el;
  }
  private setText(el: HTMLElement, text: string, scope: Scope) {
    const t = template(text, scope);
    el.replaceChildren(); const lines = t.split('\n');
    lines.forEach((ln, i) => { if (i) el.appendChild(this.doc.createElement('br')); el.appendChild(this.doc.createTextNode(ln)); });
  }
  private buildInput(n: RNode, scope: Scope): HTMLElement {
    const d = this.doc; const p = n.props; const wrap = d.createElement('div'); wrap.classList.add('rp-field');
    const fid = `f-${n.id}${scope.__i ?? ''}`;
    let ctl: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (p.inputType === 'textarea') ctl = d.createElement('textarea');
    else if (p.inputType === 'select') { ctl = d.createElement('select'); (p.options || '').split('\n').filter(Boolean).forEach(o => { const op = d.createElement('option'); const [v, l] = o.split('|'); op.value = v.trim(); op.textContent = (l || v).trim(); ctl.appendChild(op); }); }
    else { ctl = d.createElement('input'); (ctl as HTMLInputElement).type = p.inputType || 'text'; if (p.min !== undefined) (ctl as HTMLInputElement).min = String(p.min); if (p.max !== undefined) (ctl as HTMLInputElement).max = String(p.max); if (p.step !== undefined) (ctl as HTMLInputElement).step = String(p.step); }
    ctl.id = fid; ctl.name = p.name || n.id; if (p.required) ctl.required = true;
    if ('placeholder' in ctl && p.placeholder) (ctl as HTMLInputElement).placeholder = p.placeholder;
    if (p.inputType === 'email') ctl.setAttribute('autocomplete', 'email');
    if (p.inputType === 'tel') ctl.setAttribute('autocomplete', 'tel');
    if (p.label) { const l = d.createElement('label'); l.htmlFor = fid; l.textContent = template(p.label, scope); if (p.inputType === 'checkbox') { wrap.style.gridTemplateColumns = 'auto 1fr'; wrap.style.alignItems = 'center'; wrap.append(ctl, l); } else wrap.append(l, ctl); }
    else { ctl.setAttribute('aria-label', p.placeholder || p.name || 'Campo'); wrap.appendChild(ctl); }
    if (p.bindVar && p.bindVar in this.vars) {
      const v = this.vars[p.bindVar];
      if (p.inputType === 'checkbox') (ctl as HTMLInputElement).checked = !!v; else ctl.value = String(v ?? '');
      if (this.opts.mode === 'live') {
        const h = () => this.setVar(p.bindVar!, p.inputType === 'checkbox' ? (ctl as HTMLInputElement).checked : ctl.value);
        ctl.addEventListener(p.inputType === 'range' ? 'input' : 'change', h);
        if (p.inputType !== 'range' && p.inputType !== 'select' && p.inputType !== 'checkbox') ctl.addEventListener('input', () => { this.vars[p.bindVar!] = ctl.value; this.refreshExcept(ctl); });
      }
    }
    if (this.opts.mode !== 'live') { ctl.tabIndex = -1; (ctl as any).readOnly = true; if (p.inputType === 'select' || p.inputType === 'checkbox' || p.inputType === 'range') ctl.setAttribute('disabled', ''); }
    return wrap;
  }
  private refreshExcept(_el: HTMLElement) { for (const b of this.bound) if (b.el.isConnected) this.applyBind(b); for (const r of this.reps) if (r.node.props.filterVar && r.el.isConnected) this.fillRepeat(r); }

  private items(n: RNode, scope: Scope): any[] {
    const src = n.props.collection || '';
    let items: any[] = [];
    if (src.startsWith('var:')) items = (this.vars[src.slice(4)] as any[]) || [];
    else items = this.site.collections.find(c => c.id === src)?.items || [];
    const fv = n.props.filterVar, ff = n.props.filterField;
    if (fv && ff) { const want = String(this.vars[fv] ?? ''); if (want && want !== 'all' && want !== 'todo' && want !== 'Todo') items = items.filter(i => String(i[ff] ?? '').split(',').map((s: string) => s.trim()).includes(want)); }
    if (n.props.limit) items = items.slice(0, n.props.limit);
    return items;
  }
  private fillRepeat(r: Rep, extra: any = {}) {
    const items = this.items(r.node, r.scope);
    r.el.replaceChildren();
    const edit = this.opts.mode !== 'live';
    const list = items.length ? items : edit ? [{}] : [];
    list.forEach((item, i) => {
      const sc = { ...r.scope, item, index: i + 1, __i: i, first: i === 0, last: i === list.length - 1 };
      // En listas (ul/ol) cada elemento va dentro de un <li> invisible para el diseño.
      const isList = r.el.tagName === 'UL' || r.el.tagName === 'OL';
      for (const c of r.node.children) {
        const holder: Node = isList ? r.el.appendChild(Object.assign(this.doc.createElement('li'), { style: 'display:contents' })) : r.el;
        const el = this.build(r.nodes, c, holder, sc, { ...extra, ghost: edit && i > 0, enterDone: extra.enterDone });
        el?.setAttribute('data-rp-item', String(i));
      }
    });
  }

  private sceneOver(n: RNode, scope: Scope): Record<string, string> {
    const o: Record<string, string> = {};
    if (n.bind?.scene) for (const k in n.bind.scene) { const v = resolveBinding(n.bind.scene[k], scope); if (v !== undefined && v !== '') o[k] = v; }
    return o;
  }

  /** Comportamiento común: enlaces, estados, eventos, movimiento y efectos. */
  private decorate(el: HTMLElement, n: RNode, scope: Scope, extra: any) {
    const live = this.opts.mode === 'live';
    if (n.hidden && !(this.opts.reveal || []).includes(n.id)) el.setAttribute('data-rp-hide', '');
    const ov = String(n.style.base.overflowX || n.style.base.overflow || '');
    if ((ov === 'auto' || ov === 'scroll') && n.type === 'box') { el.tabIndex = 0; if (n.props.ariaLabel) el.setAttribute('role', 'region'); }
    if (n.bind) { const b: Bound = { el, node: n, scope, key: n.id + (scope.__i ?? '') }; this.bound.push(b); this.applyBind(b); }
    if (!live) return;
    if (n.events?.length) this.attachEvents(el, n, scope);
    if (n.motion?.length) this.motion.attach(el, n.motion, { skipEnter: extra.enterDone });
    if (n.fx) this.attachFx(el, n);
  }
  private applyBind(b: Bound) {
    const { el, node: n } = b; const bind = n.bind!;
    const scope = { ...this.scope(), ...this.repeatScope(b.scope) };
    if (bind.text !== undefined) { const t = resolveBinding(bind.text, scope) ?? ''; const target = (n.type === 'button' ? el.querySelector('[data-rp-label]') : el) as HTMLElement; if (target) this.setText(target, t, scope); }
    if (bind.src !== undefined && el instanceof HTMLImageElement) { const u = this.url(resolveBinding(bind.src, scope)); if (u && el.getAttribute('src') !== u) el.src = u; }
    if (bind.href !== undefined && el instanceof HTMLAnchorElement) el.href = safeUrl(resolveBinding(bind.href, scope) || '');
    if (bind.visible) { const ok = testAll(bind.visible, scope); if (ok && !(n.hidden && !(el as any).__rpShown)) el.removeAttribute('data-rp-hide'); else if (!ok) el.setAttribute('data-rp-hide', ''); }
    if (bind.style) for (const k in bind.style) { const v = resolveBinding(bind.style[k], scope); if (v !== undefined) el.style.setProperty(k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()), v.replace(/token:([\w-]+)/g, 'var(--rp-c-$1)')); }
    if (bind.states) { const on = bind.states.filter(s => testAll(s.when, scope)).map(s => s.state); (el as any).__rpBound = on; this.syncStates(el); }
    if (bind.scene) this.scenes.overrides(n.id + (b.scope.__i !== undefined ? ':' + b.scope.__i : ''), this.sceneOver(n, scope));
  }
  private repeatScope(s: Scope): Scope { const o: Scope = {}; for (const k of ['item', 'index', '__i', 'first', 'last']) if (k in s) o[k] = s[k]; return o; }
  private syncStates(el: HTMLElement) {
    const set = new Set<string>([...(((el as any).__rpSt as Set<string>) || []), ...(((el as any).__rpBound as string[]) || [])]);
    const base = (el.getAttribute('data-rp-variant') || '');
    const v = [...set, base].filter(Boolean).join(' ');
    if (v) el.setAttribute('data-rp-s', v); else el.removeAttribute('data-rp-s');
  }

  /* ---------- Interaction Engine ---------- */
  private attachEvents(el: HTMLElement, n: RNode, scope: Scope) {
    for (const ev of n.events!) {
      const run = (e?: Event) => this.run(ev, el, scope, e);
      const add = (type: string, fn: any, target: EventTarget = el) => { target.addEventListener(type, fn); this.cleanup.push(() => target.removeEventListener(type, fn)); };
      switch (ev.on) {
        case 'click': add('click', (e: Event) => { if (el.tagName === 'A' && (el as HTMLAnchorElement).getAttribute('href')?.startsWith('#') === false && ev.actions.length) {} if (el.tagName === 'A' && !(el as HTMLAnchorElement).getAttribute('href')) e.preventDefault(); run(e); }); break;
        case 'hoverIn': add('pointerenter', run); add('focusin', run); break;
        case 'hoverOut': add('pointerleave', run); add('focusout', run); break;
        case 'submit': add('submit', (e: Event) => { e.preventDefault(); run(e); }); break;
        case 'change': add('change', run); break;
        case 'keyEsc': add('keydown', (e: KeyboardEvent) => { if (e.key === 'Escape') run(e); }, this.doc); break;
        case 'load': setTimeout(() => run(), 0); break;
        case 'inView': case 'outView': {
          const io = new (this.win as any).IntersectionObserver((es: IntersectionObserverEntry[]) => es.forEach(x => { if (x.isIntersecting === (ev.on === 'inView')) run(); }), { rootMargin: '-40% 0px -40% 0px' });
          io.observe(el); this.cleanup.push(() => io.disconnect()); break;
        }
      }
    }
  }
  run(ev: Interaction, src: HTMLElement, scope: Scope, e?: Event) {
    const sc = () => ({ ...this.scope(), ...this.repeatScope(scope) });
    if (!testAll(ev.if, sc())) return;
    for (const a of ev.actions) {
      const go = () => this.act(a, src, sc(), e);
      if (a.delay) setTimeout(go, a.delay); else go();
    }
  }
  targets(id: string, src: HTMLElement): HTMLElement[] {
    if (id === '$self') return [src];
    if (id === '$parent') return src.parentElement ? [src.parentElement.closest('[data-rp-id]') as HTMLElement].filter(Boolean) : [];
    const all = Array.from(this.doc.querySelectorAll<HTMLElement>(`[data-rp-id="${id}"],[data-rp-cid="${id}"]`));
    const inst = src.closest('[data-rp-inst]');
    if (inst) { const local = all.filter(x => inst.contains(x)); if (local.length) return local; }
    const item = src.closest('[data-rp-item]');
    if (item) { const local = all.filter(x => item.contains(x)); if (local.length) return local; }
    return all;
  }
  act(a: Action, src: HTMLElement, scope: Scope, e?: Event) {
    const list = (name: string): ListItem[] => (Array.isArray(this.vars[name]) ? [...this.vars[name]] : []);
    switch (a.do) {
      case 'setVar': {
        const def = this.site.vars.find(v => v.name === a.var); if (!def) return;
        const cur = this.vars[a.var]; const v = template(a.value ?? '', scope);
        const next = a.op === 'toggle' ? !(cur === true || cur === 'true') : a.op === 'inc' ? Number(cur) + (Number(v) || 1) : a.op === 'dec' ? Number(cur) - (Number(v) || 1) : v;
        this.setVar(a.var, next); break;
      }
      case 'listAdd': {
        const item: ListItem = { key: '', qty: 1 };
        for (const k in a.item) item[k] = template(a.item[k], scope);
        if (item.price !== undefined) item.price = Number(item.price) || 0;
        item.key = String(item.key || item.id || item.name || Date.now());
        const l = list(a.var); const ex = l.find(i => i.key === item.key);
        if (ex) ex.qty = (Number(ex.qty) || 1) + 1; else l.push(item);
        this.setVar(a.var, l); break;
      }
      case 'listRemove': { const k = template(a.key, scope); this.setVar(a.var, list(a.var).filter(i => i.key !== k)); break; }
      case 'listQty': { const k = template(a.key, scope); const l = list(a.var).map(i => (i.key === k ? { ...i, qty: (Number(i.qty) || 1) + a.by } : i)).filter(i => i.qty > 0); this.setVar(a.var, l); break; }
      case 'listClear': this.setVar(a.var, []); break;
      case 'state': for (const t of this.targets(a.target, src)) {
        const s: Set<string> = (t as any).__rpSt || ((t as any).__rpSt = new Set());
        const on = a.mode === 'on' || (a.mode === 'toggle' && !s.has(a.state));
        on ? s.add(a.state) : s.delete(a.state); this.syncStates(t);
        if (a.state === 'open' || a.state === 'active') t.setAttribute('aria-expanded', String(on));
      } break;
      case 'visibility': for (const t of this.targets(a.target, src)) {
        const show = a.mode === 'show' || (a.mode === 'toggle' && t.hasAttribute('data-rp-hide'));
        if (show) { t.removeAttribute('data-rp-hide'); (t as any).__rpShown = true; this.motion.play(t); } else t.setAttribute('data-rp-hide', '');
      } break;
      case 'scrollTo': {
        if (a.target === '$top') { this.win.scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' }); break; }
        this.targets(a.target, src)[0]?.scrollIntoView({ behavior: this.reduced ? 'auto' : 'smooth', block: 'start' }); break;
      }
      case 'scrollBy': for (const t of this.targets(a.target, src)) { const amt = Math.abs(a.amount) <= 1 ? a.amount * t.clientWidth : a.amount; t.scrollBy({ left: amt, behavior: this.reduced ? 'auto' : 'smooth' }); } break;
      case 'navigate': { const pg = this.site.pages.find(p => p.id === a.page); if (pg) { if (this.opts.onNavigate) this.opts.onNavigate(pg.id); else this.win.location.hash = '#/' + pg.slug; } break; }
      case 'openUrl': { const u = safeUrl(template(a.url, scope)); if (u) a.newTab ? this.win.open(u, '_blank', 'noopener') : (this.win.location.href = u); break; }
      case 'playMotion': this.targets(a.target, src).forEach(t => this.motion.play(t)); break;
      case 'pose': this.scenes.pose(a.target, template(a.pose, scope)); break;
      case 'toast': this.toast(template(a.text, scope)); break;
      case 'saveForm': {
        const f = (e?.target as HTMLElement)?.closest?.('form') || src.closest('form');
        if (!f) return; const data: ListItem = { key: String(Date.now()), qty: 1 };
        new FormData(f as HTMLFormElement).forEach((v, k) => (data[k] = String(v)));
        this.setVar(a.var, [...list(a.var), data]); break;
      }
      case 'resetForm': ((e?.target as HTMLElement)?.closest?.('form') || src.closest('form'))?.reset(); break;
      case 'copy': { const t = template(a.text, scope); this.win.navigator.clipboard?.writeText(t).then(() => this.toast('Copiado'), () => this.toast(t)); break; }
    }
  }
  toast(msg: string) {
    if (!this.toastEl) { this.toastEl = this.doc.createElement('div'); this.toastEl.className = 'rp-toast'; this.toastEl.setAttribute('role', 'status'); this.toastEl.setAttribute('aria-live', 'polite'); this.doc.body.appendChild(this.toastEl); }
    const t = this.toastEl; t.textContent = msg; t.classList.add('on'); clearTimeout((t as any).__h); (t as any).__h = setTimeout(() => t.classList.remove('on'), 2400);
  }
  private runLoad() { /* los eventos "load" se programan en attachEvents */ }

  /* ---------- Efectos: magnético, inclinación, cursor ---------- */
  private fine() { return !!this.win.matchMedia?.('(hover:hover) and (pointer:fine)').matches; }
  private attachFx(el: HTMLElement, n: RNode) {
    const fx = n.fx!; if (!this.fine() || this.reduced) return;
    if (fx.magnetic) {
      const k = fx.magnetic;
      const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.setProperty('--rp-mx', `${(e.clientX - r.left - r.width / 2) * 0.35 * k}px`); el.style.setProperty('--rp-my', `${(e.clientY - r.top - r.height / 2) * 0.45 * k}px`); };
      const lv = () => { el.style.setProperty('--rp-mx', '0px'); el.style.setProperty('--rp-my', '0px'); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv);
      el.style.transition = (el.style.transition ? el.style.transition + ',' : '') + 'translate .5s cubic-bezier(.23,1,.32,1)';
    }
    if (fx.tilt) {
      const k = fx.tilt;
      const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.setProperty('--rp-ty', `${((e.clientX - r.left) / r.width - 0.5) * k}deg`); el.style.setProperty('--rp-tx', `${-((e.clientY - r.top) / r.height - 0.5) * k}deg`); };
      const lv = () => { el.style.setProperty('--rp-tx', '0deg'); el.style.setProperty('--rp-ty', '0deg'); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv);
    }
  }
  private setupCursor() {
    const c = this.site.settings.cursor;
    if (!c.enabled || !this.fine()) { this.cursor?.remove(); this.cursor = undefined; return; }
    if (!this.cursor) {
      const el = this.doc.createElement('div'); el.className = 'rp-cursor'; el.setAttribute('aria-hidden', 'true'); this.doc.body.appendChild(el); this.cursor = el;
      let x = 0, y = 0, tx = 0, ty = 0;
      this.win.addEventListener('pointermove', e => {
        tx = e.clientX; ty = e.clientY; el.style.opacity = '1';
        const t = (e.target as HTMLElement)?.closest?.('a,button,[data-rp-id]') as HTMLElement | null;
        const id = t?.getAttribute('data-rp-id'); const node = id ? (this.page.nodes[id] || null) : null;
        const label = node?.fx?.cursorLabel || ''; const interactive = !!t && (t.tagName === 'A' || t.tagName === 'BUTTON' || !!label || !!node?.events?.length);
        const s = interactive ? (node?.fx?.cursorSize || this.site.settings.cursor.size * 2.2) : this.site.settings.cursor.size;
        el.style.width = el.style.height = `${s}px`; el.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
        el.textContent = label; el.style.background = interactive ? this.site.settings.cursor.color : 'transparent';
      });
      this.doc.addEventListener('pointerleave', () => (el.style.opacity = '0'));
      const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; el.style.transform = `translate(${x}px,${y}px)`; this.win.requestAnimationFrame(loop); };
      loop();
    }
    const el = this.cursor; const s = c.size;
    el.style.width = el.style.height = `${s}px`; el.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
    el.style.border = c.ring ? `1.5px solid ${c.color}` : '0'; el.style.mixBlendMode = c.blend;
  }

  destroy() { this.clear(); this.scenes.destroy(); this.styleEl.remove(); this.cursor?.remove(); this.toastEl?.remove(); this.host.replaceChildren(); }
}

export { hasTemplate };
