import type { Motion, MotionFrame } from '../model/types';

/* Motion Studio — motor. Convierte movimientos declarativos en animaciones Web Animations,
   las dispara por carga, visibilidad, scroll, hover, toque o bucle, y las compone
   (composite: add) con la transformación estática del elemento. */

export const EASES: Record<string, string> = {
  linear: 'linear', ease: 'ease', out: 'cubic-bezier(.23,1,.32,1)', in: 'cubic-bezier(.55,0,1,.45)',
  inOut: 'cubic-bezier(.77,0,.18,1)', expo: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)'
};
function springEase(): string {
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; const v = 1 - Math.exp(-6 * t) * Math.cos(10 * t); pts.push(v.toFixed(3)); }
  return `linear(${pts.join(',')})`;
}
let springCache = '';
export function easing(e: string): string {
  if (e === 'spring') {
    if (!springCache) { try { document.createElement('div').animate([{}, {}], { easing: springEase() }); springCache = springEase(); } catch { springCache = EASES.back; } }
    return springCache;
  }
  return EASES[e] || e || EASES.out;
}

const ID: Required<MotionFrame> = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, rotateX: 0, rotateY: 0, skewX: 0, blur: 0, clip: 0 };
function frameCSS(f: MotionFrame, keys: Set<string>): Keyframe {
  const g = (k: keyof MotionFrame) => (f[k] ?? ID[k]) as number;
  const u = (k: 'x' | 'y') => { const v = f[k] ?? 0; return typeof v === 'number' ? v + 'px' : v; };
  const k: Keyframe = {};
  if (keys.has('opacity')) k.opacity = g('opacity');
  const t: string[] = [];
  if (keys.has('rotateX') || keys.has('rotateY')) t.push('perspective(1000px)');
  if (keys.has('x') || keys.has('y')) t.push(`translate3d(${u('x')},${u('y')},0)`);
  if (keys.has('rotateX')) t.push(`rotateX(${g('rotateX')}deg)`);
  if (keys.has('rotateY')) t.push(`rotateY(${g('rotateY')}deg)`);
  if (keys.has('rotate')) t.push(`rotate(${g('rotate')}deg)`);
  if (keys.has('scale')) t.push(`scale(${g('scale')})`);
  if (keys.has('skewX')) t.push(`skewX(${g('skewX')}deg)`);
  if (t.length) k.transform = t.join(' ');
  if (keys.has('blur')) k.filter = `blur(${g('blur')}px)`;
  if (keys.has('clip')) k.clipPath = `inset(0 0 ${g('clip')}% 0)`;
  return k;
}
/** Devuelve dos pistas: transformaciones (se suman a la del elemento) y el resto (se reemplazan). */
export function keyframes(m: Motion): { add: Keyframe[] | null; rep: Keyframe[] | null } {
  const keys = new Set([...Object.keys(m.from || {}), ...Object.keys(m.to || {})]);
  const a = frameCSS(m.from || {}, keys), b = frameCSS(m.to || {}, keys);
  const pick = (k: Keyframe, t: boolean) => { const o: Keyframe = {}; for (const x in k) if ((x === 'transform') === t) (o as any)[x] = (k as any)[x]; return o; };
  const add = a.transform ? [pick(a, true), pick(b, true)] : null;
  const rep = Object.keys(a).some(k => k !== 'transform') ? [pick(a, false), pick(b, false)] : null;
  return { add, rep };
}
function animateBoth(u: HTMLElement, kf: ReturnType<typeof keyframes>, o: KeyframeAnimationOptions): Animation[] {
  const out: Animation[] = [];
  if (kf.add) out.push(u.animate(kf.add, { ...o, composite: 'add' } as KeyframeAnimationOptions));
  if (kf.rep) out.push(u.animate(kf.rep, o));
  return out;
}

/** Divide el texto de un elemento en palabras o letras manteniendo la accesibilidad. */
export function splitText(el: HTMLElement, mode: 'words' | 'chars'): HTMLElement[] {
  if ((el as any).__rpSplit) return (el as any).__rpSplit;
  const d = el.ownerDocument; const units: HTMLElement[] = [];
  const full = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const walk = (node: Node): Node => {
    if (node.nodeType === 3) {
      const frag = d.createDocumentFragment();
      for (const w of (node.textContent || '').split(/(\s+)/)) {
        if (!w) continue;
        if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); continue; }
        const ws = d.createElement('span'); ws.className = 'rp-split'; ws.setAttribute('aria-hidden', 'true');
        if (mode === 'chars') for (const ch of w) { const c = d.createElement('span'); c.className = 'rp-split'; c.textContent = ch; ws.appendChild(c); units.push(c); }
        else { ws.textContent = w; units.push(ws); }
        frag.appendChild(ws);
      }
      return frag;
    }
    if (node.nodeType === 1 && (node as Element).tagName !== 'BR') { const c = node.cloneNode(false); Array.from(node.childNodes).forEach(k => c.appendChild(walk(k))); return c; }
    return node.cloneNode(true);
  };
  const out = d.createDocumentFragment(); Array.from(el.childNodes).forEach(k => out.appendChild(walk(k)));
  const sr = d.createElement('span'); sr.className = 'rp-sr'; sr.textContent = full; out.appendChild(sr);
  el.replaceChildren(out);
  (el as any).__rpSplit = units;
  return units;
}

interface Live { m: Motion; el: HTMLElement; anims: Animation[]; units: HTMLElement[] }

export class MotionEngine {
  private live: Live[] = [];
  private scrollers: Live[] = [];
  private io?: IntersectionObserver;
  private raf = 0;
  private off: (() => void)[] = [];
  constructor(private win: Window, private reduced: boolean) {}

