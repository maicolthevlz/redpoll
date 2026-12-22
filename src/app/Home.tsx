import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import type { Site } from '../model/types';
import { newSite, uid } from '../model/core';
import { migrate } from '../model/migrate';
import { sanitizeSite } from '../model/sanitize';
import { readErrors, clearErrors, logError } from './errors';
import { isLegacyStudioDoc, fromLegacyStudio } from '../model/legacy';
import { storage, go, toast, persistent, pushSite } from './store';
import * as sync from './sync';
import { Icon, IconBtn, Btn, Logo, confirmAsk, ask } from './ui';
import { useFrame, frameDoc, FRAME_SANDBOX } from './Canvas';
import { download, fileName } from './files';
import { carryOverPrevious } from './carryover';
import { vitrea } from '../content/demos/vitrea';
import { pulso } from '../content/demos/pulso';
import { niebla } from '../content/demos/niebla';
import { BUSINESS_TEMPLATES } from '../content/templates';

export interface Template { id: string; name: string; kind: string; hint: string; make: () => Site; swatch: string[]; group: string }
export const TEMPLATES: Template[] = [
  { id: 'blank', name: 'En blanco', kind: 'Empieza de cero', group: 'En blanco', hint: 'Una página vacía con el sistema de diseño de REDPOLL.', make: () => newSite('Sitio sin título'), swatch: ['#f6f5f2', '#17151c', '#c8102e'] },
  ...BUSINESS_TEMPLATES.map(t => ({ id: t.id, name: t.name, kind: t.category, group: t.category, hint: t.hint, make: t.make, swatch: t.swatch })),
  { id: 'vitrea', name: 'Vitrea', kind: 'Comercio 3D', group: 'Interactivos', hint: 'Catálogo filtrable, visor 3D ligado a la pieza, tallas, bolsa que recuerda y pedido de prueba.', make: vitrea, swatch: ['#0A1333', '#EAF1F6', '#FF7A1A'] },
  { id: 'pulso', name: 'Pulso', kind: 'Agencia creativa', group: 'Interactivos', hint: 'Tipografía cinética, cursor con etiquetas, tarjetas 3D, acordeón, carrusel y modal de proyecto.', make: pulso, swatch: ['#DCD6F7', '#1A1240', '#FF4D8D'] },
  { id: 'niebla', name: 'Donde nace el agua', kind: 'Editorial con scroll', group: 'Interactivos', hint: 'Parallax por capas, capítulos fijados, escena 3D que se llena de agua y gráficos que crecen.', make: niebla, swatch: ['#E3E9E4', '#10241D', '#E2A93B'] }
];
const GROUPS = ['Todas', ...Array.from(new Set(TEMPLATES.slice(1).map(t => t.group)))];

