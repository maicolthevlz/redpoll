import type { Site, RNode, Page, Style } from './types';
import { newSite, makeNode, uid } from './core';

/* Proyectos de REDPOLL Studio (la versión Angular, documento con `schemaVersion` 5–7).
   Su modelo es de secciones con contenido semántico: cabecera, portada, tarjetas, contacto…
   Los estilos guardados allí son casi siempre los valores por defecto del editor anterior,
   así que la conversión conserva el contenido, la estructura, las páginas y el tema de color,
   y aplica el diseño de REDPOLL según el papel de cada sección. Nada se descarta en silencio:
   lo que no tiene equivalente queda anotado en `report`. */

export interface LegacyReport { pages: number; sections: number; nodes: number; missingImages: number; unknown: string[] }

export function isLegacyStudioDoc(doc: any): boolean {
  return !!doc && typeof doc === 'object' && typeof doc.schemaVersion === 'number' && Array.isArray(doc.pages)
    && doc.pages.every((p: any) => Array.isArray(p?.sections));
}

const FONT_MAP: Record<string, { display: string; body: string }> = {
  georgia: { display: 'Fraunces Variable', body: 'Instrument Sans Variable' },
  inter: { display: 'Inter Variable', body: 'Inter Variable' },
  'space grotesk': { display: 'Space Grotesk Variable', body: 'Space Grotesk Variable' },
  manrope: { display: 'Manrope Variable', body: 'Manrope Variable' }
};

