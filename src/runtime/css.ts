import type { Site, RNode, Style, StyleValue } from '../model/types';
import { FONTS } from '../model/core';

const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'flexGrow', 'flexShrink', 'order', 'scale', 'columnCount', 'zoom', 'fillOpacity', 'strokeWidth']);
const kebab = (k: string) => k.replace(/[A-Z]/g, m => '-' + m.toLowerCase());

export const FONT_CDN = 'https://cdn.jsdelivr.net/npm/';

export function tokenize(v: string, site: Site): string {
  return v.replace(/token:([\w-]+)/g, (_, id) => id === 'radius' ? 'var(--rp-radius)' : id === 'space' ? 'var(--rp-space)' : site.tokens.fonts.some(f => f.id === id) ? `var(--rp-f-${id})` : `var(--rp-c-${id})`);
}

function val(k: string, v: StyleValue, site: Site): string {
  if (typeof v === 'number') {
    if (k === 'lineHeight') return v < 5 ? String(v) : `${v}px`;
    if (k === 'rotate') return `${v}deg`;
    if (UNITLESS.has(k)) return String(v);
    return `${v}px`;
  }
  return tokenize(String(v), site);
}

/** Traduce una hoja de estilo del modelo a declaraciones CSS. Admite atajos x/y. */
export function decls(style: Style | undefined, site: Site, magnetic = false): string {
  if (!style) return '';
  const out: string[] = [];
  let x: StyleValue | undefined, y: StyleValue | undefined;
  for (const k in style) {
    const v = style[k];
    if (v === '' || v === undefined || v === null) continue;
    if (k === 'x') { x = v; continue; }
    if (k === 'y') { y = v; continue; }
    const prop = kebab(k);
    const value = val(k, v, site);
    out.push(`${prop}:${value}`);
    if (k === 'backdropFilter') out.push(`-webkit-backdrop-filter:${value}`);
    if (k === 'backgroundClip' && value === 'text') out.push('-webkit-background-clip:text');
  }
  if (x !== undefined || y !== undefined || magnetic) {
    const px = (s: StyleValue | undefined) => (s === undefined ? '0px' : typeof s === 'number' ? `${s}px` : s);
    out.push(magnetic
      ? `translate:calc(${px(x)} + var(--rp-mx,0px)) calc(${px(y)} + var(--rp-my,0px))`
      : `translate:${px(x)} ${px(y)}`);
  }
  return out.join(';');
}

export function nodeCSS(n: RNode, site: Site): string {
  const s = n.style; const sel = `.rp-${n.id}`; let css = '';
  const mag = !!n.fx?.magnetic;
  const base = decls(s.base, site, mag) + (n.fx?.tilt ? ';transform:perspective(900px) rotateX(var(--rp-tx,0deg)) rotateY(var(--rp-ty,0deg));transition-property:transform,translate,' + (s.base.transitionProperty || 'all') : '');
  if (base) css += `${sel}{${base}}`;
  if (s.hover && Object.keys(s.hover).length) css += `@media (hover:hover){${sel}:hover{${decls(s.hover, site)}}}`;
  if (s.press && Object.keys(s.press).length) css += `${sel}:active{${decls(s.press, site)}}`;
  if (s.focus && Object.keys(s.focus).length) css += `${sel}:focus-visible{${decls(s.focus, site)}}`;
  if (s.states) for (const st in s.states) css += `${sel}[data-rp-s~="${st}"]{${decls(s.states[st], site)}}`;
  return css;
}

export function mediaCSS(nodes: RNode[], site: Site): string {
  let t = '', m = '';
  for (const n of nodes) {
    if (n.style.tablet && Object.keys(n.style.tablet).length) t += `.rp-${n.id}{${decls(n.style.tablet, site)}}`;
    if (n.style.mobile && Object.keys(n.style.mobile).length) m += `.rp-${n.id}{${decls(n.style.mobile, site)}}`;
  }
  return (t ? `@media (max-width:1024px){${t}}` : '') + (m ? `@media (max-width:640px){${m}}` : '');
}

