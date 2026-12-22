import type { Site } from '../model/types';
import { runtimeCSP } from './csp';

/* Un único documento host para lienzo, vista previa, miniaturas y exportación.
   Cambia solo cómo llega el sitio: por mensaje (editor) o incrustado (exportación). */

export const THREE_BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const esc = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function frameHTML(runtime: string, opts: { threeBase?: string; bg?: string } = {}): string {
  const base = opts.threeBase || (globalThis as any).__RP_THREE__ || THREE_BASE;
  const init = `window.__RP_THREE__=${JSON.stringify(base)}`; const code = esc(runtime);
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${attr(runtimeCSP([init, code], base))}"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>${init}</script>
<style>html,body{margin:0;background:${opts.bg || '#fff'}}</style></head><body><div id="rp-root"></div><script>${code}</script></body></html>`;
}

export function exportHTML(site: Site, runtime: string, opts: { threeBase?: string } = {}): string {
  const p = site.pages[0];
  const title = p.title || site.name;
  const desc = p.description || '';
  const data = JSON.stringify({ ...site, assets: site.assets });
  const base = opts.threeBase || THREE_BASE;
  const init = `window.__RP_THREE__=${JSON.stringify(base)}`; const code = esc(runtime);
  return `<!doctype html>
<html lang="${attr(site.settings.lang || 'es')}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${attr(runtimeCSP([init, code], base))}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${attr(title)}</title>
${desc ? `<meta name="description" content="${attr(desc)}">` : ''}
<meta property="og:title" content="${attr(title)}">
<meta name="generator" content="REDPOLL">
${site.settings.favicon ? `<link rel="icon" href="${attr(site.settings.favicon)}">` : ''}
<script>${init}</script>
<style>html,body{margin:0}</style>
</head>
<body>
<noscript><p style="font:18px/1.5 system-ui;padding:40px">${attr(title)}. Activa JavaScript para ver este sitio.</p></noscript>
<div id="rp-root"></div>
<script type="application/json" id="rp-site">${esc(data)}</script>
<script>${code}</script>
</body>
</html>`;
}
