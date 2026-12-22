import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useSignalEffect, useSignal } from '@preact/signals';
import runtime from '../../runtime-dist/runtime.js?raw';
import { frameHTML } from './html';
import { BREAKPOINTS, type Site } from '../model/types';
import { pathTo, moveNode } from '../model/core';
import { site, page, pageId, selected, hovered, bp, testMode, varPreview, picking, mutate, writeStyle, slot, toast, dragging, sheet, inspTab, isStyleOnlyPatch } from './store';
import * as store from './store';
import { handleKey } from './actions';

export const RUNTIME = runtime as string;
export const frameDoc = (bg?: string) => frameHTML(RUNTIME, { bg });
/** Los iframes del runtime pintan contenido no confiable (proyectos importados o sincronizados).
    Sin allow-same-origin quedan en un origen opaco: no ven IndexedDB, localStorage ni el DOM
    del editor, y solo se comunican por postMessage. */
export const FRAME_SANDBOX = 'allow-scripts';

/** Iframe con el runtime. Reutilizado por el lienzo, la vista previa y las miniaturas. */
export function useFrame(onMsg: (m: any) => void) {
  const ref = useRef<HTMLIFrameElement>(null);
  const ready = useSignal(false);
  // Escucha registrada antes de que el iframe ejecute nada; y, si aun así se perdió el 'ready'
  // inicial, al terminar de cargar el iframe se lo pedimos otra vez ('hello').
  const cb = useRef(onMsg); cb.current = onMsg;
  useLayoutEffect(() => {
    const h = (e: MessageEvent) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const m = e.data; if (!m || m.rp !== 1) return;
      if (m.type === 'ready') ready.value = true;
      cb.current(m);
    };
    addEventListener('message', h);
    const f = ref.current;
    const onLoad = () => { if (!ready.value) f?.contentWindow?.postMessage({ rp: 1, type: 'hello' }, '*'); };
    f?.addEventListener('load', onLoad);
    if (f?.contentDocument?.readyState === 'complete') onLoad();
    return () => { removeEventListener('message', h); f?.removeEventListener('load', onLoad); };
  }, []);
  const post = (m: any) => ref.current?.contentWindow?.postMessage({ rp: 1, ...m }, '*');
  return { ref, ready, post };
}

export function Canvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 800, h: 600 });
  const { ref, ready, post } = useFrame(m => {
    switch (m.type) {
      case 'select': selected.value = m.id; if (m.id && innerWidth < 760 && !sheet.value) { /* el menú contextual aparece solo */ } break;
      case 'hover': hovered.value = m.id; break;
      case 'picked': { const p = picking.value; if (p) { p.done(m.id); picking.value = null; } break; }
      case 'text': mutate((_, p) => { const n = p.nodes[m.id]; if (n) n.props.text = m.text; }); break;
      case 'move': { let ok = false; mutate((_, p) => { ok = moveNode(p, m.id, m.parent, m.index); }); if (!ok) toast('No se puede mover ahí'); selected.value = m.id; break; }
      case 'style': mutate((_, p) => { const n = p.nodes[m.id]; if (n) writeStyle(n, bp.value, slot.value.startsWith('state') ? 'base' : slot.value, m.patch); }, '', isStyleOnlyPatch(m.patch || {}) ? 'style' : 'full'); break;
      case 'key': handleKey(m); break;
      case 'notice': toast(m.text); inspTab.value = 'interact'; break;
      case 'dragging': dragging.value = m.on; break;
      case 'navigate': pageId.value = m.page; break;
    }
  });

  useEffect(() => {
    const el = wrap.current!; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  // Envío del documento: agrupado por fotograma para no re-renderizar en cada pulsación.
  const raf = useRef(0); const lastKey = useRef(''); const lastFrame = useRef(''); const pending = useRef(false);
  useSignalEffect(() => {
    const s = site.value; const pg = page.value; const mode = testMode.value ? 'live' : 'edit';
    const sel = selected.value; const vars = varPreview.value; bp.value;
    if (!s || !pg || !ready.value) return;
    const reveal = sel && pg.nodes[sel] ? pathTo(pg, sel).filter(id => pg.nodes[id]?.hidden) : [];
    const frame = JSON.stringify([s.id, pg.id, mode, reveal, vars]);
    const key = frame + s.updated;
    if (key === lastKey.current) { post({ type: 'select', id: sel }); return; }
    // Si solo cambió el estilo y el resto del encuadre es el mismo, el runtime reestiliza sin reconstruir el DOM.
    const styleOnly = store.lastChange === 'style' && lastFrame.current === frame && !pending.current;
    lastKey.current = key; lastFrame.current = frame;
    cancelAnimationFrame(raf.current);
    pending.current = !styleOnly || pending.current;
    raf.current = requestAnimationFrame(() => { const full = pending.current; pending.current = false; post({ type: 'load', site: s as Site, page: pg.id, mode, reveal, vars, selected: sel, embedded: true, styleOnly: !full }); });
  });
  useSignalEffect(() => { const p = picking.value; if (ready.value) post({ type: 'pick', on: !!p }); });
  // Selección desde capas: centra el elemento en el lienzo.
  const prevSel = useRef<string | null>(null);
  useSignalEffect(() => { const id = selected.value; if (ready.value && id && id !== prevSel.current) { post({ type: 'select', id, reveal: true }); } prevSel.current = id; });

  const dev = BREAKPOINTS.find(b => b.id === bp.value)!;
  const narrow = box.w < 560;
  const devW = narrow && bp.value === 'mobile' ? Math.max(320, box.w - 16) : dev.width;
  const pad = narrow ? 8 : 28;
  const scale = Math.min(1, (box.w - pad * 2) / devW);
  const frameH = Math.max(200, (box.h - pad * 2) / scale);

  (Canvas as any).post = post;
  return <div class={`canvas ${picking.value ? 'picking' : ''}`} ref={wrap}>
    <div class="artboard" style={{ width: devW * scale + 'px', height: frameH * scale + 'px', marginTop: pad + 'px' }}>
      <iframe ref={ref} title="Lienzo de edición" sandbox={FRAME_SANDBOX} srcdoc={frameDoc()} style={{ width: devW + 'px', height: frameH + 'px', transform: `scale(${scale})` }} />
    </div>
    {picking.value && <div class="pickbar" role="status"><b>Elige en el lienzo:</b> {picking.value.label}<button type="button" onClick={() => (picking.value = null)}>Cancelar</button></div>}
  </div>;
}
export const canvasPost = (m: any) => (Canvas as any).post?.(m);
