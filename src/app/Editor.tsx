import { useEffect, useState } from 'preact/hooks';
import { BREAKPOINTS } from '../model/types';
import { pathTo, findPage } from '../model/core';
import { migrate } from '../model/migrate';
import { site, page, pageId, node, selected, bp, slot, leftTab, inspTab, sheet, testMode, showTimeline, previewOpen, exportOpen, canUndo, canRedo, undo, redo, go, saveState, flushSave, toast, varPreview, type LeftTab, type InspTab } from './store';
import { Icon, IconBtn, Btn, Logo } from './ui';
import { Canvas, useFrame, frameDoc, RUNTIME } from './Canvas';
import { Layers, Insert, Pages, Assets, Data, System } from './panels';
import { StylePanel, MotionPanel, InteractPanel, ContentPanel } from './inspector';
import { Timeline } from './Timeline';
import { duplicate, remove, nudge, selectParent, handleKey } from './actions';
import { exportHTML } from './html';
import { canvasPost } from './Canvas';

const LEFT: [LeftTab, string, string][] = [['layers', 'Capas', 'layers'], ['insert', 'Añadir', 'plus'], ['pages', 'Páginas', 'pages'], ['assets', 'Recursos', 'image'], ['data', 'Datos', 'data'], ['system', 'Sistema', 'palette']];
const INSP: [InspTab, string, string][] = [['style', 'Estilo', 'style'], ['motion', 'Movimiento', 'motion'], ['interact', 'Interacción', 'bolt'], ['content', 'Contenido', 'content']];
const LeftBody = ({ t }: { t: LeftTab }) => t === 'layers' ? <Layers /> : t === 'insert' ? <Insert /> : t === 'pages' ? <Pages /> : t === 'assets' ? <Assets /> : t === 'data' ? <Data /> : <System />;
const InspBody = ({ t }: { t: InspTab }) => !node.value ? <div class="insp-empty"><Icon n="cursor" size={26} /><b>Selecciona un elemento</b><p>Toca cualquier cosa en el lienzo o en Capas para editar su estilo, movimiento, interacción y contenido.</p></div> : t === 'style' ? <StylePanel /> : t === 'motion' ? <MotionPanel /> : t === 'interact' ? <InteractPanel /> : <ContentPanel />;

function useMobile() { const [m, setM] = useState(innerWidth < 760); useEffect(() => { const h = () => setM(innerWidth < 760); addEventListener('resize', h); return () => removeEventListener('resize', h); }, []); return m; }

export function Editor() {
  const mobile = useMobile();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t.closest('input,textarea,select,[contenteditable]')) return; if (handleKey({ key: e.key, meta: e.metaKey || e.ctrlKey, shift: e.shiftKey, alt: e.altKey })) e.preventDefault(); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);
  useEffect(() => { slot.value = 'base'; }, [selected.value]);
  const s = site.value; if (!s) return <div class="loading">Abriendo proyecto…</div>;
  const crumbs = page.value && selected.value && page.value.nodes[selected.value] ? pathTo(page.value, selected.value) : [];
  return <div class={`editor ${mobile ? 'mobile' : ''} ${testMode.value ? 'testing' : ''}`}>
    <TopBar mobile={mobile} />
    {!mobile && <aside class="left" aria-label="Paneles">
      <nav class="rail">{LEFT.map(([k, l, ic]) => <button type="button" class={leftTab.value === k ? 'on' : ''} aria-pressed={leftTab.value === k} onClick={() => (leftTab.value = k)} title={l}><Icon n={ic} size={19} /><span>{l}</span></button>)}</nav>
      <div class="left-p"><h2>{LEFT.find(x => x[0] === leftTab.value)![1]}</h2><LeftBody t={leftTab.value} /></div>
    </aside>}
    <main class="stage" aria-label="Lienzo">
      <div class="canvas-w"><Canvas />
      {crumbs.length > 0 && !mobile && <nav class="crumbs" aria-label="Ruta del elemento">{crumbs.map((id, i) => <><button type="button" class={id === selected.value ? 'on' : ''} onClick={() => (selected.value = id)}>{page.value!.nodes[id].name}</button>{i < crumbs.length - 1 && <Icon n="chevron" size={11} />}</>)}</nav>}
      {mobile && node.value && !sheet.value && <QuickBar />}</div>
      {showTimeline.value && !mobile && <Timeline />}
    </main>
    {!mobile && <aside class="right" aria-label="Inspector">
      <div class="itabs" role="tablist">{INSP.map(([k, l, ic]) => <button type="button" role="tab" aria-selected={inspTab.value === k} class={inspTab.value === k ? 'on' : ''} onClick={() => (inspTab.value = k)}><Icon n={ic} size={16} /><span>{l}</span>{node.value && k === 'motion' && node.value.motion?.length ? <i class="dot" /> : null}{node.value && k === 'interact' && (node.value.events?.length || node.value.bind) ? <i class="dot" /> : null}</button>)}</div>
      {node.value && <div class="insp-head"><b>{node.value.name}</b><span>{({ box: 'Caja', text: 'Texto', button: 'Botón', image: 'Imagen', video: 'Video', svg: 'Gráfico', input: 'Campo', scene3d: 'Escena 3D', repeat: 'Repetidor', instance: 'Componente' } as any)[node.value.type]}</span></div>}
      <InspBody t={inspTab.value} />
    </aside>}
    {mobile && <MobileDock />}
    {mobile && sheet.value && <Sheet />}
    {previewOpen.value && <Preview />}
    {exportOpen.value && <ExportDialog />}
  </div>;
}