  private units(el: HTMLElement, m: Motion): HTMLElement[] {
    if (m.split === 'words' || m.split === 'chars') return splitText(el, m.split);
    if (m.split === 'children') return Array.from(el.children) as HTMLElement[];
    return [el];
  }
  private make(l: Live, opts: { scrub?: boolean } = {}) {
    const kf = keyframes(l.m); const st = l.m.stagger || 0;
    l.anims = l.units.flatMap((u, i) => {
      const as = animateBoth(u, kf, {
        duration: Math.max(1, l.m.duration), delay: opts.scrub ? 0 : l.m.delay + i * st,
        easing: easing(l.m.ease), fill: 'both',
        iterations: l.m.trigger === 'loop' ? (l.m.repeat === 0 || l.m.repeat === undefined ? Infinity : l.m.repeat) : 1,
        direction: l.m.yoyo || (l.m.trigger === 'loop' && l.m.yoyo !== false) ? 'alternate' : 'normal'
      });
      as.forEach(a => { (a as any).__u = i; a.pause(); }); return as;
    });
  }

  attach(el: HTMLElement, motions: Motion[], opts: { skipEnter?: boolean } = {}) {
    for (const m of motions) {
      if (this.reduced && m.trigger !== 'hover' && m.trigger !== 'press') continue;
      const l: Live = { m, el, anims: [], units: this.units(el, m) };
      this.live.push(l);
      if (m.trigger === 'scroll') { this.make(l, { scrub: true }); this.scrollers.push(l); continue; }
      this.make(l);
      if (m.trigger === 'load') l.anims.forEach(a => (opts.skipEnter ? a.finish() : a.play()));
      else if (m.trigger === 'loop') l.anims.forEach(a => a.play());
      else if (m.trigger === 'inView') { if (opts.skipEnter) l.anims.forEach(a => a.finish()); else this.observe(l); }
      else if (m.trigger === 'hover') {
        const on = () => l.anims.forEach(a => { a.playbackRate = 1; a.play(); });
        const off = () => l.anims.forEach(a => { a.playbackRate = -1; a.play(); });
        el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
      } else if (m.trigger === 'press') {
        const on = () => l.anims.forEach(a => { a.playbackRate = 1; a.play(); });
        const off = () => l.anims.forEach(a => { a.playbackRate = -1; a.play(); });
        el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off);
      } else if (m.trigger === 'manual') { l.anims.forEach(a => a.finish()); }
    }
    if (this.scrollers.length && !this.raf) this.startScroll();
  }

  private observe(l: Live) {
    if (!this.io) {
      this.io = new (this.win as any).IntersectionObserver((es: IntersectionObserverEntry[]) => {
        for (const e of es) for (const x of this.live) if (x.el === e.target && x.m.trigger === 'inView') {
          if (e.isIntersecting) x.anims.forEach(a => { a.playbackRate = 1; a.play(); });
          else if (x.m.once === false && e.boundingClientRect.top > 0) x.anims.forEach(a => { a.playbackRate = -1.5; a.play(); });
        }
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    this.io!.observe(l.el);
  }

  private startScroll() {
    const tick = () => {
      this.raf = this.win.requestAnimationFrame(tick);
      const vh = this.win.innerHeight;
      for (const l of this.scrollers) {
        const src = l.m.scroll?.source === 'parent' ? (l.el.parentElement || l.el)
          : l.m.scroll?.source && l.m.scroll.source !== 'self' ? (this.win.document.querySelector(`[data-rp-id="${l.m.scroll.source}"]`) as HTMLElement || l.el) : l.el;
        const r = src.getBoundingClientRect();
        const p = (vh - r.top) / (vh + r.height);
        const s = (l.m.scroll?.start ?? 0) / 100, e = (l.m.scroll?.end ?? 100) / 100;
        const g = Math.min(1, Math.max(0, (p - s) / Math.max(0.0001, e - s)));
        const n = l.units.length; const w = n > 1 ? Math.min(1, 4 / n) : 1;
        l.anims.forEach(a => { const i = (a as any).__u || 0;
          const st = n > 1 ? (i / (n - 1)) * (1 - w) : 0;
          const lp = Math.min(1, Math.max(0, (g - st) / w));
          a.currentTime = lp * Math.max(1, l.m.duration) - 0.001 * (lp === 1 ? 1 : 0);
        });
      }
    };
    tick();
  }

  /** Reproduce de nuevo las animaciones de un elemento (acción "Reproducir movimiento"). */
  play(el: HTMLElement) {
    for (const l of this.live) if (l.el === el && l.m.trigger !== 'scroll') l.anims.forEach(a => { a.cancel(); a.playbackRate = 1; a.play(); });
  }
  destroy() {
    this.io?.disconnect(); this.io = undefined;
    if (this.raf) this.win.cancelAnimationFrame(this.raf); this.raf = 0;
    this.live.forEach(l => l.anims.forEach(a => a.cancel()));
    this.live = []; this.scrollers = []; this.off.forEach(f => f()); this.off = [];
  }
}

/** Vista previa en el editor: reproduce una vez y vuelve al estado final. */
export function previewMotion(el: HTMLElement, m: Motion, delayOffset = 0): Animation[] {
  const units = m.split === 'words' || m.split === 'chars' ? splitText(el, m.split) : m.split === 'children' ? (Array.from(el.children) as HTMLElement[]) : [el];
  const kf = keyframes(m);
  return units.flatMap((u, i) => animateBoth(u, kf, { duration: Math.max(1, m.duration), delay: (m.trigger === 'scroll' ? 0 : m.delay) + delayOffset + i * (m.stagger || 0), easing: easing(m.ease), fill: 'backwards', iterations: m.trigger === 'loop' ? 2 : 1, direction: m.trigger === 'loop' ? 'alternate' : 'normal' }));
}
