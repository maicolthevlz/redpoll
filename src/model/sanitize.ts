import DOMPurify from 'dompurify';
import type { Site, RNode, SceneProps } from './types';

/* Saneado compartido por el runtime (al pintar) y el editor (al importar, sincronizar
   y convertir). Un proyecto ajeno es contenido no confiable: su SVG, sus enlaces y sus
   colores nunca deben poder ejecutar código. */

type Purifier = ReturnType<typeof DOMPurify>;
const purifiers = new WeakMap<object, Purifier>();

/** SVG en línea: perfil SVG de DOMPurify, sin animaciones que puedan reescribir enlaces
    ni contenido HTML incrustado. */
const SVG_CONFIG = {
  USE_PROFILES: { svg: true, svgFilters: true },
  FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'object', 'embed', 'animate', 'set', 'animateMotion', 'animateTransform', 'animateColor', 'discard', 'handler', 'listener'],
  FORBID_ATTR: ['attributeName', 'values', 'from', 'to', 'by', 'begin', 'end'],
  ALLOW_DATA_ATTR: false
};

function purifier(win?: Window | null): Purifier | null {
  const w: any = win || (typeof window !== 'undefined' ? window : null);
  if (!w || !w.document || typeof w.document.createElement !== 'function') return null;
  let p = purifiers.get(w);
  if (!p) {
    p = DOMPurify(w);
    // Enlaces dentro del SVG: misma lista de protocolos que el resto del sitio.
    p.addHook('uponSanitizeAttribute', (_node, data) => {
      const name = data.attrName.toLowerCase();
      if ((name === 'href' || name === 'xlink:href' || name === 'src') && data.attrValue && !safeUrl(data.attrValue, 'media')) data.keepAttr = false;
    });
    purifiers.set(w, p);
  }
  return p;
}

/** Devuelve SVG sin scripts, manejadores ni URL peligrosas. Sin DOM disponible devuelve
    cadena vacía: si no se puede sanear, no se pinta. */
export function sanitizeSVG(svg: unknown, win?: Window | null): string {
  const s = String(svg ?? '');
  if (!s.trim()) return '';
  const p = purifier(win);
  if (!p) return '';
  return String(p.sanitize(s, SVG_CONFIG as any));
}

const LINK = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const MEDIA = new Set(['http:', 'https:', 'data:', 'blob:']);
const BASE = 'https://redpoll.invalid/';

/** Acepta rutas relativas, anclas y los protocolos de la lista. Usa el mismo analizador
    que el navegador (new URL), así que tabuladores, saltos de línea o caracteres de
    control dentro del esquema ("java\tscript:") no lo engañan. */
export function safeUrl(u: unknown, kind: 'link' | 'media' = 'link'): string {
  const s = typeof u === 'string' ? u : u == null ? '' : String(u);
  if (!s.trim()) return '';
  let url: URL;
  try { url = new URL(s, BASE); } catch { return ''; }
  return (kind === 'link' ? LINK : MEDIA).has(url.protocol) ? s : '';
}

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC = /^(?:rgba?|hsla?)\(\s*[-+0-9.%\s,/a-z]*\)$/i;
const NAMED = /^[a-z]{3,24}$/i;
/** Color CSS simple (#hex, rgb(), hsl() o nombre). Cualquier otra cosa se cambia por `fallback`. */
export function safeColor(c: unknown, fallback: string): string {
  if (typeof c !== 'string') return fallback;
  const v = c.trim();
  return HEX.test(v) || FUNC.test(v) || NAMED.test(v) ? v : fallback;
}

/** Mismos valores que defaultScene() en core.ts (no se importa para no inflar el runtime). */
export const SCENE_DEFAULTS = { color: '#ffffff', accent: '#c9a24d', liquid: '#f2a93b' };

const hasTemplate = (s: string) => s.includes('{{');

function cleanScene(sc: SceneProps): SceneProps {
  sc.color = safeColor(sc.color, SCENE_DEFAULTS.color);
  sc.accent = safeColor(sc.accent, SCENE_DEFAULTS.accent);
  if (sc.liquid) sc.liquid.color = safeColor(sc.liquid.color, SCENE_DEFAULTS.liquid);
  if (sc.model && !sc.model.startsWith('asset:') && !safeUrl(sc.model, 'media')) sc.model = '';
  if (sc.fallback && /^[a-z][\w+.-]*:/i.test(sc.fallback) && !sc.fallback.startsWith('asset:') && !safeUrl(sc.fallback, 'media')) sc.fallback = '';
  return sc;
}

function cleanNode(n: RNode): void {
  const p: any = n.props || {};
  if (n.type === 'svg' && typeof p.svg === 'string') p.svg = sanitizeSVG(p.svg);
  if (typeof p.href === 'string' && !hasTemplate(p.href) && !safeUrl(p.href, 'link')) delete p.href;
  for (const k of ['src', 'poster'] as const) if (typeof p[k] === 'string' && !hasTemplate(p[k]) && !p[k].startsWith('asset:') && !safeUrl(p[k], 'media')) p[k] = '';
  if (n.type === 'scene3d' && p.scene) cleanScene(p.scene);
  for (const ev of n.events || []) for (const a of ev.actions as any[]) if (a.do === 'openUrl' && typeof a.url === 'string' && !hasTemplate(a.url) && !safeUrl(a.url, 'link')) a.url = '';
}

/** Limpia un proyecto completo en sitio y lo devuelve. Se aplica a todo lo que entra
    desde fuera (importar, sincronizar, convertir REDPOLL Studio) y al abrir. */
export function sanitizeSite<T extends Site>(site: T): T {
  for (const pg of site.pages || []) for (const k in pg.nodes) cleanNode(pg.nodes[k]);
  for (const c of site.components || []) for (const k in c.nodes) cleanNode(c.nodes[k]);
  for (const a of site.assets || []) if (typeof a.url === 'string' && !safeUrl(a.url, 'media')) a.url = '';
  if (site.settings?.favicon && !safeUrl(site.settings.favicon, 'media')) site.settings.favicon = '';
  return site;
}
