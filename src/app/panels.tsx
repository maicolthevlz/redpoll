import { useState, useEffect, useMemo, useRef } from 'preact/hooks';
import { memo } from 'preact/compat';
import type { RNode, Variable, Collection } from '../model/types';
import { canHaveChildren, moveNode, uid, makeNode, FONTS, insertFragment, extract } from '../model/core';
import { PRESETS } from '../content/presets';
import { site, page, pageId, selected, hovered, mutate, setNode, toast, leftTab, inspTab, sheet, blocks, loadBlocks, deleteBlock, varPreview } from './store';
import { Icon, IconBtn, Btn, Section, Row, NumIn, TextIn, Select, Toggle, ColorIn, Empty, Slider, ask, confirmAsk } from './ui';
import { insertFrag } from './actions';
import { ELEMENTS, COMPOSITIONS, GRAPHICS } from './library';
import { addAsset } from './inspector';
import { canvasPost } from './Canvas';

const TYPE_ICON: Record<string, string> = { box: 'box', text: 'text', button: 'button', image: 'image', video: 'video', svg: 'svg', input: 'input', scene3d: 'cube', repeat: 'repeat', instance: 'component' };

/* ===================== Capas ===================== */
interface LayerCtx {
  root: () => string; dragging: () => boolean;
  setDrag: (id: string | null) => void; setOver: (o: { id: string; pos: 'before' | 'after' | 'inside' } | null) => void;
  setRen: (id: string | null) => void; toggle: (id: string, closed: boolean) => void; drop: () => void;
}
/** Fila de capas. Es un componente estable y memorizado: con nodos compartidos entre versiones
    (ver `mutate`) solo se vuelve a pintar la fila que cambió. */
const LayerRow = memo(function LayerRow({ n, depth, closed, sel, hov, over, renaming, ctx }: { n: RNode; depth: number; closed: boolean; sel: boolean; hov: boolean; over: string; renaming: boolean; ctx: LayerCtx }) {
  const id = n.id; const kids = n.children.length > 0; const root = id === ctx.root();
  return <li role="treeitem" aria-level={depth + 1} aria-selected={sel} aria-expanded={kids ? !closed : undefined}>
    <div class={`layer ${sel ? 'sel' : ''} ${hov ? 'hov' : ''} ${n.hidden ? 'dim' : ''} ${over ? 'drop-' + over : ''}`} style={{ paddingLeft: 6 + depth * 14 + 'px' }}
      draggable={!root && !renaming} onDragStart={e => { ctx.setDrag(id); e.dataTransfer!.effectAllowed = 'move'; e.dataTransfer!.setData('text/plain', id); }}
      onDragOver={e => { if (!ctx.dragging()) return; e.preventDefault(); const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); const y = (e.clientY - r.top) / r.height; ctx.setOver({ id, pos: canHaveChildren(n) && y > 0.28 && y < 0.72 ? 'inside' : y < 0.5 ? 'before' : 'after' }); }}
      onDrop={e => { e.preventDefault(); ctx.drop(); }} onDragEnd={() => { ctx.setDrag(null); ctx.setOver(null); }}
      onClick={() => (selected.value = id)} onDblClick={() => ctx.setRen(id)}
      onPointerEnter={() => (hovered.value = id)} onPointerLeave={() => (hovered.value = null)}>
      <button type="button" class={`tw ${kids ? '' : 'none'}`} aria-label={closed ? 'Expandir' : 'Contraer'} onClick={e => { e.stopPropagation(); ctx.toggle(id, !closed); }}><Icon n={closed ? 'chevron' : 'chevdown'} size={12} /></button>
      <Icon n={TYPE_ICON[n.type]} size={14} class="lt" />
      {renaming ? <input class="ren" autoFocus value={n.name} aria-label="Nombre de la capa" onBlur={e => { const v = (e.target as HTMLInputElement).value.trim(); if (v && v !== n.name) mutate((_, p) => { p.nodes[id].name = v; }); ctx.setRen(null); }} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') ctx.setRen(null); }} />
        : <span class="ln">{n.name}</span>}
      <span class="badges">{n.motion?.length ? <Icon n="motion" size={12} /> : null}{n.events?.length ? <Icon n="bolt" size={12} /> : null}{n.bind ? <Icon n="link" size={12} /> : null}</span>
      {!root && <button type="button" class="eye" aria-label={n.hidden ? 'Visible al inicio' : 'Oculto al inicio'} title={n.hidden ? 'Oculto al inicio' : 'Ocultar al inicio'} onClick={e => { e.stopPropagation(); mutate((_, p) => { p.nodes[id].hidden = !p.nodes[id].hidden || undefined; }); }}><Icon n={n.hidden ? 'eyeoff' : 'eye'} size={13} /></button>}
    </div>
  </li>;
}, (a, b) => a.n === b.n && a.depth === b.depth && a.closed === b.closed && a.sel === b.sel && a.hov === b.hov && a.over === b.over && a.renaming === b.renaming);

