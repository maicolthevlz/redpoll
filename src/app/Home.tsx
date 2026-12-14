import { useEffect, useRef, useState } from 'preact/hooks';
import type { Site } from '../model/types';
import { newSite, uid } from '../model/core';
import { migrate } from '../model/migrate';
import { storage, go, toast } from './store';
import { Icon, IconBtn, Btn, Logo, confirmAsk } from './ui';
import { useFrame, frameDoc } from './Canvas';
import { vitrea } from '../content/demos/vitrea';
import { pulso } from '../content/demos/pulso';
import { niebla } from '../content/demos/niebla';

export const TEMPLATES: { id: string; name: string; kind: string; hint: string; make: () => Site; swatch: string[] }[] = [
  { id: 'blank', name: 'En blanco', kind: 'Empieza de cero', hint: 'Una página vacía con el sistema de diseño de REDPOLL.', make: () => newSite('Sitio sin título'), swatch: ['#f6f5f2', '#17151c', '#c8102e'] },
  { id: 'vitrea', name: 'Vitrea', kind: 'Comercio 3D', hint: 'Catálogo filtrable, visor 3D ligado a la pieza, tallas, bolsa que recuerda y pedido de prueba.', make: vitrea, swatch: ['#0A1333', '#EAF1F6', '#FF7A1A'] },
  { id: 'pulso', name: 'Pulso', kind: 'Agencia creativa', hint: 'Tipografía cinética, cursor con etiquetas, tarjetas 3D, acordeón, carrusel y modal de proyecto.', make: pulso, swatch: ['#DCD6F7', '#1A1240', '#FF4D8D'] },
  { id: 'niebla', name: 'Donde nace el agua', kind: 'Editorial con scroll', hint: 'Parallax por capas, capítulos fijados, escena 3D que se llena de agua y gráficos que crecen.', make: niebla, swatch: ['#E3E9E4', '#10241D', '#E2A93B'] }
];

/** Miniatura viva: el mismo runtime en modo miniatura, escalado. */
function Thumb({ s }: { s: Site }) {
  const box = useRef<HTMLDivElement>(null); const [w, setW] = useState(300); const [vis, setVis] = useState(false);
  const { ref, ready, post } = useFrame(() => {});
  useEffect(() => { const el = box.current!; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); const io = new IntersectionObserver(es => es[0].isIntersecting && setVis(true)); io.observe(el); return () => { ro.disconnect(); io.disconnect(); }; }, []);
  useEffect(() => { if (ready.value) post({ type: 'load', site: s, mode: 'thumb' }); }, [ready.value, s.updated]);
  const k = w / 1280;
  return <div class="thumbv" ref={box} aria-hidden="true">{vis && <iframe ref={ref} tabIndex={-1} title="" srcdoc={frameDoc()} style={{ width: '1280px', height: '800px', transform: `scale(${k})` }} />}</div>;
}