export function fontFamiliesUsed(site: Site, nodes: RNode[]): string[] {
  const set = new Set<string>(site.tokens.fonts.map(f => f.family));
  const scan = (s?: Style) => { if (s?.fontFamily && typeof s.fontFamily === 'string' && !s.fontFamily.startsWith('token:')) set.add(s.fontFamily.split(',')[0].replace(/["']/g, '').trim()); };
  nodes.forEach(n => { scan(n.style.base); scan(n.style.tablet); scan(n.style.mobile); });
  return [...set];
}
export function fontLinks(families: string[]): string[] {
  return families.map(f => FONTS.find(x => x.family === f)).filter(Boolean).map(f => `${FONT_CDN}${f!.pkg}/index.css`);
}

export function siteCSS(site: Site, nodes: RNode[]): string {
  const c = site.tokens.colors.map(t => `--rp-c-${t.id}:${t.value}`).join(';');
  const f = site.tokens.fonts.map(t => `--rp-f-${t.id}:"${t.family}",${/Serif|Bodoni|Garamond|Playfair|Fraunces/.test(t.family) ? 'Georgia,serif' : 'system-ui,sans-serif'}`).join(';');
  let css = `:root{${c};${f};--rp-radius:${site.tokens.radius}px;--rp-space:${site.tokens.spacing}px}`;
  css += `*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%${site.settings.smoothScroll ? ';scroll-behavior:smooth' : ''}}body{margin:0;font-family:var(--rp-f-body,system-ui);-webkit-font-smoothing:antialiased;overflow-x:hidden}`;
  css += `h1,h2,h3,h4,h5,h6,p,figure,blockquote,ul,ol{margin:0;padding:0}ul,ol{list-style:none}img,video,canvas,svg{max-width:100%}button,input,select,textarea{font:inherit;color:inherit}button{background:none;border:0;cursor:pointer;padding:0;text-align:inherit}a{color:inherit;text-decoration:none}`;
  css += `[data-rp-hide]{display:none!important}.rp-svg>svg{width:100%;height:100%;display:block}.rp-field{display:grid;gap:6px}.rp-field input,.rp-field select,.rp-field textarea{min-height:46px;padding:10px 14px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:calc(var(--rp-radius)*.6);background:color-mix(in srgb,currentColor 4%,transparent);outline:none;transition:border-color .2s}.rp-field textarea{min-height:110px;resize:vertical}.rp-field input:focus,.rp-field select:focus,.rp-field textarea:focus{border-color:var(--rp-c-accent,currentColor)}.rp-field label{font-size:.88em;opacity:.75}.rp-field input[type=checkbox]{min-height:auto;width:20px;height:20px}.rp-field input[type=range]{padding:0;border:0;background:none;accent-color:var(--rp-c-accent)}`;
  css += `:focus-visible{outline:2px solid var(--rp-c-accent,#c8102e);outline-offset:3px}.rp-split{display:inline-block;white-space:pre}.rp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;
  css += `.rp-toast{position:fixed;left:50%;bottom:24px;z-index:2147483000;transform:translate(-50%,24px);opacity:0;padding:12px 20px;border-radius:999px;background:var(--rp-c-ink,#111);color:var(--rp-c-bg,#fff);font:500 15px/1.3 var(--rp-f-body,system-ui);transition:transform .4s cubic-bezier(.23,1,.32,1),opacity .3s;pointer-events:none;max-width:92vw}.rp-toast.on{transform:translate(-50%,0);opacity:1}`;
  css += `.rp-cursor{position:fixed;left:0;top:0;z-index:2147483001;border-radius:50%;pointer-events:none;display:grid;place-items:center;font:600 11px/1 var(--rp-f-body,system-ui);color:#fff;opacity:0;transition:width .3s cubic-bezier(.23,1,.32,1),height .3s cubic-bezier(.23,1,.32,1),margin .3s cubic-bezier(.23,1,.32,1),opacity .3s,background .3s}@media (hover:none),(pointer:coarse){.rp-cursor{display:none}}`;
  css += `.rp-scene{position:relative;overflow:hidden}.rp-scene canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;touch-action:pan-y}.rp-scene-fb{position:absolute;inset:0;display:grid;place-items:center;background-size:cover;background-position:center}`;
  for (const n of nodes) css += nodeCSS(n, site);
  css += mediaCSS(nodes, site);
  return css;
}