/** Mapa hijo → padre de una página, calculado una vez por versión de la página. */
export function parentMap(nodes: Record<string, RNode>): Record<string, string> {
  const m: Record<string, string> = {};
  for (const k in nodes) for (const c of nodes[k].children) m[c] = k;
  return m;
}

export function Layers() {
  const pg = page.value; if (!pg) return null;
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<{ id: string; pos: 'before' | 'after' | 'inside' } | null>(null);
  const [ren, setRen] = useState<string | null>(null);
  const parents = useMemo(() => parentMap(pg.nodes), [pg.nodes]);
  // Referencias para que el contexto de las filas sea estable entre renders.
  const live = useRef({ drag, over, root: pg.root }); live.current = { drag, over, root: pg.root };
  const drop = () => {
    const { drag, over } = live.current;
    if (!drag || !over || drag === over.id) return;
    let ok = false;
    mutate((_, p) => {
      if (over.pos === 'inside') ok = moveNode(p, drag, over.id, p.nodes[over.id].children.length);
      else { const par = parentMap(p.nodes)[over.id]; if (par) ok = moveNode(p, drag, par, p.nodes[par].children.indexOf(over.id) + (over.pos === 'after' ? 1 : 0)); }
    });
    if (!ok) toast('No se puede mover ahí');
    setDrag(null); setOver(null);
  };
  const ctx: LayerCtx = useMemo(() => ({ root: () => live.current.root, dragging: () => !!live.current.drag, setDrag, setOver, setRen, drop, toggle: (id, c) => setClosed(x => ({ ...x, [id]: c })) }), []);
  // Expande el camino hasta la selección (padres desde el mapa, sin recorrer la página por cada nivel).
  useEffect(() => { const id = selected.value; if (!id) return; const open: Record<string, boolean> = {}; let cur: string | undefined = parents[id]; while (cur) { open[cur] = false; cur = parents[cur]; } setClosed(c => ({ ...c, ...open })); }, [selected.value, parents]);
  // Árbol aplanado: solo las filas visibles, en orden.
  const rows: { n: RNode; depth: number; closed: boolean }[] = [];
  const walk = (id: string, depth: number) => { const n = pg.nodes[id]; if (!n) return; const isClosed = n.children.length > 0 && (closed[id] ?? depth > 2); rows.push({ n, depth, closed: isClosed }); if (!isClosed) for (const c of n.children) walk(c, depth + 1); };
  walk(pg.root, 0);
  const sel = selected.value; const hov = hovered.value;
  return <div class="panel-b"><ul class="tree" role="tree" aria-label="Capas">{rows.map(r => <LayerRow key={r.n.id} n={r.n} depth={r.depth} closed={r.closed} sel={sel === r.n.id} hov={hov === r.n.id} over={over?.id === r.n.id ? over.pos : ''} renaming={ren === r.n.id} ctx={ctx} />)}</ul>
    <p class="note pad">Arrastra para reordenar o meter dentro de otra caja. Doble clic para renombrar.</p></div>;
}