function TopBar({ mobile }: { mobile: boolean }) {
  const s = site.value!;
  return <header class="top">
    <button type="button" class="home" onClick={async () => { await flushSave(); go({ view: 'home' }); }} aria-label="Volver a proyectos" title="Proyectos"><Logo size={26} /></button>
    {!mobile && <div class="ttl"><b>{s.name}</b><span class={`save ${saveState.value}`}>{saveState.value === 'saved' ? 'Guardado' : saveState.value === 'saving' ? 'Guardando…' : 'No se pudo guardar'}</span></div>}
    {s.pages.length > 1 && <select class="pagesel" aria-label="Página" value={pageId.value} onChange={e => { pageId.value = (e.target as HTMLSelectElement).value; selected.value = null; }}>{s.pages.map(p => <option value={p.id}>{p.name}</option>)}</select>}
    <div class="sp" />
    <div class="devs" role="radiogroup" aria-label="Dispositivo">{BREAKPOINTS.map(b => <button type="button" role="radio" aria-checked={bp.value === b.id} class={bp.value === b.id ? 'on' : ''} title={`${b.label} (${b.width}px)`} onClick={() => (bp.value = b.id)}><Icon n={b.id} size={17} /></button>)}</div>
    <div class="sp" />
    <IconBtn icon="undo" label="Deshacer" disabled={!canUndo.value} onClick={undo} />
    <IconBtn icon="redo" label="Rehacer" disabled={!canRedo.value} onClick={redo} />
    {!mobile && <IconBtn icon="timeline" label="Línea de tiempo (T)" active={showTimeline.value} onClick={() => (showTimeline.value = !showTimeline.value)} />}
    <button type="button" class={`test ${testMode.value ? 'on' : ''}`} aria-pressed={testMode.value} onClick={() => { testMode.value = !testMode.value; toast(testMode.value ? 'Modo prueba: las interacciones y animaciones funcionan en el lienzo' : 'Modo edición'); }} title="Probar interacciones dentro del lienzo"><Icon n={testMode.value ? 'style' : 'cursor'} size={16} /><span>{testMode.value ? 'Editar' : 'Probar'}</span></button>
    <IconBtn icon="play" label="Vista previa" onClick={() => (previewOpen.value = true)} />
    <Btn kind="primary" icon="download" label={mobile ? 'Exportar' : undefined} onClick={() => (exportOpen.value = true)}>{mobile ? '' : 'Exportar'}</Btn>
  </header>;
}

