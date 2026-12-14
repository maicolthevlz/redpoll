import { page, selected, mutate, showTimeline, inspTab } from './store';
import { IconBtn, Empty } from './ui';
import { canvasPost } from './Canvas';

/* Motion Studio: todos los movimientos de la página como pistas de un editor de video.
   Arrastra una barra para cambiar el retraso, su borde derecho para la duración y,
   en la pista de scroll, el tramo donde ocurre. */
export function Timeline() {
  const pg = page.value; if (!pg) return null;
  const rows = Object.values(pg.nodes).flatMap(n => (n.motion || []).map((m, i) => ({ n, m, i })));
  const timed = rows.filter(r => r.m.trigger !== 'scroll' && r.m.trigger !== 'loop');
  const scroll = rows.filter(r => r.m.trigger === 'scroll');
  const loops = rows.filter(r => r.m.trigger === 'loop');
  const total = Math.max(2000, ...timed.map(r => r.m.delay + r.m.duration + (r.m.stagger || 0) * 6)) * 1.1;
  const drag = (e: PointerEvent, id: string, i: number, kind: 'delay' | 'dur' | 'start' | 'end' | 'range', scale: number) => {
    e.preventDefault(); e.stopPropagation();
    const el = e.currentTarget as HTMLElement; el.setPointerCapture(e.pointerId);
    const n0 = pg.nodes[id].motion![i]; const sx = e.clientX; const key = `tl${id}${i}${kind}`;
    const mv = (ev: PointerEvent) => {
      const d = (ev.clientX - sx) * scale;
      mutate((_, p) => {
        const m = p.nodes[id].motion![i];
        if (kind === 'delay') m.delay = Math.max(0, Math.round((n0.delay + d) / 50) * 50);
        if (kind === 'dur') m.duration = Math.max(100, Math.round((n0.duration + d) / 50) * 50);
        const s0 = n0.scroll?.start ?? 0, e0 = n0.scroll?.end ?? 100;
        if (kind === 'start') m.scroll = { ...(m.scroll || { end: 100 }), start: Math.max(0, Math.min(e0 - 5, Math.round(s0 + d))) } as any;
        if (kind === 'end') m.scroll = { ...(m.scroll || { start: 0 }), end: Math.min(100, Math.max(s0 + 5, Math.round(e0 + d))) } as any;
        if (kind === 'range') { const w = e0 - s0; const ns = Math.max(0, Math.min(100 - w, Math.round(s0 + d))); m.scroll = { ...(m.scroll || {}), start: ns, end: ns + w } as any; }
      }, key);
    };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
  };
  const W = 1; // las barras usan porcentajes del ancho de la pista
  const label = (r: typeof rows[0]) => <button type="button" class={`tl-name ${selected.value === r.n.id ? 'on' : ''}`} onClick={() => { selected.value = r.n.id; inspTab.value = 'motion'; }}>{r.n.name}<small>{r.m.name || ''}</small></button>;
  return <div class="timeline" role="region" aria-label="Línea de tiempo">
    <header><b>Línea de tiempo</b><span class="note">Arrastra las barras para ajustar retraso, duración y tramo de scroll.</span>
      <IconBtn icon="play" label="Reproducir entradas" onClick={() => canvasPost({ type: 'preview', all: true })} /><IconBtn icon="close" label="Cerrar línea de tiempo" onClick={() => (showTimeline.value = false)} /></header>
    {!rows.length && <Empty icon="timeline" title="Esta página no tiene movimiento">Selecciona un elemento y añade una entrada en Movimiento o desde Añadir › Efectos.</Empty>}
    <div class="tl-body">
      {timed.length > 0 && <div class="tl-sec"><div class="tl-axis"><span /> {[0, 0.25, 0.5, 0.75].map(f => <i style={{ left: f * 100 + '%' }}>{((total * f) / 1000).toFixed(1)} s</i>)}</div>
        {timed.map(r => <div class="tl-row">{label(r)}<div class="tl-track">
          <div class={`tl-bar ${r.m.trigger}`} style={{ left: (r.m.delay / total) * 100 + '%', width: Math.max(1.5, (r.m.duration / total) * 100) + '%' }}
            onPointerDown={e => drag(e as any, r.n.id, r.i, 'delay', total / ((e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect().width * W))}>
            <span>{r.m.trigger === 'inView' ? 'al aparecer' : r.m.trigger === 'load' ? 'al cargar' : r.m.trigger === 'hover' ? 'hover' : r.m.trigger === 'press' ? 'al pulsar' : 'manual'}{r.m.split && r.m.split !== 'none' ? ' · escalonado' : ''}</span>
            <i class="tl-h" onPointerDown={e => drag(e as any, r.n.id, r.i, 'dur', total / ((e.currentTarget as HTMLElement).parentElement!.parentElement!.getBoundingClientRect().width))} />
          </div></div></div>)}
      </div>}
      {scroll.length > 0 && <div class="tl-sec"><div class="tl-axis scroll"><span /> {[0, 25, 50, 75].map(f => <i style={{ left: f + '%' }}>{f}%</i>)}</div>
        {scroll.map(r => { const s0 = r.m.scroll?.start ?? 0, e0 = r.m.scroll?.end ?? 100; return <div class="tl-row">{label(r)}<div class="tl-track">
          <div class="tl-bar scroll" style={{ left: s0 + '%', width: Math.max(2, e0 - s0) + '%' }} onPointerDown={e => drag(e as any, r.n.id, r.i, 'range', 100 / (e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect().width)}>
            <i class="tl-h l" onPointerDown={e => drag(e as any, r.n.id, r.i, 'start', 100 / ((e.currentTarget as HTMLElement).parentElement!.parentElement!.getBoundingClientRect().width))} />
            <span>scroll</span>
            <i class="tl-h" onPointerDown={e => drag(e as any, r.n.id, r.i, 'end', 100 / ((e.currentTarget as HTMLElement).parentElement!.parentElement!.getBoundingClientRect().width))} />
          </div></div></div>; })}
      </div>}
      {loops.length > 0 && <div class="tl-sec">{loops.map(r => <div class="tl-row">{label(r)}<div class="tl-track"><div class="tl-bar loop" style={{ left: 0, width: '100%' }}><span>bucle de {(r.m.duration / 1000).toFixed(1)} s</span></div></div></div>)}</div>}
    </div>
  </div>;
}