export function Home() {
  const [list, setList] = useState<Site[] | null>(null);
  const [picker, setPicker] = useState(false);
  const load = async () => setList((await storage.all('projects')).sort((a, b) => b.updated - a.updated));
  useEffect(() => { load(); }, []);
  const create = async (t: typeof TEMPLATES[0]) => { const s = t.make(); s.id = uid('site'); s.created = s.updated = Date.now(); await storage.put('projects', s); go({ view: 'editor', id: s.id }); };
  const importFile = async (f: File) => {
    try { const s = migrate(JSON.parse(await f.text())); s.id = uid('site'); s.updated = Date.now(); await storage.put('projects', s); toast(`"${s.name}" importado`); load(); }
    catch (e: any) { toast(e?.message?.includes('REDPOLL') ? e.message : 'No se pudo leer el archivo. Usa un .redpoll.json exportado desde REDPOLL.'); }
  };
  return <div class="home">
    <header class="home-top"><div class="brand"><Logo size={34} /><b>REDPOLL</b></div>
      <label class="btn ghost up"><Icon n="upload" size={16} /><span>Importar</span><input type="file" accept=".json,application/json" onChange={e => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) importFile(f); }} /></label>
    </header>
    <section class="hero-h">
      <div><h1>Construye sitios que se mueven, responden y se pueden tocar.</h1>
      <p>Diseña con capas y rejillas, anima en una línea de tiempo, conecta elementos con interacciones y gira objetos 3D. Sin código y sin depender de nadie.</p>
      <Btn kind="primary" icon="plus" onClick={() => setPicker(true)}>Nuevo sitio</Btn></div>
      <div class="art" aria-hidden="true"><div class="cv"><i /><b>Hola,<br />mundo.</b></div><div class="selb" /><div class="tl"><span style={{ '--l': '4%', '--w': '38%' } as any} /><span style={{ '--l': '30%', '--w': '30%' } as any} /><span style={{ '--l': '52%', '--w': '40%' } as any} /><em /></div></div>
    </section>
    <section class="tpl-sec" aria-labelledby="tpl-h">
      <h2 id="tpl-h">Empieza desde un ejemplo</h2>
      <p class="sub">Cada ejemplo está hecho solo con las herramientas del editor. Ábrelo, desármalo y conviértelo en lo tuyo.</p>
      <div class="tpls">{TEMPLATES.slice(1).map(t => <button type="button" class="tpl" onClick={() => create(t)}>
        <span class="tpl-art" style={{ background: t.swatch[0], color: t.swatch[1] }}><i style={{ background: t.swatch[2] }} /><em>{t.name}</em></span>
        <span class="tpl-t"><b>{t.name}</b><small>{t.kind}</small></span><span class="tpl-h">{t.hint}</span></button>)}</div>
    </section>
    <section class="proj-sec" aria-labelledby="pr-h">
      <h2 id="pr-h">Tus proyectos</h2>
      {list === null ? <p class="sub">Cargando…</p> : !list.length ? <div class="noproj"><p>Todavía no tienes proyectos. Crea uno en blanco o abre un ejemplo para ver cómo está hecho.</p></div> :
        <div class="projs">{list.map(s => <article class="proj">
          <button type="button" class="proj-o" onClick={() => go({ view: 'editor', id: s.id })} aria-label={`Abrir ${s.name}`}><Thumb s={s} /></button>
          <div class="proj-m"><span><b>{s.name}</b><small>{s.pages.length} {s.pages.length === 1 ? 'página' : 'páginas'} · editado {new Date(s.updated).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</small></span>
            <IconBtn icon="copy" size={15} label="Duplicar proyecto" onClick={async () => { const c = { ...structuredClone(s), id: uid('site'), name: s.name + ' (copia)', updated: Date.now() }; await storage.put('projects', c); load(); }} />
            <IconBtn icon="trash" size={15} label="Borrar proyecto" onClick={async () => { if (!(await confirmAsk(`¿Borrar "${s.name}"? No se puede deshacer.`))) return; await storage.del('projects', s.id); load(); }} /></div>
        </article>)}</div>}
    </section>
    {picker && <div class="modal" role="dialog" aria-labelledby="np-t" onClick={e => e.target === e.currentTarget && setPicker(false)}><div class="modal-c">
      <header><h2 id="np-t">Nuevo sitio</h2><IconBtn icon="close" label="Cerrar" onClick={() => setPicker(false)} /></header>
      <div class="ex">{TEMPLATES.map(t => <button type="button" class="ex-i" onClick={() => create(t)}><span class="sw">{t.swatch.map(c => <i style={{ background: c }} />)}</span><span><b>{t.name}</b><span>{t.hint}</span></span></button>)}</div>
    </div></div>}
    <footer class="home-f">REDPOLL guarda tus proyectos en este navegador. Exporta una copia desde el editor para llevarla a otro lugar.</footer>
  </div>;
}