/* ===================== Añadir ===================== */
export function Insert() {
  const [tab, setTab] = useState<'el' | 'comp' | 'fx' | 'mine'>('el');
  useEffect(() => { loadBlocks(); }, []);
  const s = site.value!;
  const groups = (items: typeof ELEMENTS) => Object.entries(items.reduce((a, i) => ((a[i.group] ||= []).push(i), a), {} as Record<string, typeof ELEMENTS>));
  const after = () => { if (innerWidth < 760) sheet.value = null; };
  return <div class="panel-b">
    <div class="tabs" role="tablist">{([['el', 'Elementos'], ['comp', 'Composiciones'], ['fx', 'Efectos'], ['mine', 'Mis bloques']] as const).map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} class={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'el' && groups(ELEMENTS).map(([g, items]) => <div class="lib-g"><h4>{g}</h4><div class="lib">{items.map(it => <button type="button" class="lib-i" onClick={() => { insertFrag(it.make(), it.name); after(); }}><Icon n={it.icon} size={20} /><b>{it.name}</b><span>{it.hint}</span></button>)}</div></div>)}
    {tab === 'comp' && groups(COMPOSITIONS).map(([g, items]) => <div class="lib-g"><h4>{g}</h4><div class="lib wide">{items.map(it => <button type="button" class="lib-i row" onClick={() => { insertFrag(it.make(), it.name); after(); }}><span class="thumb"><Icon n={it.icon} size={22} /></span><span><b>{it.name}</b><span>{it.hint}</span></span></button>)}</div></div>)}
    {tab === 'fx' && <div class="lib-g"><p class="note">Aplica un movimiento al elemento seleccionado. Después ajústalo en Movimiento.</p><div class="lib">{PRESETS.map(p => <button type="button" class="lib-i" disabled={!selected.value} onClick={() => { setNode(n => { (n.motion ||= []).push(p.make()); }); inspTab.value = 'motion'; setTimeout(() => canvasPost({ type: 'preview', ids: [selected.value] }), 120); after(); }}><Icon n="motion" size={18} /><b>{p.name}</b><span>{p.hint}</span></button>)}</div></div>}
    {tab === 'mine' && <div class="lib-g">
      <h4>Componentes de este sitio</h4>
      {s.components.length ? <div class="lib wide">{s.components.map(c => <div class="lib-i row"><span class="thumb"><Icon n="component" size={20} /></span><span><b>{c.name}</b><span>{c.variants.length ? `Variantes: ${c.variants.join(', ')}` : 'Sin variantes'}</span></span>
        <IconBtn icon="plus" label="Insertar instancia" onClick={() => { const n = makeNode('instance', { name: c.name, props: { component: c.id } }); insertFrag({ root: n.id, nodes: { [n.id]: n } }, c.name); after(); }} />
        <IconBtn icon="style" label="Editar original" onClick={() => editComponent(c.id)} /></div>)}</div> : <p class="note">Selecciona algo y usa "Crear componente" en Contenido › Organizar.</p>}
      <h4>Mis bloques (todos los proyectos)</h4>
      {blocks.value.length ? <div class="lib wide">{blocks.value.map(b => <div class="lib-i row"><span class="thumb"><Icon n="save" size={20} /></span><span><b>{b.name}</b><span>{Object.keys(b.frag.nodes).length} elementos</span></span><IconBtn icon="plus" label="Insertar" onClick={() => { insertFrag(b.frag, b.name); after(); }} /><IconBtn icon="trash" label="Borrar bloque" onClick={() => deleteBlock(b.id)} /></div>)}</div> : <p class="note">Guarda cualquier elemento con "Guardar en Mis bloques" para reutilizarlo en otros proyectos.</p>}
    </div>}
  </div>;
}
/** Abre el original de un componente como página temporal de edición. */
function editComponent(cid: string) {
  const s = site.value!; const c = s.components.find(x => x.id === cid)!;
  const existing = s.pages.find(p => p.slug === '__cmp-' + cid);
  if (existing) { pageId.value = existing.id; return; }
  const pid = uid('pg');
  mutate(st => { st.pages.push({ id: pid, name: `Componente: ${c.name}`, slug: '__cmp-' + cid, root: c.root, nodes: c.nodes }); });
  pageId.value = pid; selected.value = c.root; leftTab.value = 'layers';
  toast('Editando el original. Los cambios llegan a todas las instancias al guardar con "Aplicar al componente".');
}
export function applyComponentPage() {
  const s = site.value!; const pg = page.value!; const cid = pg.slug.slice(6);
  mutate(st => { const c = st.components.find(x => x.id === cid); const p = st.pages.find(x => x.id === pg.id)!; if (c) { c.nodes = p.nodes; c.root = p.root; c.variants = Object.keys(p.nodes[p.root].style.states || {}); } st.pages = st.pages.filter(x => x.id !== pg.id); });
  pageId.value = s.pages[0].id; toast('Componente actualizado en todas sus instancias');
}