type Tab = 'inicio' | 'plantillas' | 'proyectos' | 'ajustes';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Inicio', icon: 'home' }, { id: 'plantillas', label: 'Plantillas', icon: 'grid' },
  { id: 'proyectos', label: 'Proyectos', icon: 'pages' }, { id: 'ajustes', label: 'Ajustes', icon: 'settings' }
];
export const tabFromHash = (): Tab => { const m = location.hash.match(/^#\/(plantillas|proyectos|ajustes)\b/); return (m?.[1] as Tab) || 'inicio'; };
export const homeTab = signal<Tab>(tabFromHash());
/** Atrás en el inicio: vuelve a la primera pestaña antes de salir. */
export function homeBack() { if (homeTab.value === 'inicio') return false; setTab('inicio'); return true; }
function setTab(t: Tab) { homeTab.value = t; try { history.replaceState(null, '', t === 'inicio' ? '#/' : `#/${t}`); } catch {} window.scrollTo?.(0, 0); }

/* Las plantillas se construyen una vez por sesión para sus miniaturas. */
const tplCache = new Map<string, Site>();
const tplSite = (t: Template) => { let s = tplCache.get(t.id); if (!s) { s = t.make(); tplCache.set(t.id, s); } return s; };

/** Miniatura viva: el mismo runtime en modo miniatura, escalado. Solo se monta al acercarse a la pantalla. */
function Thumb({ s }: { s: Site }) {
  const box = useRef<HTMLDivElement>(null); const [w, setW] = useState(300); const [vis, setVis] = useState(false);
  const { ref, ready, post } = useFrame(() => {});
  useEffect(() => { const el = box.current!; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); const io = new IntersectionObserver(es => es[0].isIntersecting && setVis(true), { rootMargin: '200px' }); io.observe(el); return () => { ro.disconnect(); io.disconnect(); }; }, []);
  useEffect(() => { if (ready.value) post({ type: 'load', site: s, mode: 'thumb' }); }, [ready.value, s.updated, s.id]);
  const k = w / 1280;
  return <div class="thumbv" ref={box} aria-hidden="true">{vis && <iframe ref={ref} tabIndex={-1} title="" sandbox={FRAME_SANDBOX} srcdoc={frameDoc()} style={{ width: '1280px', height: '800px', transform: `scale(${k})` }} />}</div>;
}

async function createFrom(t: Template) {
  const s = t.make(); s.id = uid('site'); s.created = s.updated = Date.now();
  if (t.id !== 'blank') s.name = t.name;
  try { await storage.put('projects', s); go({ view: 'editor', id: s.id }); }
  catch { toast('No se pudo crear: el almacenamiento del navegador está lleno.'); }
}

/** Lee un archivo: proyecto de REDPOLL, proyecto de REDPOLL Studio o almacén completo de su API. */
export function parseImport(raw: any): { sites: Site[]; converted: number } {
  const rows = Array.isArray(raw) ? raw : [raw];
  const sites: Site[] = []; let converted = 0;
  for (const r of rows) {
    const doc = r && typeof r === 'object' && r.document && typeof r.document === 'object' ? r.document : r;
    if (isLegacyStudioDoc(doc)) { const { site } = fromLegacyStudio(structuredClone(doc)); if (r?.name) site.name = String(r.name); sites.push(sanitizeSite(site)); converted++; }
    else sites.push(sanitizeSite(migrate(doc)));
  }
  return { sites, converted };
}

function ImportButton({ onDone, label = 'Importar' }: { onDone: () => void; label?: string }) {
  const run = async (f: File) => {
    try {
      const { sites, converted } = parseImport(JSON.parse(await f.text()));
      for (const s of sites) { s.id = uid('site'); s.updated = Date.now(); await storage.put('projects', s); }
      toast(sites.length === 1 ? `"${sites[0].name}" importado${converted ? ' desde REDPOLL Studio' : ''}` : `${sites.length} proyectos importados${converted ? ` (${converted} desde REDPOLL Studio)` : ''}`);
      onDone();
    } catch (e: any) { logError('importar', e instanceof SyntaxError ? 'JSON no válido' : e); toast(e?.message?.includes('REDPOLL') ? e.message : 'No se pudo leer el archivo. Usa un .redpoll.json exportado desde REDPOLL.'); }
  };
  return <label class="btn ghost up"><Icon n="upload" size={16} /><span>{label}</span><input type="file" accept=".json,application/json" onChange={e => { const i = e.target as HTMLInputElement; const f = i.files?.[0]; if (f) run(f); i.value = ''; }} /></label>;
}

function TemplateCard({ t }: { t: Template }) {
  const s = useMemo(() => tplSite(t), [t.id]);
  return <article class="tcard">
    <button type="button" class="tcard-o" onClick={() => createFrom(t)} aria-label={`Usar la plantilla ${t.name}`}><Thumb s={s} /></button>
    <div class="tcard-m"><span><b>{t.name}</b><small>{t.kind} · {s.pages.length} {s.pages.length === 1 ? 'página' : 'páginas'}</small></span><Btn kind="ghost" onClick={() => createFrom(t)}>Usar</Btn></div>
    <p class="tcard-h">{t.hint}</p>
  </article>;
}

function ProjectCard({ s, reload }: { s: Site; reload: () => void }) {
  const [menu, setMenu] = useState(false);
  const synced = sync.config.value.enabled && sync.knownVersion(s.id) !== undefined;
  const act = async (k: string) => {
    setMenu(false);
    try {
      if (k === 'rename') { const n = await ask('Nombre del proyecto', s.name); if (!n?.trim()) return; await storage.put('projects', { ...s, name: n.trim(), updated: Date.now() }); if (sync.config.value.enabled) void pushSite(s.id); reload(); }
      if (k === 'dup') { const c = { ...structuredClone(s), id: uid('site'), name: s.name + ' (copia)', created: Date.now(), updated: Date.now() }; await storage.put('projects', c); reload(); toast('Proyecto duplicado'); }
      if (k === 'export') download(fileName(s.name) + '.redpoll.json', JSON.stringify(s), 'application/json');
      if (k === 'del') { if (!(await confirmAsk(`¿Borrar "${s.name}"? No se puede deshacer.`))) return; await storage.del('projects', s.id); if (sync.config.value.enabled) await sync.remove(s.id); reload(); toast('Proyecto borrado'); }
    } catch { toast('No se pudo completar la acción: el almacenamiento rechazó el cambio.'); }
  };
  return <article class="proj">
    <button type="button" class="proj-o" onClick={() => go({ view: 'editor', id: s.id })} aria-label={`Abrir ${s.name}`}><Thumb s={s} /></button>
    <div class="proj-m"><span><b>{s.name}</b><small>{s.pages.length} {s.pages.length === 1 ? 'página' : 'páginas'} · {new Date(s.updated).toLocaleDateString('es', { day: 'numeric', month: 'short' })}{synced ? ' · en el servidor' : ''}</small></span>
      <div class="menu-w"><IconBtn icon="more" size={16} label={`Opciones de ${s.name}`} onClick={() => setMenu(!menu)} />
        {menu && <div class="pmenu" role="menu" onMouseLeave={() => setMenu(false)}>
          <button role="menuitem" type="button" onClick={() => act('rename')}><Icon n="pencil" size={15} />Renombrar</button>
          <button role="menuitem" type="button" onClick={() => act('dup')}><Icon n="copy" size={15} />Duplicar</button>
          <button role="menuitem" type="button" onClick={() => act('export')}><Icon n="download" size={15} />Exportar copia</button>
          <button role="menuitem" type="button" class="danger" onClick={() => act('del')}><Icon n="trash" size={15} />Borrar</button>
        </div>}
      </div></div>
  </article>;
}

function Projects({ list, reload, limit }: { list: Site[] | null; reload: () => void; limit?: number }) {
  const [q, setQ] = useState(''); const [sort, setSort] = useState<'recent' | 'name'>('recent');
  if (list === null) return <p class="sub">Cargando…</p>;
  if (!list.length) return <div class="noproj"><p>Todavía no tienes proyectos. Empieza con una plantilla o con una página en blanco.</p><div class="row-b"><Btn kind="primary" icon="plus" onClick={() => setTab('plantillas')}>Elegir plantilla</Btn><ImportButton onDone={reload} /></div></div>;
  const needle = q.trim().toLowerCase();
  let rows = list.filter(s => !needle || s.name.toLowerCase().includes(needle));
  rows = sort === 'name' ? [...rows].sort((a, b) => a.name.localeCompare(b.name, 'es')) : rows;
  if (limit) rows = rows.slice(0, limit);
  return <>
    {!limit && <div class="ptools">
      <label class="search"><Icon n="search" size={16} /><input type="search" placeholder="Buscar proyectos" aria-label="Buscar proyectos" value={q} onInput={e => setQ((e.target as HTMLInputElement).value)} /></label>
      <label class="sortsel"><Icon n="sort" size={15} /><select aria-label="Ordenar" value={sort} onChange={e => setSort((e.target as HTMLSelectElement).value as any)}><option value="recent">Recientes</option><option value="name">Por nombre</option></select></label>
      <ImportButton onDone={reload} />
    </div>}
    {!rows.length ? <p class="sub">Ningún proyecto coincide con «{q}».</p> : <div class="projs">{rows.map(s => <ProjectCard key={s.id} s={s} reload={reload} />)}</div>}
  </>;
}

function Templates({ compact }: { compact?: boolean }) {
  const [g, setG] = useState('Todas');
  const items = TEMPLATES.slice(1).filter(t => g === 'Todas' || t.group === g);
  const shown = compact ? TEMPLATES.slice(1, 5) : items;
  return <>
    {!compact && <div class="chips" role="tablist" aria-label="Categorías">{GROUPS.map(x => <button type="button" role="tab" aria-selected={g === x} class={g === x ? 'on' : ''} onClick={() => setG(x)}>{x}</button>)}</div>}
    <div class="tgrid">{!compact && g === 'Todas' && <article class="tcard blank"><button type="button" class="tcard-o" onClick={() => createFrom(TEMPLATES[0])} aria-label="Empezar en blanco"><span class="blank-i"><Icon n="plus" size={28} /></span></button><div class="tcard-m"><span><b>En blanco</b><small>Empieza de cero</small></span><Btn kind="ghost" onClick={() => createFrom(TEMPLATES[0])}>Usar</Btn></div><p class="tcard-h">Una página vacía con el sistema de diseño de REDPOLL.</p></article>}
      {shown.map(t => <TemplateCard key={t.id} t={t} />)}</div>
  </>;
}

/** Registro local de fallos: se puede descargar para enviarlo o borrar. No incluye proyectos. */
function ErrorLog() {
  const [n, setN] = useState(() => readErrors().length);
  return <section class="scard">
    <h3><Icon n="info" size={18} />Registro de errores</h3>
    <p class="sub">{n ? `${n} ${n === 1 ? 'error guardado' : 'errores guardados'} en este dispositivo.` : 'Sin errores registrados.'} Solo guarda el tipo de fallo y un mensaje corto, nunca el contenido de tus proyectos.</p>
    {n > 0 && <div class="row-b"><Btn kind="ghost" icon="download" onClick={() => download('redpoll-errores.json', JSON.stringify(readErrors(), null, 2), 'application/json')}>Descargar registro</Btn><Btn kind="ghost" onClick={() => { clearErrors(); setN(0); }}>Borrar registro</Btn></div>}
  </section>;
}

function Settings({ reload }: { reload: () => void }) {
  const cfg = sync.config.value;
  const [url, setUrl] = useState(cfg.url); const [busy, setBusy] = useState(false);
  const [remote, setRemote] = useState<sync.RemoteEntry[] | null>(null);
  const [usage, setUsage] = useState('');
  useEffect(() => { navigator.storage?.estimate?.().then(e => { if (e.usage !== undefined) setUsage(`${(e.usage / 1048576).toFixed(1)} MB usados${e.quota ? ` de ${(e.quota / 1073741824).toFixed(1)} GB disponibles` : ''}.`); }).catch(() => {}); }, []);
  const save = (enabled: boolean) => { if (!sync.validUrl(url)) { toast('Escribe una dirección que empiece por http:// o https://'); return; } sync.saveConfig({ url, enabled }); toast(enabled ? 'Sincronización activada' : 'Sincronización desactivada'); };
  const test = async () => { if (!sync.validUrl(url)) { toast('Dirección no válida'); return; } setBusy(true); sync.saveConfig({ url, enabled: cfg.enabled }); const ok = await sync.ping(); setBusy(false); toast(ok ? 'El servidor responde' : 'No hay respuesta del servidor'); };
  const syncNow = async () => {
    setBusy(true);
    const entries = await sync.list(); setRemote(entries);
    if (entries) {
      const local = await storage.all('projects') as Site[];
      const p = sync.plan(local, entries);
      for (const e of p.download) { try { const { site } = sync.toLocal(e); await storage.put('projects', site); } catch (err) { logError('sincronización', err, 'descarga'); } }
      for (const s of p.upload) await pushSite(s.id);
      toast(`Sincronizado: ${p.download.length} recibidos, ${p.upload.length} enviados${p.legacy.length ? `, ${p.legacy.length} de REDPOLL Studio por convertir` : ''}`);
      reload();
    } else toast(sync.syncMessage.value || 'No se pudo sincronizar');
    setBusy(false);
  };
  const convert = async (e: sync.RemoteEntry) => { const { site } = sync.toLocal(e); site.id = uid('site'); site.updated = Date.now(); await storage.put('projects', site); toast(`"${site.name}" convertido. El original sigue en el servidor.`); reload(); };
  const st = sync.syncState.value;
  return <div class="settings">
    <section class="scard">
      <h3><Icon n="cloud" size={18} />Servidor de REDPOLL</h3>
      <p class="sub">Opcional. Guarda una copia de tus proyectos en la API de REDPOLL (la de tu equipo o la de tu ordenador) y recupera los proyectos de REDPOLL Studio. Sin servidor, todo se sigue guardando en este dispositivo.</p>
      <label class="field"><span>Dirección</span><input type="url" inputMode="url" value={url} onInput={e => setUrl((e.target as HTMLInputElement).value)} placeholder="http://localhost:5051" /></label>
      <div class="row-b">
        <label class="tog"><input type="checkbox" checked={cfg.enabled} onChange={e => save((e.target as HTMLInputElement).checked)} /><span>Sincronizar automáticamente</span></label>
        <Btn kind="ghost" onClick={test} disabled={busy}>Probar conexión</Btn>
        <Btn kind="primary" icon="cloud" onClick={syncNow} disabled={busy || !cfg.enabled}>Sincronizar ahora</Btn>
      </div>
      <p class={`syncst ${st}`} role="status">{st === 'off' ? 'Desactivada' : st === 'ok' ? 'Al día' : st === 'syncing' ? 'Sincronizando…' : st === 'conflict' ? 'Conflicto resuelto con una copia aparte' : st === 'offline' ? `Sin conexión. ${sync.syncMessage.value}` : st === 'error' ? `Error. ${sync.syncMessage.value}` : 'Lista'}</p>
      {remote && remote.some(e => e.kind === 'legacy') && <div class="legacy">
        <h4>Proyectos de REDPOLL Studio en el servidor</h4>
        <p class="sub">Se crean como proyectos nuevos con su contenido, páginas y colores. Las imágenes del banco anterior quedan como marcador para que elijas una nueva.</p>
        <ul>{remote.filter(e => e.kind === 'legacy').map(e => <li><span><b>{e.remote.name}</b><small>versión {e.remote.version} · {new Date(e.remote.updatedAt).toLocaleDateString('es')}</small></span><Btn kind="ghost" onClick={() => convert(e)}>Convertir</Btn></li>)}</ul>
      </div>}
    </section>
    <section class="scard">
      <h3><Icon n="save" size={18} />Este dispositivo</h3>
      {persistent.value ? <p class="sub">Los proyectos se guardan en este navegador mientras editas y al salir o cambiar de aplicación. {usage}</p>
        : <p class="sub warn">Este navegador no permite guardar datos de forma permanente (por ejemplo, en modo privado). Exporta una copia antes de cerrar.</p>}
      <div class="row-b"><ImportButton onDone={reload} label="Importar archivo" /><Btn kind="ghost" onClick={async () => { const ok = await navigator.storage?.persist?.(); toast(ok ? 'El navegador conservará tus proyectos' : 'El navegador decide cuándo liberar espacio'); }}>Pedir almacenamiento permanente</Btn></div>
      <p class="note">Importar acepta proyectos .redpoll.json, proyectos de REDPOLL Studio y el archivo sites.json de su API.</p>
    </section>
    <ErrorLog />
    <section class="scard">
      <h3><Icon n="info" size={18} />Acerca de</h3>
      <p class="sub">REDPOLL construye sitios web con capas, estilos por dispositivo, movimiento, interacciones y 3D. Lo que ves al editar es lo que se exporta: el editor, la vista previa y el sitio publicado usan el mismo motor.</p>
    </section>
  </div>;
}

export function Home() {
  const [list, setList] = useState<Site[] | null>(null);
  const load = async () => setList((await storage.all('projects')).sort((a, b) => b.updated - a.updated));
  useEffect(() => {
    (async () => {
      // Una sola vez: los proyectos que dejó en este dispositivo la versión anterior de REDPOLL.
      try {
        const r = await carryOverPrevious(storage);
        if (r?.imported) toast(`Recuperamos ${r.imported === 1 ? 'un proyecto' : `${r.imported} proyectos`} de la versión anterior.${r.missingImages ? ' Sus imágenes quedan como marcadores para reemplazar.' : ''}`);
      } catch (e) { logError('arrastre', e); toast('No pudimos traer los proyectos de la versión anterior. Lo intentaremos de nuevo al abrir.'); }
      await load();
    })();
  }, []);
  const tab = homeTab.value;
  return <div class="home">
    <header class="home-top"><div class="brand"><Logo size={34} /><b>REDPOLL</b></div>
      <nav class="htabs" aria-label="Secciones">{TABS.map(t => <button type="button" class={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>{t.label}</button>)}</nav>
      <Btn kind="primary" icon="plus" onClick={() => setTab('plantillas')}>Crear sitio</Btn>
    </header>
    {!persistent.value && <p class="banner warn" role="alert">Este navegador no guarda datos de forma permanente. Exporta tus proyectos antes de cerrar.</p>}
    {tab === 'inicio' && <>
      <section class="hero-h">
        <div><h1>Construye sitios que se mueven, responden y se pueden tocar.</h1>
          <p>Cabeceras, portadas, carruseles, formularios y pies de página reales, con estilos por dispositivo, movimiento e interacciones. Sin código y sin depender de nadie.</p>
          <div class="row-b"><Btn kind="primary" icon="plus" onClick={() => setTab('plantillas')}>Crear sitio</Btn>{list && list.length > 0 && <Btn kind="ghost" onClick={() => go({ view: 'editor', id: list[0].id })}>Seguir con «{list[0].name}»</Btn>}</div></div>
        <div class="art" aria-hidden="true"><div class="cv"><i /><b>Hola,<br />mundo.</b></div><div class="selb" /><div class="tl"><span style={{ '--l': '4%', '--w': '38%' } as any} /><span style={{ '--l': '30%', '--w': '30%' } as any} /><span style={{ '--l': '52%', '--w': '40%' } as any} /><em /></div></div>
      </section>
      {list && list.length > 0 && <section class="proj-sec" aria-labelledby="rc-h"><div class="sh"><h2 id="rc-h">Continúa donde lo dejaste</h2><button type="button" class="more" onClick={() => setTab('proyectos')}>Ver todos <Icon n="chevron" size={14} /></button></div><Projects list={list} reload={load} limit={3} /></section>}
      <section class="tpl-sec" aria-labelledby="tp-h"><div class="sh"><h2 id="tp-h">Plantillas destacadas</h2><button type="button" class="more" onClick={() => setTab('plantillas')}>Ver las {TEMPLATES.length - 1} <Icon n="chevron" size={14} /></button></div><Templates compact /></section>
    </>}
    {tab === 'plantillas' && <section class="tpl-sec" aria-labelledby="tp2-h"><h2 id="tp2-h">Plantillas</h2><p class="sub">Sitios completos con cabecera, secciones, formularios y pie, listos para móvil. Elige una y cámbiala entera.</p><Templates /></section>}
    {tab === 'proyectos' && <section class="proj-sec" aria-labelledby="pr-h"><h2 id="pr-h">Tus proyectos</h2><Projects list={list} reload={load} /></section>}
    {tab === 'ajustes' && <section class="set-sec" aria-labelledby="aj-h"><h2 id="aj-h">Ajustes</h2><Settings reload={load} /></section>}
    <footer class="home-f">REDPOLL guarda tus proyectos en este dispositivo{sync.config.value.enabled ? ' y en tu servidor' : ''}. Exporta una copia desde el editor para llevarla a otro lugar.</footer>
    <nav class="btabs" aria-label="Secciones">{TABS.map(t => <button type="button" class={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}><Icon n={t.icon} size={20} /><span>{t.label}</span></button>)}</nav>
  </div>;
}
