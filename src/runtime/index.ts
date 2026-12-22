import { Engine, type Mode } from './engine';
import { EditBridge } from './editor';
import type { Site } from '../model/types';

/* Punto de entrada del runtime. Lo usan tres contextos con el mismo código:
   - el lienzo del editor (mode=edit, recibe el sitio por postMessage),
   - la vista previa y miniaturas (mode=live / thumb),
   - el sitio exportado (lee el JSON incrustado en la página). */

declare global { interface Window { Redpoll: any } }

function boot() {
  const w = window, d = document;
  let host = d.getElementById('rp-root');
  if (!host) { host = d.createElement('div'); host.id = 'rp-root'; d.body.appendChild(host); }
  let eng: Engine | null = null; let bridge: EditBridge | null = null; let site: Site | null = null;
  // Sitio exportado: lleva su propio JSON y no habla con nadie. Solo el lienzo, la vista
  // previa y las miniaturas del editor (iframes sin #rp-site) aceptan mensajes.
  const embedded = d.getElementById('rp-site');
  const framed = w.parent !== w;
  const send = (m: any) => { if (embedded || !framed) return; try { w.parent.postMessage({ rp: 1, ...m }, '*'); } catch {} };

  const slugFromHash = () => (w.location.hash.match(/^#\/([\w-]+)/) || [])[1];
  const start = (s: Site, mode: Mode, page?: string, extra: any = {}) => {
    site = s;
    if (eng && eng.opts.mode !== mode) { bridge?.destroy(); bridge = null; eng.destroy(); eng = null; }
    if (!eng) eng = new Engine(host!, { mode });
    eng.opts.reveal = extra.reveal; eng.opts.varOverrides = extra.vars;
    eng.opts.onNavigate = extra.embedded ? (id: string) => send({ type: 'navigate', page: id }) : undefined;
    // Solo cambió el estilo: mismo sitio, página y modo. Se reescribe la hoja sin reconstruir el DOM.
    if (extra.styleOnly && eng.site && eng.site.id === s.id && eng.page && (page || slugFromHash()) === eng.page.id) eng.restyle(s);
    else eng.mount(s, page || slugFromHash());
    if (mode === 'edit' && !bridge) bridge = new EditBridge(eng, send);
    if (bridge && extra.selected !== undefined) bridge.select(extra.selected, false);
    send({ type: 'rendered', page: eng.page.id, height: d.documentElement.scrollHeight });
  };

  if (!embedded && framed) w.addEventListener('message', e => {
    // Solo la ventana que nos contiene (el editor) puede cargar o manejar el lienzo.
    if (e.source !== w.parent) return;
    const m = e.data; if (!m || m.rp !== 1) return;
    switch (m.type) {
      case 'load': start(m.site, m.mode, m.page, m); break;
      // El editor puede registrar su escucha después de nuestro primer 'ready': lo repetimos a petición.
      case 'hello': send({ type: 'ready' }); break;
      case 'select': bridge?.select(m.id, false); if (m.reveal && m.id) bridge?.reveal(m.id); break;
      case 'pick': bridge?.setPick(!!m.on); break;
      case 'links': if (bridge) bridge.showLinks = !!m.on; break;
      case 'preview': m.all ? bridge?.previewAll() : bridge?.preview(m.ids || []); break;
      case 'edittext': bridge?.editText(m.id); break;
      case 'rect': send({ type: 'rect', id: m.id, rect: bridge?.rect(m.id) }); break;
      case 'scroll': w.scrollTo({ top: m.y || 0 }); break;
    }
  });
  // '#/pagina' cambia de página; '#ancla' se desplaza a esa sección sin volver a montar.
  w.addEventListener('hashchange', () => {
    if (!eng || !site || eng.opts.mode !== 'live') return;
    const h = w.location.hash;
    if (h && !h.startsWith('#/')) { const el = anchorEl(h); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } }
    const target = slugFromHash();
    if (!h.startsWith('#/') && h) return;
    if (target && eng.page && (eng.page.slug === target || eng.page.id === target)) return;
    eng.mount(site, target); w.scrollTo(0, 0);
  });
  const anchorEl = (h: string) => { try { return d.getElementById(decodeURIComponent(h.slice(1))); } catch { return null; } };

  if (embedded) {
    try { start(JSON.parse(embedded.textContent || '{}'), 'live'); } catch (err) { host.textContent = 'No se pudo abrir este sitio.'; }
  } else send({ type: 'ready' });
}

window.Redpoll = { Engine, boot };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