/* ===================== Páginas ===================== */
export function Pages() {
  const s = site.value!;
  const slugify = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pagina';
  const add = async () => { const name = await ask('Nombre de la página', 'Nueva página'); if (!name) return; const root = makeNode('box', { name: 'Página', props: { tag: 'main' }, style: { base: { display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body' } } }); const id = uid('pg'); mutate(st => { st.pages.push({ id, name, slug: slugify(name), root: root.id, nodes: { [root.id]: root } }); }); pageId.value = id; selected.value = null; };
  const dup = (id: string) => { const p = s.pages.find(x => x.id === id)!; const nid = uid('pg'); mutate(st => { const f = extract(p, p.root); const tmp = { root: '', nodes: {} as any }; const nr = makeNode('box'); tmp.root = nr.id; tmp.nodes[nr.id] = nr; const r = insertFragment(tmp, f, nr.id, 0); const nodes = tmp.nodes; delete nodes[nr.id]; st.pages.push({ ...p, id: nid, name: p.name + ' (copia)', slug: p.slug + '-copia', root: r, nodes }); }); pageId.value = nid; };
  return <div class="panel-b">
    <ul class="pages">{s.pages.map(p => <li class={p.id === pageId.value ? 'on' : ''}>
      <button type="button" class="pg" onClick={() => { pageId.value = p.id; selected.value = null; }}><Icon n={p.slug.startsWith('__cmp') ? 'component' : 'pages'} size={15} /><span>{p.name}</span><small>/{p.slug}</small></button>
      <IconBtn icon="copy" size={14} label="Duplicar página" onClick={() => dup(p.id)} />
      {s.pages.length > 1 && <IconBtn icon="trash" size={14} label="Borrar página" onClick={async () => { if (!(await confirmAsk(`¿Borrar la página "${p.name}"?`))) return; mutate(st => { st.pages = st.pages.filter(x => x.id !== p.id); }); pageId.value = site.value!.pages[0].id; }} />}
    </li>)}</ul>
    <Btn icon="plus" onClick={add}>Nueva página</Btn>
    {page.value?.slug.startsWith('__cmp-') && <Btn kind="primary" icon="check" onClick={applyComponentPage}>Aplicar al componente</Btn>}
    {page.value && !page.value.slug.startsWith('__cmp') && <Section title="Esta página">
      <Row label="Nombre"><TextIn value={page.value.name} onChange={v => mutate(st => { st.pages.find(x => x.id === pageId.value)!.name = v; }, 'pgname')} /></Row>
      <Row label="Dirección"><TextIn value={page.value.slug} onChange={v => mutate(st => { st.pages.find(x => x.id === pageId.value)!.slug = slugify(v); }, 'pgslug')} /></Row>
      <Row label="Título en buscadores"><TextIn value={page.value.title} onChange={v => mutate(st => { st.pages.find(x => x.id === pageId.value)!.title = v; }, 'pgt')} /></Row>
      <Row label="Descripción"><TextIn multiline rows={3} value={page.value.description} onChange={v => mutate(st => { st.pages.find(x => x.id === pageId.value)!.description = v; }, 'pgd')} /></Row>
      <p class="note">Enlaza entre páginas con la interacción "Ir a otra página" o con un enlace a #/{page.value.slug}.</p>
    </Section>}
  </div>;
}

/* ===================== Recursos ===================== */
export function Assets() {
  const s = site.value!; const [hot, setHot] = useState(false);
  const files = async (fl: FileList | null) => { if (!fl) return; for (const f of Array.from(fl)) await addAsset(f); };
  const use = (url: string, name: string) => { if (selected.value && page.value?.nodes[selected.value]?.type === 'image') setNode(n => { n.props.src = url; n.props.alt ||= name; }); else insertFrag({ root: 'x', nodes: { x: { ...makeNode('image', { name, props: { src: url, alt: name } }), id: 'x' } } }, 'Imagen'); };
  const total = s.assets.reduce((a, x) => a + (x.size || 0), 0);
  return <div class="panel-b">
    <label class={`drop ${hot ? 'hot' : ''}`} onDragOver={e => { e.preventDefault(); setHot(true); }} onDragLeave={() => setHot(false)} onDrop={e => { e.preventDefault(); setHot(false); files(e.dataTransfer!.files); }}>
      <Icon n="upload" size={22} /><b>Subir archivos</b><span>Imágenes, video, SVG o modelos GLB. Arrastra aquí o toca para elegir.</span>
      <input type="file" multiple accept="image/*,video/*,.glb,.gltf" onChange={e => files((e.target as HTMLInputElement).files)} />
    </label>
    {s.assets.length > 0 && <p class="note">{s.assets.length} recursos · {(total / 1048576).toFixed(1)} MB dentro del proyecto</p>}
    <div class="assets">{s.assets.map(a => <div class="asset">
      <button type="button" class="asset-t" onClick={() => a.kind === 'image' || a.kind === 'svg' ? use('asset:' + a.id, a.name) : toast('Selecciona un video o una escena 3D y elígelo en Contenido')}>{a.kind === 'image' || a.kind === 'svg' ? <img src={a.url} alt="" /> : <Icon n={a.kind === 'video' ? 'video' : 'cube'} size={26} />}</button>
      <TextIn value={a.name} onChange={v => mutate(st => { st.assets.find(x => x.id === a.id)!.name = v; }, 'as' + a.id)} />
      <IconBtn icon="trash" size={13} label="Borrar recurso" onClick={async () => { if (JSON.stringify(s.pages).includes('asset:' + a.id) && !(await confirmAsk('Este recurso está en uso. ¿Borrarlo de todos modos?'))) return; mutate(st => { st.assets = st.assets.filter(x => x.id !== a.id); }); }} />
    </div>)}</div>
    <Section title="Recursos gráficos">
      <div class="assets">{GRAPHICS.map(g => <div class="asset"><button type="button" class="asset-t" onClick={() => use(g.url, g.name)}><img src={g.url} alt="" /></button><span class="an">{g.name}</span></div>)}</div>
      <p class="note">Toca uno para usarlo en la imagen seleccionada o insertarlo como imagen nueva.</p>
    </Section>
  </div>;
}

/* ===================== Datos ===================== */
export function Data() {
  const s = site.value!; const [col, setCol] = useState<string | null>(s.collections[0]?.id || null);
  const c = s.collections.find(x => x.id === col);
  const updVar = (i: number, p: Partial<Variable>, k = '') => mutate(st => { Object.assign(st.vars[i], p); }, k ? 'var' + i + k : '');
  const updCol = (fn: (c: Collection) => void, k = '') => mutate(st => fn(st.collections.find(x => x.id === col)!), k);
  return <div class="panel-b">
    <Section title="Variables" right={<IconBtn icon="plus" size={15} label="Nueva variable" onClick={() => mutate(st => { st.vars.push({ name: 'variable' + (st.vars.length + 1), type: 'text', initial: '' }); })} />}>
      {!s.vars.length && <Empty icon="data" title="Sin variables">Guardan el estado del sitio: la pestaña abierta, la talla elegida, el carrito o si un menú está abierto.</Empty>}
      {s.vars.map((v, i) => <div class="var">
        <div class="pair"><TextIn value={v.name} live={false} onChange={nv => { const nm = nv.trim().replace(/\s+/g, '_'); if (nm && nm !== v.name) mutate(st => { const json = JSON.stringify(st.pages).split(`"${v.name}"`).join(`"${nm}"`).split(`{{ ${v.name}`).join(`{{ ${nm}`); st.pages = JSON.parse(json); st.vars[i].name = nm; }); }} />
          <Select value={v.type} onChange={t => updVar(i, { type: t as any, initial: t === 'list' ? '[]' : t === 'bool' ? 'false' : t === 'number' ? '0' : '' })} options={[['text', 'Texto'], ['number', 'Número'], ['bool', 'Sí / no'], ['list', 'Lista']]} />
          <IconBtn icon="trash" size={13} label="Borrar variable" onClick={() => mutate(st => { st.vars.splice(i, 1); })} /></div>
        {v.type !== 'list' && <div class="pair"><TextIn value={v.initial} onChange={x => updVar(i, { initial: x }, 'i')} placeholder="Valor inicial" /><TextIn value={varPreview.value[v.name] ?? ''} onChange={x => { const o = { ...varPreview.value }; if (x === '') delete o[v.name]; else o[v.name] = v.type === 'number' ? Number(x) : v.type === 'bool' ? x === 'true' || x === 'sí' : x; varPreview.value = o; }} placeholder="Probar en lienzo" /></div>}
        {v.type === 'list' && <Toggle label="Recordar entre visitas" value={!!v.persist} onChange={x => updVar(i, { persist: x })} />}
      </div>)}
      <p class="note">"Probar en lienzo" cambia el valor solo mientras editas, para ver estados como un menú abierto o una pestaña.</p>
    </Section>
    <Section title="Colecciones" right={<IconBtn icon="plus" size={15} label="Nueva colección" onClick={() => { const id = uid('col'); mutate(st => { st.collections.push({ id, name: 'Colección', fields: ['id', 'name'], items: [{ id: '1', name: 'Primero' }] }); }); setCol(id); }} />}>
      {s.collections.length > 0 && <Select value={col || ''} onChange={setCol} options={s.collections.map(x => [x.id, x.name] as [string, string])} />}
      {c && <>
        <div class="pair"><TextIn value={c.name} onChange={v => updCol(x => { x.name = v; }, 'cn')} /><IconBtn icon="trash" size={14} label="Borrar colección" onClick={async () => { if (await confirmAsk(`¿Borrar "${c.name}"?`)) { mutate(st => { st.collections = st.collections.filter(x => x.id !== c.id); }); setCol(null); } }} /></div>
        <div class="table-w"><table class="tbl"><thead><tr>{c.fields.map((f, fi) => <th><input value={f} aria-label="Campo" onChange={e => { const nf = (e.target as HTMLInputElement).value.trim(); if (!nf) return; updCol(x => { x.fields[fi] = nf; x.items.forEach(it => { it[nf] = it[f]; if (nf !== f) delete it[f]; }); }); }} /></th>)}<th><button type="button" class="tb" aria-label="Añadir campo" onClick={() => updCol(x => { x.fields.push('campo' + x.fields.length); })}>+</button></th></tr></thead>
          <tbody>{c.items.map((it, ri) => <tr>{c.fields.map(f => <td><input value={it[f] ?? ''} aria-label={f} onInput={e => updCol(x => { x.items[ri][f] = (e.target as HTMLInputElement).value; }, `c${ri}${f}`)} /></td>)}<td><button type="button" class="tb" aria-label="Borrar fila" onClick={() => updCol(x => { x.items.splice(ri, 1); })}>×</button></td></tr>)}</tbody></table></div>
        <div class="btns"><Btn icon="plus" onClick={() => updCol(x => { x.items.push(Object.fromEntries(x.fields.map(f => [f, f === 'id' ? String(Date.now()).slice(-6) : '']))); })}>Fila</Btn>
          <Btn icon="upload" onClick={async () => { const t = await ask('Pega filas separadas por comas o tabuladores. La primera fila son los nombres de los campos.', '', { multiline: true, ok: 'Reemplazar datos' }); if (!t) return; const rows = t.trim().split('\n').map(r => r.split(/\t|,/).map(x => x.trim())); const [head, ...body] = rows; updCol(x => { x.fields = head; x.items = body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']))); }); }}>Pegar tabla</Btn></div>
        <p class="note">Úsala con un Repetidor. En los textos escribe {'{{ item.' + (c.fields[1] || 'name') + ' }}'}. Para buscar un campo por id: {'{{ sel | from:' + c.id + ',' + (c.fields[1] || 'name') + ' }}'}.</p>
      </>}
    </Section>
  </div>;
}

/* ===================== Sistema de diseño y ajustes ===================== */
export function System() {
  const s = site.value!; const t = s.tokens;
  return <div class="panel-b">
    <Section title="Colores">
      {t.colors.map((c, i) => <div class="kv tok"><TextIn value={c.name} onChange={v => mutate(st => { st.tokens.colors[i].name = v; }, 'cn' + i)} /><ColorIn value={c.value} onChange={v => mutate(st => { st.tokens.colors[i].value = v; }, 'cv' + i)} />{!['bg', 'ink', 'accent'].includes(c.id) && <IconBtn icon="close" size={12} label="Quitar color" onClick={() => mutate(st => { st.tokens.colors.splice(i, 1); })} />}</div>)}
      <Btn icon="plus" kind="quiet" onClick={() => mutate(st => { st.tokens.colors.push({ id: 'c' + uid('').slice(-5), name: 'Nuevo color', value: '#888888' }); })}>Color</Btn>
      <p class="note">Cambiar un color aquí lo cambia en todo el sitio. En los estilos aparecen como token:nombre.</p>
    </Section>
    <Section title="Tipografía">
      {t.fonts.map((f, i) => <Row label={f.name}><Select value={f.family} onChange={v => mutate(st => { st.tokens.fonts[i].family = v; })} options={FONTS.map(x => [x.family, x.label] as [string, string])} /></Row>)}
      <div class="fontprev" style={{ fontFamily: `"${t.fonts[0]?.family}"` }}>Aa — {t.fonts[0]?.family.replace(' Variable', '')}</div>
    </Section>
    <Section title="Forma">
      <Slider label="Radio" min={0} max={40} step={1} value={t.radius} onChange={v => mutate(st => { st.tokens.radius = v; }, 'rad')} fmt={v => v + ' px'} />
      <Slider label="Unidad de espacio" min={2} max={16} step={1} value={t.spacing} onChange={v => mutate(st => { st.tokens.spacing = v; }, 'sp')} fmt={v => v + ' px'} />
    </Section>
    <Section title="Sitio">
      <Row label="Nombre"><TextIn value={s.name} onChange={v => mutate(st => { st.name = v; }, 'sname')} /></Row>
      <Row label="Idioma"><Select value={s.settings.lang} onChange={v => mutate(st => { st.settings.lang = v; })} options={[['es', 'Español'], ['en', 'Inglés'], ['pt', 'Portugués'], ['fr', 'Francés']]} /></Row>
      <Toggle label="Desplazamiento suave a anclas" value={s.settings.smoothScroll} onChange={v => mutate(st => { st.settings.smoothScroll = v; })} />
      <Row label="Movimiento reducido"><Select value={s.settings.reducedMotion} onChange={v => mutate(st => { st.settings.reducedMotion = v as any; })} options={[['respect', 'Respetar la preferencia del visitante'], ['ignore', 'Animar siempre']]} /></Row>
    </Section>
    <Section title="Cursor propio">
      <Toggle label="Activar" value={s.settings.cursor.enabled} onChange={v => mutate(st => { st.settings.cursor.enabled = v; })} />
      {s.settings.cursor.enabled && <>
        <Row label="Color"><ColorIn value={s.settings.cursor.color} onChange={v => mutate(st => { st.settings.cursor.color = v; }, 'cc')} /></Row>
        <Slider label="Tamaño" min={8} max={60} step={1} value={s.settings.cursor.size} onChange={v => mutate(st => { st.settings.cursor.size = v; }, 'cs')} fmt={v => v + ' px'} />
        <div class="chips"><Toggle label="Aro" value={s.settings.cursor.ring} onChange={v => mutate(st => { st.settings.cursor.ring = v; })} /><Toggle label="Modo diferencia" value={s.settings.cursor.blend === 'difference'} onChange={v => mutate(st => { st.settings.cursor.blend = v ? 'difference' : 'normal'; })} /></div>
        <p class="note">Crece sobre enlaces y botones y muestra el texto que definas en Movimiento › Efectos de cursor. Pruébalo con el botón Probar.</p>
      </>}
    </Section>
  </div>;
}