const hex = (v: any, fb: string) => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v.trim()) ? v.trim() : fb);
function rgb(h: string): [number, number, number] {
  let x = h.replace('#', ''); if (x.length === 3) x = x.split('').map(c => c + c).join('');
  return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)];
}
const toHex = (c: number[]) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
export function luminance(h: string) { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
export const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const onColor = (bg: string) => (contrast(bg, '#ffffff') >= contrast(bg, '#141414') ? '#ffffff' : '#141414');

const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type LNode = { id?: string; type: string; name?: string; role?: string; variant?: string; text?: string; level?: number; label?: string; emphasis?: string; link?: any; children?: LNode[]; items?: string[]; alt?: string; assetId?: string | null; ratio?: string; style?: any };

export function fromLegacyStudio(doc: any): { site: Site; report: LegacyReport } {
  if (!isLegacyStudioDoc(doc)) throw new Error('Este archivo no es un proyecto de REDPOLL Studio.');
  const report: LegacyReport = { pages: 0, sections: 0, nodes: 0, missingImages: 0, unknown: [] };
  const th = doc.theme || {};
  const site = newSite(String(doc.name || 'Proyecto importado'));
  const bg = hex(th.background, '#f6f5f2'); const ink = hex(th.text, '#17151c');
  const accent = hex(th.primary, '#c8102e'); const accent2 = hex(th.secondary, mix(accent, bg, 0.5));
  const dark = luminance(bg) < 0.2;
  site.tokens.colors = [
    { id: 'bg', name: 'Fondo', value: bg },
    { id: 'surface', name: 'Superficie', value: mix(bg, dark ? '#ffffff' : ink, dark ? 0.08 : 0.06) },
    { id: 'ink', name: 'Tinta', value: ink },
    { id: 'muted', name: 'Secundario', value: mix(ink, bg, 0.38) },
    { id: 'accent', name: 'Acento', value: accent },
    { id: 'onAccent', name: 'Sobre acento', value: onColor(accent) },
    { id: 'accent2', name: 'Acento 2', value: accent2 }
  ];
  const fm = FONT_MAP[String(th.font || '').toLowerCase()];
  if (fm) site.tokens.fonts = [{ id: 'display', name: 'Títulos', family: fm.display }, { id: 'body', name: 'Texto', family: fm.body }];
  const radius = typeof th.radius === 'number' ? Math.max(0, Math.min(40, th.radius)) : 14;
  site.tokens.radius = radius;
  const pill = th.buttonStyle === 'pill'; const square = th.buttonStyle === 'square';
  const btnRadius = pill ? 999 : square ? 0 : Math.min(radius, 16);
  const created = Date.parse(doc.createdAt); const updated = Date.parse(doc.updatedAt);
  if (!isNaN(created)) site.created = created; if (!isNaN(updated)) site.updated = updated;
  site.settings.lang = (doc.settings?.locale || 'es').slice(0, 5);

  const pages = [...doc.pages].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
  const slugById: Record<string, string> = {};
  const usedSlugs = new Set<string>();
  for (const p of pages) {
    let sl = p.home || p.slug === '/' ? 'inicio' : slugify(String(p.slug || p.title || 'pagina')) || 'pagina';
    while (usedSlugs.has(sl)) sl += '-2';
    usedSlugs.add(sl); slugById[p.id] = sl;
  }

  site.pages = pages.map((lp: any): Page => {
    report.pages++;
    const nodes: Record<string, RNode> = {};
    const add = (type: RNode['type'], over: Partial<RNode>, style: Style, extra: Partial<RNode['style']> = {}) => {
      const n = makeNode(type, over); n.style = { base: style, ...extra }; nodes[n.id] = n; report.nodes++; return n;
    };
    const root = add('box', { name: 'Página', props: { tag: 'main' } }, { display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body' });

    const linkOf = (l: any): string => {
      if (!l || l.kind === 'none') return '';
      if (l.kind === 'url' && typeof l.url === 'string') return l.url;
      if (l.kind === 'page' && l.pageId && slugById[l.pageId]) return '#/' + slugById[l.pageId];
      if (l.kind === 'anchor' && l.anchor) return '#' + String(l.anchor).replace(/^#/, '');
      return '';
    };

    const convert = (ln: LNode, ctx: { role: string; onAccent: boolean }): RNode | null => {
      const t = ln.type;
      const dim = ctx.onAccent ? 'token:onAccent' : 'token:muted';
      switch (t) {
        case 'heading': {
          const lvl = Math.min(6, Math.max(1, ln.level || 2));
          const big = lvl === 1 || ctx.role === 'hero';
          const size = ctx.role === 'header' ? 22 : big ? 'clamp(40px, 6vw, 80px)' : lvl === 2 ? 'clamp(30px, 4vw, 48px)' : 22;
          return add('text', { name: ctx.role === 'header' ? 'Marca' : 'Título', props: { tag: ctx.role === 'header' ? 'p' : 'h' + lvl, text: ln.text || '' } },
            { fontFamily: 'token:display', fontSize: size, lineHeight: big ? 1.02 : 1.15, letterSpacing: big ? '-0.03em' : '-0.01em', fontWeight: 700, margin: 0, maxWidth: big ? 900 : 760, textWrap: 'balance' });
        }
        case 'paragraph':
          return add('text', { name: 'Párrafo', props: { tag: 'p', text: ln.text || '' } },
            { fontSize: ctx.role === 'hero' ? 20 : 17, lineHeight: 1.6, color: dim, margin: 0, maxWidth: 680 });
        case 'badge':
          return add('text', { name: 'Etiqueta', props: { tag: 'p', text: ln.text || '' } },
            { alignSelf: ctx.role === 'cta' ? 'center' : 'flex-start', fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '7px 12px', borderRadius: 999, background: ctx.onAccent ? 'rgba(255,255,255,.16)' : 'token:surface', color: ctx.onAccent ? 'token:onAccent' : 'token:accent', margin: 0 });
        case 'button': {
          const primary = ln.emphasis !== 'secondary';
          const href = linkOf(ln.link);
          if (ctx.role === 'header') return add('text', { name: 'Enlace', props: { tag: 'p', text: ln.label || 'Enlace', ...(href ? { href } : {}) } }, { fontSize: 15, fontWeight: 600, color: 'token:ink', margin: 0, textDecoration: 'none' }, { hover: { color: 'token:accent' } });
          const base: Style = primary
            ? { background: ctx.onAccent ? 'token:onAccent' : 'token:accent', color: ctx.onAccent ? 'token:accent' : 'token:onAccent' }
            : { background: 'transparent', color: ctx.onAccent ? 'token:onAccent' : 'token:ink', border: '1.5px solid currentColor' };
          return add('button', { name: primary ? 'Botón principal' : 'Botón secundario', props: { tag: 'button', text: ln.label || 'Botón', ...(href ? { href } : {}) } },
            { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '14px 26px', borderRadius: btnRadius, fontWeight: 600, fontSize: 16, cursor: 'pointer', transition: 'all .3s cubic-bezier(.23,1,.32,1)', ...base },
            { hover: { translate: '0 -2px' }, press: { scale: 0.97 } });
        }
        case 'image': {
          report.missingImages++;
          const ratio = typeof ln.ratio === 'string' && /^\d+:\d+$/.test(ln.ratio) ? ln.ratio.replace(':', '/') : '4/3';
          return add('image', { name: 'Imagen', props: { src: '', alt: ln.alt || '' } }, { width: '100%', aspectRatio: ratio, objectFit: 'cover', display: 'block', background: 'token:surface', borderRadius: radius });
        }
        case 'list': {
          const box = add('box', { name: 'Lista', props: { tag: 'ul' } }, { display: 'flex', flexDirection: 'column', gap: 10, padding: 0, margin: 0, listStyle: 'none' });
          for (const it of ln.items || []) { const li = add('text', { name: 'Elemento', props: { tag: 'li', text: '— ' + it } }, { fontSize: 16, lineHeight: 1.5, color: dim, margin: 0 }); box.children.push(li.id); }
          return box;
        }
        case 'card': {
          const card = add('box', { name: 'Tarjeta', props: { tag: 'article' } }, { display: 'flex', flexDirection: 'column', gap: 12, padding: 28, borderRadius: radius, background: ctx.onAccent ? 'rgba(255,255,255,.12)' : 'token:surface' });
          fill(card, ln.children || [], ctx); return card;
        }
        case 'row': {
          const row = add('box', { name: 'Fila', props: { tag: 'div' } }, { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }, { mobile: { flexDirection: 'column' } });
          fill(row, ln.children || [], ctx); return row;
        }
        case 'group': case 'container': {
          const g = add('box', { name: t === 'group' ? 'Grupo' : 'Contenido', props: { tag: 'div' } }, { display: 'flex', flexDirection: 'column', gap: 14 });
          fill(g, ln.children || [], ctx); return g;
        }
        default:
          if (!report.unknown.includes(t)) report.unknown.push(t);
          if (ln.text || ln.label) return add('text', { name: 'Texto', props: { tag: 'p', text: ln.text || ln.label || '' } }, { fontSize: 17, lineHeight: 1.6, margin: 0 });
          return null;
      }
    };

    /** Añade hijos agrupando botones seguidos en una fila y tarjetas seguidas en una rejilla. */
    function fill(parent: RNode, kids: LNode[], ctx: { role: string; onAccent: boolean }) {
      let i = 0;
      while (i < kids.length) {
        const k = kids[i];
        if (k.type === 'card' || (k.type === 'button' && ctx.role !== 'header')) {
          let j = i; while (j < kids.length && kids[j].type === k.type) j++;
          if (j - i > 1 || k.type === 'card') {
            const grid = k.type === 'card'
              ? add('box', { name: 'Rejilla de tarjetas', props: { tag: 'div' } }, { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, width: '100%' })
              : add('box', { name: 'Botones', props: { tag: 'div' } }, { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: ctx.role === 'cta' ? 'center' : 'flex-start' });
            for (; i < j; i++) { const c = convert(kids[i], ctx); if (c) grid.children.push(c.id); }
            parent.children.push(grid.id); continue;
          }
        }
        const c = convert(k, ctx); if (c) parent.children.push(c.id); i++;
      }
    }

    for (const sec of lp.sections as LNode[]) {
      report.sections++;
      const role = String(sec.role || 'content');
      const onAccent = role === 'cta';
      const footer = role === 'footer';
      const tag = role === 'header' ? 'header' : footer ? 'footer' : 'section';
      const pad = role === 'header' ? '18px 48px' : role === 'hero' ? '120px 48px 112px' : footer ? '72px 48px' : '96px 48px';
      const padM = role === 'header' ? '14px 20px' : role === 'hero' ? '72px 20px' : '64px 20px';
      const secStyle: Style = { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: pad, width: '100%', boxSizing: 'border-box' };
      if (onAccent) Object.assign(secStyle, { background: 'token:accent', color: 'token:onAccent', textAlign: 'center' });
      if (footer) Object.assign(secStyle, { background: 'token:ink', color: 'token:bg' });
      if (role === 'header') Object.assign(secStyle, { position: 'sticky', top: 0, zIndex: 20, background: 'token:bg', borderBottom: '1px solid token:surface' });
      const s = add('box', { name: sec.name || 'Sección', props: { tag, ...(sec.id ? { anchor: slugify(String(sec.name || role)) } : {}) } }, secStyle, { mobile: { padding: padM } });
      root.children.push(s.id);
      const inner = add('box', { name: 'Contenido', props: { tag: 'div' } },
        role === 'header'
          ? { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 28, width: '100%', maxWidth: 1200, flexWrap: 'wrap' }
          : { display: 'flex', flexDirection: 'column', gap: role === 'hero' ? 24 : 18, width: '100%', maxWidth: 1160, alignItems: onAccent ? 'center' : 'stretch' });
      s.children.push(inner.id);
      const ctx = { role, onAccent };
      const content = (sec.children || []).flatMap(c => (c.type === 'container' ? c.children || [] : [c]));
      if (role === 'header') {
        // Marca a la izquierda, enlaces y acciones agrupados a la derecha.
        const [brand, ...rest] = content;
        if (brand) { const b = convert(brand, ctx); if (b) inner.children.push(b.id); }
        const nav = add('box', { name: 'Navegación', props: { tag: 'nav' } }, { display: 'flex', flexDirection: 'row', gap: 24, alignItems: 'center', flexWrap: 'wrap' }, { mobile: { gap: 14 } });
        fill(nav, rest, ctx); inner.children.push(nav.id);
      } else fill(inner, content, ctx);
      if (footer) for (const id of inner.children) { const n = nodes[id]; if (n?.type === 'text') n.style.base.color = n.style.base.color === 'token:muted' ? 'token:surface' : n.style.base.color; }
    }
    return { id: uid('pg'), name: String(lp.title || 'Página'), slug: slugById[lp.id], root: root.id, nodes, title: lp.seo?.title, description: lp.seo?.description };
  });
  if (!site.pages.length) site.pages = newSite().pages;
  return { site, report };
}