function QuickBar() {
  const n = node.value!; const root = n.id === page.value!.root;
  return <div class="quick" role="toolbar" aria-label="Acciones rápidas">
    <span class="qn">{n.name}</span>
    {!root && <IconBtn icon="parent" label="Seleccionar contenedor" onClick={selectParent} />}
    {(n.type === 'text' || n.type === 'button') && <IconBtn icon="text" label="Editar texto" onClick={() => canvasPost({ type: 'edittext', id: n.id })} />}
    {!root && <IconBtn icon="up" label="Subir" onClick={() => nudge(-1)} />}
    {!root && <IconBtn icon="down" label="Bajar" onClick={() => nudge(1)} />}
    {!root && <IconBtn icon="copy" label="Duplicar" onClick={duplicate} />}
    {!root && <IconBtn icon="trash" label="Eliminar" onClick={remove} />}
    <IconBtn icon="style" label="Editar estilo" onClick={() => { inspTab.value = 'style'; sheet.value = 'style'; }} />
  </div>;
}
function MobileDock() {
  const items: [any, string, string][] = [['insert', 'Añadir', 'plus'], ['layers', 'Capas', 'layers'], ['style', 'Estilo', 'style'], ['motion', 'Movimiento', 'motion'], ['interact', 'Acción', 'bolt'], ['more', 'Más', 'more']];
  return <nav class="dock" aria-label="Herramientas">{items.map(([k, l, ic]) => <button type="button" class={sheet.value === k ? 'on' : ''} aria-pressed={sheet.value === k} onClick={() => { if (['style', 'motion', 'interact', 'content'].includes(k)) inspTab.value = k; else if (k !== 'more') leftTab.value = k; sheet.value = sheet.value === k ? null : k; }}><Icon n={ic} size={20} /><span>{l}</span></button>)}</nav>;
}
function Sheet() {
  const k = sheet.value!; const [tall, setTall] = useState(false);
  const insp = ['style', 'motion', 'interact', 'content'].includes(k);
  let sy = 0;
  return <div class={`sheet ${tall ? 'tall' : ''}`} role="dialog" aria-label="Panel">
    <div class="grab" onPointerDown={e => { sy = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }} onPointerUp={e => { const d = e.clientY - sy; if (d < -30) setTall(true); else if (d > 60) tall ? setTall(false) : (sheet.value = null); else setTall(!tall); }}><i /></div>
    <header class="sheet-h">
      {insp ? <div class="itabs">{INSP.map(([t, l, ic]) => <button type="button" class={k === t ? 'on' : ''} onClick={() => { inspTab.value = t; sheet.value = t; }}><Icon n={ic} size={16} /><span>{l}</span></button>)}</div>
        : k === 'more' ? <b>Más</b> : <b>{LEFT.find(x => x[0] === k)?.[1]}</b>}
      <IconBtn icon="close" label="Cerrar panel" onClick={() => (sheet.value = null)} />
    </header>
    <div class="sheet-b">
      {k === 'more' ? <div class="more">{LEFT.filter(x => !['layers', 'insert'].includes(x[0])).map(([t, l, ic]) => <button type="button" class="lib-i row" onClick={() => { leftTab.value = t; sheet.value = t; }}><span class="thumb"><Icon n={ic} size={20} /></span><span><b>{l}</b></span></button>)}
        <button type="button" class="lib-i row" onClick={() => { inspTab.value = 'content'; sheet.value = 'content'; }}><span class="thumb"><Icon n="content" size={20} /></span><span><b>Contenido del elemento</b></span></button>
        <button type="button" class="lib-i row" onClick={() => { sheet.value = null; showTimeline.value = true; toast('La línea de tiempo está disponible en pantallas anchas. En móvil ajusta cada movimiento desde Movimiento.'); }}><span class="thumb"><Icon n="timeline" size={20} /></span><span><b>Línea de tiempo</b><span>Mejor en tableta u ordenador</span></span></button></div>
        : insp ? <>{node.value && <div class="insp-head"><b>{node.value.name}</b></div>}<InspBody t={k as InspTab} /></> : <LeftBody t={k as LeftTab} />}
    </div>
  </div>;
}

function Preview() {
  const [dev, setDev] = useState(bp.value);
  const { ref, ready, post } = useFrame(() => {});
  useEffect(() => { if (ready.value) post({ type: 'load', site: site.value, page: pageId.value, mode: 'live' }); }, [ready.value]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && (previewOpen.value = false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const w = BREAKPOINTS.find(b => b.id === dev)!.width;
  return <div class="preview" role="dialog" aria-label="Vista previa">
    <header><b>Vista previa</b><div class="devs">{BREAKPOINTS.map(b => <button type="button" class={dev === b.id ? 'on' : ''} aria-pressed={dev === b.id} onClick={() => setDev(b.id)} title={b.label}><Icon n={b.id} size={17} /></button>)}</div><Btn icon="close" onClick={() => (previewOpen.value = false)}>Cerrar</Btn></header>
    <div class="pv-stage"><iframe ref={ref} title="Vista previa del sitio" srcdoc={frameDoc()} style={{ width: dev === 'desktop' ? '100%' : Math.min(w, innerWidth - 16) + 'px', maxWidth: '100%' }} /></div>
  </div>;
}

type AndroidExportBridge = { postMessage: (data: string) => void; onmessage: ((event: MessageEvent<string>) => void) | null };
let androidExportPending = false;

/** Descarga por el selector de Android o por las capacidades del navegador. */
async function download(name: string, text: string, type: string) {
  const android = (window as Window & { RedpollAndroidExport?: AndroidExportBridge }).RedpollAndroidExport;
  if (android) {
    if (androidExportPending) { toast('Termina la exportación en curso.'); return; }
    androidExportPending = true;
    android.onmessage = ({ data }) => {
      androidExportPending = false;
      android.onmessage = null;
      if (data === 'saved') toast('Archivo guardado');
      else if (data === 'too-large') toast('El archivo supera el tamaño admitido en Android.');
      else if (data !== 'cancelled') toast('No se pudo guardar el archivo.');
    };
    try { android.postMessage(JSON.stringify({ name, text, type })); }
    catch { android.onmessage(new MessageEvent('message', { data: 'error' })); }
    return;
  }
  const c = (window as any).claude;
  if (c?.use) { try { const d = await Promise.race([c.use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]) as any; if (d) { await d.save({ filename: name, data: new Blob([text], { type }) }); toast('Archivo listo'); return; } } catch { /* sigue con el respaldo */ } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Archivo listo'); }
  catch { copyText(text); }
}
async function copyText(text: string) { try { await navigator.clipboard.writeText(text); toast('Copiado al portapapeles'); } catch { toast('No se pudo copiar. Prueba la descarga.'); } }
const fileName = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'sitio';
function ExportDialog() {
  const s = site.value!;
  const clean = { ...s, pages: s.pages.filter(p => !p.slug.startsWith('__cmp-')) };
  const html = () => exportHTML(clean, RUNTIME);
  const size = (html().length / 1024).toFixed(0);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && (exportOpen.value = false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return <div class="modal" role="dialog" aria-labelledby="ex-t" onClick={e => e.target === e.currentTarget && (exportOpen.value = false)}>
    <div class="modal-c">
      <header><h2 id="ex-t">Exportar</h2><IconBtn icon="close" label="Cerrar" onClick={() => (exportOpen.value = false)} /></header>
      <div class="ex">
        <button type="button" class="ex-i" onClick={() => download(fileName(s.name) + '.html', html(), 'text/html')}><Icon n="download" size={22} /><span><b>Sitio web (HTML)</b><span>Un solo archivo de {size} KB con todas las páginas, estilos, movimiento e interacciones. Súbelo a cualquier hosting estático.</span></span></button>
        <button type="button" class="ex-i" onClick={() => download(fileName(s.name) + '.redpoll.json', JSON.stringify(s), 'application/json')}><Icon n="save" size={22} /><span><b>Proyecto de REDPOLL</b><span>Copia de seguridad editable. Ábrela desde Proyectos › Importar en cualquier navegador.</span></span></button>
      </div>
      <div class="btns"><Btn icon="copy" onClick={() => copyText(html())}>Copiar HTML</Btn><Btn icon="copy" onClick={() => copyText(JSON.stringify(s))}>Copiar proyecto</Btn></div>
      <p class="note">El 3D y las fuentes se cargan desde jsDelivr al abrir el sitio. Sin conexión o sin WebGL, cada escena muestra su alternativa.</p>
    </div>
  </div>;
}
export { migrate, findPage, varPreview };
