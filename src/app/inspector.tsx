import { useState } from 'preact/hooks';
import type { RNode, Motion, MotionFrame, Interaction, Action, Cond, Trigger, Binding, SceneProps, Style } from '../model/types';
import { FONTS, uid, defaultScene, pathTo } from '../model/core';
import { PRESETS } from '../content/presets';
import { ICONS } from '../content/art';
import { site, page, node, selected, bp, slot, setStyle, setNode, slotStyle, overriddenHere, inspTab, mutate, picking, toast, type StyleSlot } from './store';
import { Icon, IconBtn, Btn, Section, Row, NumIn, TextIn, Select, Seg, Toggle, Slider, ColorIn, Empty, ask } from './ui';
import { canvasPost } from './Canvas';
import { makeComponent, detachInstance, saveSelectionAsBlock, wrap, unwrap } from './actions';

/* ===================== Estilo ===================== */
function useS() {
  const n = node.value!; const st = slotStyle(n, bp.value, slot.value);
  const get = (k: string) => st[k];
  const set = (k: string) => (v: any) => setStyle({ [k]: v }, k);
  const ov = (k: string) => slot.value === 'base' && overriddenHere(n, bp.value, k);
  const reset = (k: string) => () => mutate((_, p) => { const x = p.nodes[n.id]; delete (x.style as any)[bp.value]?.[k]; });
  return { n, st, get, set, ov, reset };
}
const R = ({ k, label, children, s }: { k: string; label: string; children: any; s: ReturnType<typeof useS> }) => <Row label={label} over={s.ov(k)} onReset={s.reset(k)}>{children}</Row>;

function SlotBar() {
  const n = node.value!; const states = Object.keys(n.style.states || {});
  const opts: [string, string][] = [['base', 'Normal'], ['hover', 'Al pasar'], ['press', 'Al pulsar'], ['focus', 'Con foco'], ...states.map(s => [`state:${s}`, `Estado: ${s}`] as [string, string])];
  return <div class="slotbar">
    <Select label="Estado que editas" value={slot.value} onChange={v => (slot.value = v as StyleSlot)} options={opts} />
    <IconBtn icon="plus" label="Nuevo estado con nombre" onClick={async () => { const name = await ask('Nombre del estado (por ejemplo: abierto, activo, oscuro)'); if (!name) return; const k = name.trim().toLowerCase().replace(/\s+/g, '-'); setNode(x => { x.style.states ||= {}; x.style.states[k] ||= {}; }); slot.value = `state:${k}`; }} />
    {slot.value !== 'base' && <p class="note">Estos valores se aplican encima del estilo normal{slot.value.startsWith('state:') ? '. Actívalo con una interacción o una condición en Interacción.' : '.'}</p>}
    {bp.value !== 'desktop' && slot.value === 'base' && <p class="note cap">Editando {bp.value === 'tablet' ? 'tableta' : 'móvil'}: los cambios solo afectan a este tamaño. El punto rojo marca lo que cambia aquí.</p>}
  </div>;
}

const SIDES = ['Top', 'Right', 'Bottom', 'Left'];
function Spacing({ s, k }: { s: ReturnType<typeof useS>; k: 'padding' | 'margin' }) {
  const [split, setSplit] = useState(SIDES.some(d => s.get(k + d) !== undefined));
  return <div class="spacing">
    {!split ? <NumIn label={k === 'padding' ? 'Relleno' : 'Margen'} value={s.get(k)} onChange={s.set(k)} placeholder="0" wide /> :
      <div class="grid4">{SIDES.map(d => <NumIn label={({ Top: '↑', Right: '→', Bottom: '↓', Left: '←' } as any)[d]} value={s.get(k + d)} onChange={s.set(k + d)} placeholder={String(s.get(k) ?? 0)} />)}</div>}
    <IconBtn icon={split ? 'box' : 'grip'} label={split ? 'Un valor para todos los lados' : 'Valor por lado'} onClick={() => setSplit(!split)} size={15} />
  </div>;
}

export function StylePanel() {
  const s = useS(); const t = s.n.type;
  const disp = String(s.get('display') ?? (t === 'text' ? 'block' : ''));
  const isFlex = disp.includes('flex'); const isGrid = disp.includes('grid');
  const textual = ['text', 'button', 'input', 'box'].includes(t);
  const [raw, setRaw] = useState(false);
  return <div class="insp-body">
    <SlotBar />
    <Section title="Disposición">
      <R s={s} k="display" label="Modo"><Seg value={isGrid ? 'grid' : isFlex ? 'flex' : disp === 'none' ? 'none' : 'block'} onChange={v => s.set('display')(v === 'block' ? 'block' : v)} options={[['block', 'Bloque'], ['flex', 'Flex'], ['grid', 'Rejilla'], ['none', 'Oculto']]} /></R>
      {isFlex && <>
        <R s={s} k="flexDirection" label="Dirección"><Seg value={s.get('flexDirection') || 'row'} onChange={s.set('flexDirection')} options={[['row', 'Horizontal'], ['column', 'Vertical']]} /></R>
        <R s={s} k="justifyContent" label="Reparto"><Select value={s.get('justifyContent')} onChange={s.set('justifyContent')} options={[['', 'Inicio'], ['center', 'Centro'], ['flex-end', 'Final'], ['space-between', 'Entre'], ['space-around', 'Alrededor']]} /></R>
        <R s={s} k="alignItems" label="Alinear"><Select value={s.get('alignItems')} onChange={s.set('alignItems')} options={[['', 'Estirar'], ['flex-start', 'Inicio'], ['center', 'Centro'], ['flex-end', 'Final'], ['baseline', 'Línea base']]} /></R>
        <R s={s} k="flexWrap" label="Saltar línea"><Toggle label="Permitir" value={s.get('flexWrap') === 'wrap'} onChange={v => s.set('flexWrap')(v ? 'wrap' : '')} /></R>
      </>}
      {isGrid && <>
        <R s={s} k="gridTemplateColumns" label="Columnas"><div class="stack"><div class="chips">{[1, 2, 3, 4, 6].map(c => <button type="button" class="chipb" onClick={() => s.set('gridTemplateColumns')(c === 1 ? '1fr' : `repeat(${c},minmax(0,1fr))`)}>{c}</button>)}</div><TextIn mono value={s.get('gridTemplateColumns')} onChange={s.set('gridTemplateColumns')} placeholder="repeat(3,1fr)" /></div></R>
        <R s={s} k="gridTemplateRows" label="Filas"><TextIn mono value={s.get('gridTemplateRows')} onChange={s.set('gridTemplateRows')} placeholder="auto" /></R>
        <R s={s} k="alignItems" label="Alinear"><Select value={s.get('alignItems')} onChange={s.set('alignItems')} options={[['', 'Estirar'], ['start', 'Arriba'], ['center', 'Centro'], ['end', 'Abajo']]} /></R>
      </>}
      {(isFlex || isGrid) && <R s={s} k="gap" label="Separación"><NumIn value={s.get('gap')} onChange={s.set('gap')} placeholder="0" /></R>}
      <R s={s} k="flex" label="Dentro del padre"><div class="pair"><NumIn label="Crecer" value={s.get('flexGrow')} onChange={s.set('flexGrow')} placeholder="0" /><TextIn value={s.get('gridColumn')} onChange={s.set('gridColumn')} placeholder="Columna: span 2" /></div></R>
      <R s={s} k="alignSelf" label="Alinear solo este"><Select value={s.get('alignSelf')} onChange={s.set('alignSelf')} options={[['', 'Heredar'], ['flex-start', 'Inicio'], ['center', 'Centro'], ['flex-end', 'Final'], ['stretch', 'Estirar']]} /></R>
    </Section>
    <Section title="Tamaño">
      <div class="pair"><NumIn label="An" value={s.get('width')} onChange={s.set('width')} placeholder="auto" /><NumIn label="Al" value={s.get('height')} onChange={s.set('height')} placeholder="auto" /></div>
      <div class="pair"><NumIn label="Mín an" value={s.get('minWidth')} onChange={s.set('minWidth')} /><NumIn label="Máx an" value={s.get('maxWidth')} onChange={s.set('maxWidth')} /></div>
      <div class="pair"><NumIn label="Mín al" value={s.get('minHeight')} onChange={s.set('minHeight')} /><NumIn label="Máx al" value={s.get('maxHeight')} onChange={s.set('maxHeight')} /></div>
      <R s={s} k="aspectRatio" label="Proporción"><Select value={s.get('aspectRatio')} onChange={s.set('aspectRatio')} options={[['', 'Libre'], ['1/1', 'Cuadrado'], ['4/5', '4:5'], ['3/4', '3:4'], ['4/3', '4:3'], ['16/9', '16:9'], ['21/9', '21:9']]} /></R>
      <R s={s} k="overflow" label="Desborde"><Seg value={s.get('overflow') || 'visible'} onChange={v => s.set('overflow')(v === 'visible' ? '' : v)} options={[['visible', 'Visible'], ['hidden', 'Recortar'], ['auto', 'Scroll']]} /></R>
      {(t === 'image' || t === 'video') && <R s={s} k="objectFit" label="Encaje"><Seg value={s.get('objectFit') || 'cover'} onChange={s.set('objectFit')} options={[['cover', 'Cubrir'], ['contain', 'Contener'], ['fill', 'Estirar']]} /></R>}
      <p class="note">Admite px, %, vh, vw, auto o clamp(…). Arrastra la etiqueta para ajustar.</p>
    </Section>
    <Section title="Espaciado"><Spacing s={s} k="padding" /><Spacing s={s} k="margin" /></Section>
    <Section title="Posición" open={false}>
      <R s={s} k="position" label="Tipo"><Select value={s.get('position')} onChange={s.set('position')} options={[['', 'En el flujo'], ['relative', 'Relativa'], ['absolute', 'Absoluta'], ['fixed', 'Fija en pantalla'], ['sticky', 'Pegajosa (sticky)']]} /></R>
      {s.get('position') && <div class="grid4"><NumIn label="↑" value={s.get('top')} onChange={s.set('top')} /><NumIn label="→" value={s.get('right')} onChange={s.set('right')} /><NumIn label="↓" value={s.get('bottom')} onChange={s.set('bottom')} /><NumIn label="←" value={s.get('left')} onChange={s.set('left')} /></div>}
      <div class="pair"><NumIn label="Capa" value={s.get('zIndex')} onChange={s.set('zIndex')} placeholder="auto" /><NumIn label="Girar°" value={s.get('rotate')} onChange={s.set('rotate')} /></div>
      <div class="pair"><NumIn label="X" value={s.get('x')} onChange={s.set('x')} /><NumIn label="Y" value={s.get('y')} onChange={s.set('y')} /></div>
      <div class="pair"><NumIn label="Escala" value={s.get('scale')} onChange={s.set('scale')} step={0.01} /><TextIn value={s.get('transformOrigin')} onChange={s.set('transformOrigin')} placeholder="Origen: center" /></div>
      <p class="note">Sticky se queda pegado al hacer scroll dentro de su contenedor: ideal para historias y tarjetas apiladas.</p>
    </Section>
    {textual && <Section title="Tipografía">
      <R s={s} k="fontFamily" label="Fuente"><Select value={s.get('fontFamily')} onChange={s.set('fontFamily')} options={[['', 'Heredar'], ...(site.value!.tokens.fonts.map(f => ['token:' + f.id, `${f.name} (${f.family.replace(' Variable', '')})`] as [string, string])), ...FONTS.map(f => [f.family, f.label] as [string, string])]} /></R>
      <div class="pair"><NumIn label="Tamaño" value={s.get('fontSize')} onChange={s.set('fontSize')} placeholder="16" /><Select label="Peso" value={s.get('fontWeight')} onChange={v => s.set('fontWeight')(v ? Number(v) : '')} options={[['', 'Peso'], ['300', 'Ligera'], ['400', 'Normal'], ['500', 'Media'], ['600', 'Semi'], ['700', 'Negrita'], ['800', 'Extra']]} /></div>
      <div class="pair"><NumIn label="Línea" value={s.get('lineHeight')} onChange={s.set('lineHeight')} step={0.02} placeholder="1.5" /><TextIn value={s.get('letterSpacing')} onChange={s.set('letterSpacing')} placeholder="Espaciado: -.02em" /></div>
      <R s={s} k="textAlign" label="Alinear"><Seg value={s.get('textAlign') || 'left'} onChange={s.set('textAlign')} options={[['left', 'Izq.'], ['center', 'Centro'], ['right', 'Der.']]} /></R>
      <R s={s} k="color" label="Color"><ColorIn value={s.get('color')} onChange={s.set('color')} /></R>
      <R s={s} k="fontStyle" label="Estilo"><div class="chips"><button type="button" class={`chipb ${s.get('fontStyle') === 'italic' ? 'on' : ''}`} onClick={() => s.set('fontStyle')(s.get('fontStyle') === 'italic' ? '' : 'italic')}><i>Cursiva</i></button><button type="button" class={`chipb ${s.get('textDecoration') === 'underline' ? 'on' : ''}`} onClick={() => s.set('textDecoration')(s.get('textDecoration') === 'underline' ? '' : 'underline')}><u>Subrayado</u></button><button type="button" class={`chipb ${s.get('textTransform') === 'uppercase' ? 'on' : ''}`} onClick={() => s.set('textTransform')(s.get('textTransform') === 'uppercase' ? '' : 'uppercase')}>MAYÚS</button></div></R>
      <R s={s} k="maxWidth" label="Medida"><Select value={s.get('maxWidth')} onChange={s.set('maxWidth')} options={[['', 'Sin límite'], ['28ch', 'Corta (28)'], ['45ch', 'Cómoda (45)'], ['65ch', 'Larga (65)']]} /></R>
    </Section>}
    <Section title="Relleno y borde">
      <R s={s} k="background" label="Fondo"><ColorIn allowGradient value={s.get('background')} onChange={s.set('background')} /></R>
      <R s={s} k="backgroundImage" label="Imagen de fondo"><AssetPick value={String(s.get('backgroundImage') || '').replace(/^url\("?|"?\)$/g, '')} onChange={v => s.set('backgroundImage')(v ? `url("${v}")` : '')} /></R>
      {s.get('backgroundImage') && <R s={s} k="backgroundSize" label="Ajuste"><Seg value={s.get('backgroundSize') || 'cover'} onChange={s.set('backgroundSize')} options={[['cover', 'Cubrir'], ['contain', 'Contener']]} /></R>}
      <div class="pair"><NumIn label="Radio" value={s.get('borderRadius')} onChange={s.set('borderRadius')} placeholder="0" /><button type="button" class="chipb" onClick={() => s.set('borderRadius')('token:radius')}>Radio del sistema</button></div>
      <div class="pair"><NumIn label="Borde" value={parseFloat(String(s.get('borderWidth') ?? '')) || ''} onChange={v => setStyle({ borderWidth: v, borderStyle: v ? 'solid' : '' }, 'bw')} placeholder="0" /><ColorIn value={s.get('borderColor')} onChange={s.set('borderColor')} /></div>
    </Section>
    <Section title="Efectos" open={false}>
      <Slider label="Opacidad" value={Number(s.get('opacity') ?? 1)} onChange={v => s.set('opacity')(v === 1 ? '' : v)} />
      <R s={s} k="boxShadow" label="Sombra"><Select value={s.get('boxShadow')} onChange={s.set('boxShadow')} options={[['', 'Ninguna'], ['0 2px 8px rgba(0,0,0,.08)', 'Suave'], ['0 20px 50px -20px rgba(0,0,0,.35)', 'Elevada'], ['0 40px 90px -30px rgba(0,0,0,.5)', 'Flotante'], ['0 0 0 1px rgba(0,0,0,.08), 0 30px 60px -30px rgba(0,0,0,.4)', 'Tarjeta'], ['0 0 40px 0 color-mix(in srgb, var(--rp-c-accent) 50%, transparent)', 'Brillo de acento']]} /></R>
      <R s={s} k="filter" label="Filtro"><Select value={s.get('filter')} onChange={s.set('filter')} options={[['', 'Ninguno'], ['blur(8px)', 'Desenfoque'], ['grayscale(1)', 'Blanco y negro'], ['saturate(1.6)', 'Más saturado'], ['contrast(1.3)', 'Más contraste'], ['brightness(1.15)', 'Más claro'], ['sepia(.6)', 'Sepia']]} /></R>
      <R s={s} k="backdropFilter" label="Cristal"><Select value={s.get('backdropFilter')} onChange={s.set('backdropFilter')} options={[['', 'No'], ['blur(8px)', 'Ligero'], ['blur(16px)', 'Medio'], ['blur(28px) saturate(1.4)', 'Intenso']]} /></R>
      <R s={s} k="mixBlendMode" label="Fusión"><Select value={s.get('mixBlendMode')} onChange={s.set('mixBlendMode')} options={[['', 'Normal'], ['multiply', 'Multiplicar'], ['screen', 'Trama'], ['difference', 'Diferencia'], ['overlay', 'Superponer']]} /></R>
      <R s={s} k="clipPath" label="Máscara"><Select value={s.get('clipPath')} onChange={s.set('clipPath')} options={[['', 'Ninguna'], ['circle(50% at 50% 50%)', 'Círculo'], ['inset(0 round 999px)', 'Píldora'], ['polygon(0 0,100% 0,100% 85%,0 100%)', 'Corte diagonal'], ['polygon(0 0,calc(100% - 28px) 0,100% 28px,100% 100%,0 100%)', 'Esquina cortada'], ['polygon(50% 0,100% 50%,50% 100%,0 50%)', 'Rombo']]} /></R>
      <R s={s} k="transition" label="Transición"><Select value={s.get('transition')} onChange={s.set('transition')} options={[['', 'Sin transición'], ['all .2s ease', 'Rápida'], ['all .45s cubic-bezier(.23,1,.32,1)', 'Suave'], ['all .8s cubic-bezier(.16,1,.3,1)', 'Lenta'], ['all .6s cubic-bezier(.34,1.56,.64,1)', 'Rebote']]} /></R>
      <R s={s} k="cursor" label="Cursor"><Select value={s.get('cursor')} onChange={s.set('cursor')} options={[['', 'Automático'], ['pointer', 'Mano'], ['grab', 'Agarrar'], ['crosshair', 'Cruz'], ['none', 'Oculto']]} /></R>
    </Section>
    <Section title="CSS avanzado" open={false} right={<IconBtn icon={raw ? 'close' : 'plus'} label="Añadir propiedad" size={14} onClick={() => setRaw(!raw)} />}>
      {Object.entries(s.st).map(([k, v]) => <div class="kv"><code>{k}</code><TextIn mono value={String(v)} onChange={x => s.set(k)(x === '' ? '' : isNaN(Number(x)) ? x : Number(x))} /><IconBtn icon="close" size={13} label={`Quitar ${k}`} onClick={() => s.set(k)('')} /></div>)}
      {raw && <RawAdd onAdd={(k, v) => { s.set(k)(v); setRaw(false); }} />}
      <p class="note">Cualquier propiedad CSS en camelCase (por ejemplo, textShadow o columnCount). Usa token:accent para colores del sistema.</p>
    </Section>
  </div>;
}
function RawAdd({ onAdd }: { onAdd: (k: string, v: string) => void }) {
  const [k, setK] = useState(''); const [v, setV] = useState('');
  return <div class="kv"><TextIn mono value={k} onChange={setK} placeholder="propiedad" /><TextIn mono value={v} onChange={setV} placeholder="valor" /><IconBtn icon="check" size={14} label="Añadir" onClick={() => k && onAdd(k.trim(), v.trim())} /></div>;
}

/* Selector de recursos (imágenes, videos, modelos) con subida directa. */
export function AssetPick({ value, onChange, kind = 'image' }: { value: string; onChange: (v: string) => void; kind?: 'image' | 'video' | 'model' }) {
  const assets = (site.value?.assets || []).filter(a => (kind === 'image' ? a.kind === 'image' || a.kind === 'svg' : a.kind === kind));
  const upload = async (f: File) => { const a = await addAsset(f); if (a) onChange('asset:' + a.id); };
  const cur = value?.startsWith('asset:') ? value : '';
  return <div class="stack">
    <Select label="Recurso" value={cur} onChange={v => onChange(v)} options={[['', assets.length ? 'Elegir de Recursos…' : 'Sin recursos todavía'], ...assets.map(a => ['asset:' + a.id, a.name] as [string, string])]} />
    <div class="pair"><TextIn value={cur ? '' : value} onChange={onChange} placeholder="o pega una URL" /><label class="btn ghost up"><Icon n="upload" size={15} /><span>Subir</span><input type="file" accept={kind === 'image' ? 'image/*' : kind === 'video' ? 'video/*' : '.glb,.gltf,model/gltf-binary'} onChange={e => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) upload(f); }} /></label></div>
  </div>;
}
export async function addAsset(f: File) {
  const MAX = 12 * 1024 * 1024;
  if (f.size > MAX) { toast('El archivo supera 12 MB. Comprímelo para que el sitio cargue rápido en móviles.'); return null; }
  const url: string = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });
  const kind = /\.(glb|gltf)$/i.test(f.name) ? 'model' : f.type.startsWith('video') ? 'video' : f.type === 'image/svg+xml' ? 'svg' : 'image';
  const a = { id: uid('as'), name: f.name.replace(/\.[^.]+$/, ''), kind: kind as any, url, size: f.size };
  mutate(s => { s.assets.push(a); });
  if (f.size > 3 * 1024 * 1024) toast('Recurso añadido. Pesa más de 3 MB: considera una versión más ligera.'); else toast('Recurso añadido');
  return a;
}

/* ===================== Motion Studio ===================== */
const FRAME_KEYS: [keyof MotionFrame, string, number, number, number][] = [['opacity', 'Opacidad', 0, 1, 0.05], ['x', 'X (px o %)', -400, 400, 1], ['y', 'Y (px o %)', -400, 400, 1], ['scale', 'Escala', 0, 3, 0.01], ['rotate', 'Giro°', -360, 360, 1], ['rotateX', 'Giro X 3D°', -180, 180, 1], ['rotateY', 'Giro Y 3D°', -180, 180, 1], ['skewX', 'Inclinar°', -45, 45, 1], ['blur', 'Desenfoque', 0, 40, 1], ['clip', 'Máscara %', 0, 100, 1]];
const TRIGGERS: [Motion['trigger'], string][] = [['inView', 'Al aparecer en pantalla'], ['load', 'Al cargar la página'], ['scroll', 'Ligado al scroll'], ['hover', 'Al pasar el cursor'], ['press', 'Al pulsar'], ['loop', 'En bucle'], ['manual', 'Solo con una interacción']];
const EASES: [string, string, number[]][] = [['out', 'Suave', [0.23, 1, 0.32, 1]], ['expo', 'Exponencial', [0.16, 1, 0.3, 1]], ['inOut', 'Entrada y salida', [0.77, 0, 0.18, 1]], ['in', 'Acelera', [0.55, 0, 1, 0.45]], ['back', 'Rebote', [0.34, 1.56, 0.64, 1]], ['spring', 'Muelle', [0.5, 1.6, 0.4, 0.8]], ['linear', 'Lineal', [0, 0, 1, 1]]];
function Curve({ e }: { e: string }) {
  const c = EASES.find(x => x[0] === e)?.[2] || [0.23, 1, 0.32, 1];
  return <svg class="curve" viewBox="-4 -24 108 128" aria-hidden="true"><path d="M0 100H100M0 0V100" stroke="currentColor" opacity=".15" fill="none" /><path d={`M0 100C${c[0] * 100} ${100 - c[1] * 100} ${c[2] * 100} ${100 - c[3] * 100} 100 0`} fill="none" stroke="#C8102E" stroke-width="3" /></svg>;
}
function FrameEditor({ f, onChange, title }: { f: MotionFrame; onChange: (f: MotionFrame) => void; title: string }) {
  const used = FRAME_KEYS.filter(k => k[0] in f);
  return <div class="frame"><b>{title}</b>
    {used.map(([k, l, mn, mx, st]) => <div class="frow"><span>{l}</span><NumIn value={f[k]} onChange={v => onChange({ ...f, [k]: v })} step={st} min={k === 'x' || k === 'y' ? undefined : mn} max={k === 'x' || k === 'y' ? undefined : mx} /><IconBtn icon="close" size={12} label={`Quitar ${l}`} onClick={() => { const c = { ...f }; delete c[k]; onChange(c); }} /></div>)}
  </div>;
}
function MotionCard({ m, i }: { m: Motion; i: number }) {
  const upd = (patch: Partial<Motion>, key = 'm') => setNode(n => { n.motion![i] = { ...n.motion![i], ...patch }; }, key + i);
  const keys = new Set([...Object.keys(m.from), ...Object.keys(m.to)]);
  const free = FRAME_KEYS.filter(k => !keys.has(k[0]));
  return <div class="card">
    <header class="card-h"><TextIn value={m.name || 'Movimiento'} onChange={v => upd({ name: v }, 'name')} /><IconBtn icon="play" label="Reproducir" onClick={() => canvasPost({ type: 'preview', ids: [selected.value] })} /><IconBtn icon="trash" label="Quitar movimiento" onClick={() => setNode(n => { n.motion!.splice(i, 1); })} /></header>
    <Row label="Cuándo"><Select value={m.trigger} onChange={v => upd({ trigger: v as any, ...(v === 'scroll' && !m.scroll ? { scroll: { start: 0, end: 100, source: 'self' } } : {}) })} options={TRIGGERS} /></Row>
    <div class="frames"><FrameEditor title="Desde" f={m.from} onChange={f => upd({ from: f }, 'from')} /><FrameEditor title="Hasta" f={m.to} onChange={f => upd({ to: f }, 'to')} /></div>
    {free.length > 0 && <Select label="Animar otra propiedad" value="" onChange={k => { const d = FRAME_KEYS.find(x => x[0] === k)!; const from: any = { opacity: 0, scale: 0.8, clip: 100, blur: 12 }[k] ?? (k === 'x' || k === 'y' ? 40 : 15); const to: any = { opacity: 1, scale: 1, clip: 0, blur: 0 }[k] ?? 0; upd({ from: { ...m.from, [k]: from }, to: { ...m.to, [k]: to } }); void d; }} options={[['', '+ Animar otra propiedad'], ...free.map(k => [k[0], k[1]] as [string, string])]} />}
    {m.trigger === 'scroll' ? <>
      <Slider label="Empieza al" min={0} max={100} step={1} value={m.scroll?.start ?? 0} onChange={v => upd({ scroll: { ...(m.scroll || { end: 100 }), start: v } as any }, 'ss')} fmt={v => v + '%'} />
      <Slider label="Termina al" min={0} max={100} step={1} value={m.scroll?.end ?? 100} onChange={v => upd({ scroll: { ...(m.scroll || { start: 0 }), end: v } as any }, 'se')} fmt={v => v + '%'} />
      <Row label="Medido sobre"><Select value={m.scroll?.source || 'self'} onChange={v => upd({ scroll: { ...(m.scroll || { start: 0, end: 100 }), source: v } })} options={[['self', 'Este elemento'], ['parent', 'Su contenedor'], ...nodeOptions()]} /></Row>
      <p class="note">0% es cuando el elemento asoma por abajo y 100% cuando sale por arriba.</p>
    </> : <>
      <Slider label="Duración" min={100} max={m.trigger === 'loop' ? 30000 : 3000} step={50} value={m.duration} onChange={v => upd({ duration: v }, 'dur')} fmt={v => (v / 1000).toFixed(2) + ' s'} />
      <Slider label="Retraso" min={0} max={3000} step={50} value={m.delay} onChange={v => upd({ delay: v }, 'del')} fmt={v => (v / 1000).toFixed(2) + ' s'} />
    </>}
    <Row label="Curva"><div class="pair"><Select value={EASES.some(e => e[0] === m.ease) ? m.ease : 'out'} onChange={v => upd({ ease: v })} options={EASES.map(e => [e[0], e[1]] as [string, string])} /><Curve e={m.ease} /></div></Row>
    <Row label="Fragmentar"><Select value={m.split || 'none'} onChange={v => upd({ split: v as any, stagger: v !== 'none' && !m.stagger ? 60 : m.stagger })} options={[['none', 'Todo junto'], ['words', 'Por palabras'], ['chars', 'Por letras'], ['children', 'Cada hijo']]} /></Row>
    {m.split && m.split !== 'none' && m.trigger !== 'scroll' && <Slider label="Escalonado" min={0} max={300} step={5} value={m.stagger || 0} onChange={v => upd({ stagger: v }, 'stg')} fmt={v => v + ' ms'} />}
    {m.trigger === 'loop' && <Toggle label="Ida y vuelta" value={m.yoyo !== false} onChange={v => upd({ yoyo: v })} />}
    {m.trigger === 'inView' && <Toggle label="Solo la primera vez" value={m.once !== false} onChange={v => upd({ once: v })} />}
  </div>;
}
export function MotionPanel() {
  const n = node.value!; const [adding, setAdding] = useState(!(n.motion?.length));
  return <div class="insp-body">
    <Section title="Movimiento" right={<IconBtn icon="plus" label="Añadir movimiento" size={15} onClick={() => setAdding(!adding)} />}>
      {adding && <div class="presets">{PRESETS.map(p => <button type="button" class="preset" title={p.hint} onClick={() => { setNode(x => { (x.motion ||= []).push(p.make()); }); setAdding(false); setTimeout(() => canvasPost({ type: 'preview', ids: [n.id] }), 120); }}><MotionGlyph id={p.id} /><b>{p.name}</b><span>{p.hint}</span></button>)}</div>}
      {!n.motion?.length && !adding && <Empty icon="motion" title="Sin movimiento">Añade una entrada, un efecto de scroll o un bucle.</Empty>}
      {n.motion?.map((m, i) => <MotionCard key={m.id} m={m} i={i} />)}
    </Section>
    <Section title="Efectos de cursor">
      <Slider label="Magnético" value={n.fx?.magnetic || 0} onChange={v => setNode(x => { x.fx = { ...x.fx, magnetic: v || undefined }; }, 'mag')} />
      <Slider label="Inclinar 3D" min={0} max={30} step={1} value={n.fx?.tilt || 0} onChange={v => setNode(x => { x.fx = { ...x.fx, tilt: v || undefined }; }, 'tilt')} fmt={v => v + '°'} />
      <Row label="Texto del cursor"><TextIn value={n.fx?.cursorLabel || ''} onChange={v => setNode(x => { x.fx = { ...x.fx, cursorLabel: v || undefined }; }, 'cl')} placeholder="Ver, Arrastrar…" /></Row>
      <p class="note">El cursor propio se activa en Sistema. Estos efectos solo funcionan con ratón; en pantallas táctiles se omiten.</p>
    </Section>
  </div>;
}
function MotionGlyph({ id }: { id: string }) {
  return <span class={`glyph g-${id}`} aria-hidden="true"><i /></span>;
}

/* ===================== Interaction Engine ===================== */
export function nodeOptions(): [string, string][] {
  const pg = page.value!; const out: [string, string][] = [];
  const walk = (id: string, d: number) => { const n = pg.nodes[id]; if (!n) return; out.push([id, `${'  '.repeat(d)}${n.name}`]); n.children.forEach(c => walk(c, d + 1)); };
  walk(pg.root, 0); return out;
}
const TRIG: [Trigger, string][] = [['click', 'Al tocar o hacer clic'], ['hoverIn', 'Al pasar el cursor'], ['hoverOut', 'Al salir el cursor'], ['inView', 'Al llegar al centro de la pantalla'], ['outView', 'Al salir de la pantalla'], ['submit', 'Al enviar el formulario'], ['change', 'Al cambiar el campo'], ['load', 'Al cargar la página'], ['keyEsc', 'Al pulsar Esc']];
const ACTS: [Action['do'], string][] = [['setVar', 'Cambiar una variable'], ['state', 'Activar un estado'], ['visibility', 'Mostrar u ocultar'], ['scrollTo', 'Ir a un elemento'], ['scrollBy', 'Desplazar un carrusel'], ['playMotion', 'Reproducir su movimiento'], ['pose', 'Mover escena 3D a una pose'], ['listAdd', 'Añadir a una lista (carrito)'], ['listQty', 'Cambiar cantidad en lista'], ['listRemove', 'Quitar de una lista'], ['listClear', 'Vaciar una lista'], ['navigate', 'Ir a otra página'], ['openUrl', 'Abrir un enlace'], ['toast', 'Mostrar un aviso'], ['saveForm', 'Guardar el formulario'], ['resetForm', 'Limpiar el formulario'], ['copy', 'Copiar texto']];
function defaultAction(k: Action['do']): Action {
  const v = site.value!.vars[0]?.name || '';
  switch (k) {
    case 'setVar': return { do: 'setVar', var: v, op: 'set', value: '' };
    case 'state': return { do: 'state', target: '$self', state: 'activo', mode: 'toggle' };
    case 'visibility': return { do: 'visibility', target: '', mode: 'toggle' };
    case 'scrollTo': return { do: 'scrollTo', target: '' };
    case 'scrollBy': return { do: 'scrollBy', target: '', amount: 0.8 };
    case 'playMotion': return { do: 'playMotion', target: '$self' };
    case 'pose': return { do: 'pose', target: '', pose: '' };
    case 'listAdd': return { do: 'listAdd', var: site.value!.vars.find(x => x.type === 'list')?.name || '', item: { key: '{{ item.id }}', name: '{{ item.name }}', price: '{{ item.price }}' } };
    case 'listQty': return { do: 'listQty', var: '', key: '{{ item.key }}', by: 1 };
    case 'listRemove': return { do: 'listRemove', var: '', key: '{{ item.key }}' };
    case 'listClear': return { do: 'listClear', var: '' };
    case 'navigate': return { do: 'navigate', page: site.value!.pages[0].id };
    case 'openUrl': return { do: 'openUrl', url: 'https://', newTab: true };
    case 'toast': return { do: 'toast', text: 'Listo' };
    case 'saveForm': return { do: 'saveForm', var: '' };
    case 'resetForm': return { do: 'resetForm' };
    case 'copy': return { do: 'copy', text: '' };
  }
}
function TargetPick({ value, onChange, allowSelf = true }: { value: string; onChange: (v: string) => void; allowSelf?: boolean }) {
  return <div class="pair"><Select label="Elemento" value={value} onChange={onChange} options={[['', 'Elegir elemento…'], ...(allowSelf ? [['$self', 'Este mismo'], ['$parent', 'Su contenedor']] as [string, string][] : []), ...nodeOptions()]} />
    <IconBtn icon="target" label="Elegir en el lienzo" onClick={() => (picking.value = { label: 'el elemento destino', done: id => onChange(id) })} /></div>;
}
function VarPick({ value, onChange, type }: { value: string; onChange: (v: string) => void; type?: string }) {
  const vars = site.value!.vars.filter(v => !type || v.type === type);
  return <div class="pair"><Select label="Variable" value={value} onChange={onChange} options={[['', vars.length ? 'Elegir variable…' : 'Crea una en Datos'], ...vars.map(v => [v.name, v.name] as [string, string])]} />
    <IconBtn icon="plus" label="Nueva variable" onClick={async () => { const name = await ask('Nombre de la variable (sin espacios)'); if (!name) return; const nm = name.trim().replace(/\s+/g, '_'); mutate(s => { if (!s.vars.some(v => v.name === nm)) s.vars.push({ name: nm, type: (type as any) || 'text', initial: type === 'list' ? '[]' : '' }); }); onChange(nm); }} /></div>;
}
function ActionEditor({ a, onChange, onRemove }: { a: Action; onChange: (a: Action) => void; onRemove: () => void }) {
  const u = (p: any) => onChange({ ...a, ...p } as Action); const x = a as any;
  const scene = x.target && page.value!.nodes[x.target]?.props.scene;
  return <div class="act">
    <div class="act-h"><Select label="Acción" value={a.do} onChange={v => onChange(defaultAction(v as any))} options={ACTS} /><IconBtn icon="trash" size={14} label="Quitar acción" onClick={onRemove} /></div>
    {['state', 'visibility', 'scrollTo', 'scrollBy', 'playMotion', 'pose'].includes(a.do) && <TargetPick value={x.target} onChange={v => u({ target: v })} allowSelf={a.do !== 'scrollTo'} />}
    {a.do === 'scrollTo' && <Toggle label="O ir arriba del todo" value={x.target === '$top'} onChange={v => u({ target: v ? '$top' : '' })} />}
    {a.do === 'state' && <div class="pair"><TextIn value={x.state} onChange={v => u({ state: v })} placeholder="nombre del estado" /><Select value={x.mode} onChange={v => u({ mode: v })} options={[['toggle', 'Alternar'], ['on', 'Activar'], ['off', 'Desactivar']]} /></div>}
    {a.do === 'visibility' && <Seg value={x.mode} onChange={v => u({ mode: v })} options={[['show', 'Mostrar'], ['hide', 'Ocultar'], ['toggle', 'Alternar']]} />}
    {a.do === 'scrollBy' && <Slider label="Cuánto" min={-1} max={1} step={0.1} value={x.amount} onChange={v => u({ amount: v })} fmt={v => `${Math.round(v * 100)}% del ancho`} />}
    {a.do === 'pose' && <Select label="Pose" value={x.pose} onChange={v => u({ pose: v })} options={[['', scene ? 'Elegir pose…' : 'Elige una escena 3D'], ...((scene?.poses || []).map((p: any) => [p.id, p.name] as [string, string]))]} />}
    {a.do === 'setVar' && <><VarPick value={x.var} onChange={v => u({ var: v })} /><div class="pair"><Select value={x.op} onChange={v => u({ op: v })} options={[['set', 'Poner'], ['toggle', 'Alternar sí/no'], ['inc', 'Sumar'], ['dec', 'Restar']]} />{x.op !== 'toggle' && <TextIn value={x.value} onChange={v => u({ value: v })} placeholder={x.op === 'set' ? 'valor o {{ item.id }}' : '1'} />}</div></>}
    {['listAdd', 'listQty', 'listRemove', 'listClear', 'saveForm'].includes(a.do) && <VarPick value={x.var} onChange={v => u({ var: v })} type="list" />}
    {a.do === 'listAdd' && <div class="kvs">{Object.entries(x.item as Record<string, string>).map(([k, v]) => <div class="kv"><code>{k}</code><TextIn mono value={v} onChange={nv => u({ item: { ...x.item, [k]: nv } })} /><IconBtn icon="close" size={12} label={`Quitar ${k}`} onClick={() => { const it = { ...x.item }; delete it[k]; u({ item: it }); }} /></div>)}<Btn kind="quiet" icon="plus" onClick={async () => { const k = await ask('Nombre del campo'); if (k) u({ item: { ...x.item, [k]: '' } }); }}>Campo</Btn><p class="note">"key" identifica la línea: si ya existe, suma una unidad.</p></div>}
    {(a.do === 'listQty' || a.do === 'listRemove') && <TextIn mono value={x.key} onChange={v => u({ key: v })} placeholder="{{ item.key }}" />}
    {a.do === 'listQty' && <Seg value={String(x.by)} onChange={v => u({ by: Number(v) })} options={[['-1', 'Restar 1'], ['1', 'Sumar 1']]} />}
    {a.do === 'navigate' && <Select label="Página" value={x.page} onChange={v => u({ page: v })} options={site.value!.pages.map(p => [p.id, p.name] as [string, string])} />}
    {a.do === 'openUrl' && <><TextIn value={x.url} onChange={v => u({ url: v })} placeholder="https://" /><Toggle label="En otra pestaña" value={!!x.newTab} onChange={v => u({ newTab: v })} /></>}
    {(a.do === 'toast' || a.do === 'copy') && <TextIn value={x.text} onChange={v => u({ text: v })} placeholder="Texto, admite {{ variables }}" />}
    <Slider label="Esperar antes" min={0} max={3000} step={50} value={x.delay || 0} onChange={v => u({ delay: v || undefined })} fmt={v => (v / 1000).toFixed(2) + ' s'} />
  </div>;
}
function CondEditor({ c, onChange, onRemove }: { c: Cond; onChange: (c: Cond) => void; onRemove: () => void }) {
  return <div class="cond"><VarPick value={c.var} onChange={v => onChange({ ...c, var: v })} /><div class="pair"><Select value={c.op} onChange={v => onChange({ ...c, op: v as any })} options={[['==', 'es igual a'], ['!=', 'no es'], ['>', 'mayor que'], ['<', 'menor que'], ['truthy', 'tiene valor'], ['falsy', 'está vacía'], ['contains', 'contiene']]} />{!['truthy', 'falsy'].includes(c.op) && <TextIn value={c.value || ''} onChange={v => onChange({ ...c, value: v })} placeholder="valor" />}<IconBtn icon="close" size={12} label="Quitar condición" onClick={onRemove} /></div></div>;
}
function InteractionCard({ ev, i }: { ev: Interaction; i: number }) {
  const upd = (fn: (e: Interaction) => void, key = '') => setNode(n => fn(n.events![i]), key ? key + i : '');
  return <div class="card">
    <header class="card-h"><Icon n="bolt" size={16} /><Select label="Disparador" value={ev.on} onChange={v => upd(e => { e.on = v as Trigger; })} options={TRIG} /><IconBtn icon="trash" label="Quitar interacción" onClick={() => setNode(n => { n.events!.splice(i, 1); })} /></header>
    {ev.if?.map((c, j) => <CondEditor c={c} onChange={nc => upd(e => { e.if![j] = nc; }, 'c' + j)} onRemove={() => upd(e => { e.if!.splice(j, 1); if (!e.if!.length) delete e.if; })} />)}
    <Btn kind="quiet" icon="plus" onClick={() => upd(e => { (e.if ||= []).push({ var: site.value!.vars[0]?.name || '', op: '==', value: '' }); })}>Solo si…</Btn>
    <div class="acts">{ev.actions.map((a, j) => <ActionEditor a={a} onChange={na => upd(e => { e.actions[j] = na; }, 'a' + j)} onRemove={() => upd(e => { e.actions.splice(j, 1); })} />)}</div>
    <Select label="Añadir acción" value="" onChange={v => v && upd(e => { e.actions.push(defaultAction(v as any)); })} options={[['', '+ Añadir acción'], ...ACTS]} />
  </div>;
}
function BindingField({ label, value, onChange, hint }: { label: string; value: Binding | undefined; onChange: (b: Binding | undefined) => void; hint?: string }) {
  const isMap = typeof value === 'object' && value !== null;
  return <div class="bind"><div class="bind-h"><span>{label}</span><Seg value={value === undefined ? 'none' : isMap ? 'map' : 'expr'} onChange={v => onChange(v === 'none' ? undefined : v === 'map' ? { map: site.value!.vars[0]?.name || '', cases: {} } : '')} options={[['none', 'No'], ['expr', 'Expresión'], ['map', 'Tabla']]} /></div>
    {typeof value === 'string' && <><TextIn mono value={value} onChange={onChange} placeholder={hint || '{{ variable }}'} /><VarChips onPick={t => onChange((value || '') + t)} /></>}
    {isMap && <MapEditor b={value as any} onChange={onChange} />}
  </div>;
}
function VarChips({ onPick }: { onPick: (t: string) => void }) {
  const vars = site.value!.vars; const inRepeat = isInsideRepeat();
  return <div class="chips">{inRepeat && <button type="button" class="chipb" onClick={() => onPick('{{ item.name }}')}>item.…</button>}{vars.map(v => <button type="button" class="chipb" onClick={() => onPick(`{{ ${v.name}${v.type === 'list' ? '.count' : ''} }}`)}>{v.name}</button>)}</div>;
}
function MapEditor({ b, onChange }: { b: { map: string; cases: Record<string, string>; fallback?: string }; onChange: (b: Binding) => void }) {
  return <div class="map"><VarPick value={b.map} onChange={v => onChange({ ...b, map: v })} />
    {Object.entries(b.cases).map(([k, v]) => <div class="kv"><TextIn value={k} live={false} onChange={nk => { const c: any = {}; Object.entries(b.cases).forEach(([a, x]) => (c[a === k ? nk : a] = x)); onChange({ ...b, cases: c }); }} placeholder="si vale" /><TextIn value={v} onChange={nv => onChange({ ...b, cases: { ...b.cases, [k]: nv } })} placeholder="mostrar" /><IconBtn icon="close" size={12} label="Quitar fila" onClick={() => { const c = { ...b.cases }; delete c[k]; onChange({ ...b, cases: c }); }} /></div>)}
    <Btn kind="quiet" icon="plus" onClick={() => onChange({ ...b, cases: { ...b.cases, ['valor' + (Object.keys(b.cases).length + 1)]: '' } })}>Fila</Btn>
    <TextIn value={b.fallback || ''} onChange={v => onChange({ ...b, fallback: v })} placeholder="En otro caso" />
  </div>;
}
function isInsideRepeat() { const pg = page.value; const id = selected.value; return !!(pg && id && pathTo(pg, id).some(k => pg.nodes[k]?.type === 'repeat')); }

export function InteractPanel() {
  const n = node.value!; const b = n.bind || {};
  const setB = (fn: (b: NonNullable<RNode['bind']>) => void, key = '') => setNode(x => { x.bind ||= {}; fn(x.bind); for (const k in x.bind) if ((x.bind as any)[k] === undefined) delete (x.bind as any)[k]; if (!Object.keys(x.bind).length) delete x.bind; }, key);
  const states = Object.keys(n.style.states || {});
  return <div class="insp-body">
    <Section title="Interacciones" right={<IconBtn icon="plus" label="Añadir interacción" size={15} onClick={() => setNode(x => { (x.events ||= []).push({ id: uid('ev'), on: 'click', actions: [] }); })} />}>
      {!n.events?.length && <Empty icon="bolt" title="Sin interacciones">Conecta este elemento con otros: abrir un panel, cambiar una variable, mover una escena 3D o añadir al carrito.</Empty>}
      {n.events?.map((ev, i) => <InteractionCard key={ev.id} ev={ev} i={i} />)}
      <p class="note">Las líneas rojas del lienzo muestran a qué elementos afecta. Prueba el resultado con el botón Probar.</p>
    </Section>
    <Section title="Datos enlazados">
      {(n.type === 'text' || n.type === 'button') && <BindingField label="Texto" value={b.text} onChange={v => setB(x => { x.text = v; }, 'bt')} hint="{{ cart.count }} artículos" />}
      {n.type === 'image' && <BindingField label="Imagen" value={b.src} onChange={v => setB(x => { x.src = v; }, 'bs')} hint="{{ item.img }}" />}
      <div class="bind"><div class="bind-h"><span>Visible solo si</span><IconBtn icon="plus" size={14} label="Añadir condición" onClick={() => setB(x => { (x.visible ||= []).push({ var: site.value!.vars[0]?.name || '', op: 'truthy' }); })} /></div>
        {b.visible?.map((c, j) => <CondEditor c={c} onChange={nc => setB(x => { x.visible![j] = nc; }, 'v' + j)} onRemove={() => setB(x => { x.visible!.splice(j, 1); if (!x.visible!.length) x.visible = undefined; })} />)}</div>
      <div class="bind"><div class="bind-h"><span>Estado activo cuando</span><IconBtn icon="plus" size={14} label="Añadir regla" onClick={() => { if (!states.length) { toast('Primero crea un estado en Estilo (botón + junto a "Normal").'); return; } setB(x => { (x.states ||= []).push({ state: states[0], when: [{ var: site.value!.vars[0]?.name || '', op: '==', value: '' }] }); }); }} /></div>
        {b.states?.map((r, j) => <div class="cond"><Select value={r.state} onChange={v => setB(x => { x.states![j].state = v; })} options={states} />{r.when.map((c, k) => <CondEditor c={c} onChange={nc => setB(x => { x.states![j].when[k] = nc; }, `s${j}${k}`)} onRemove={() => setB(x => { x.states!.splice(j, 1); if (!x.states!.length) x.states = undefined; })} />)}</div>)}</div>
      <div class="bind"><div class="bind-h"><span>Estilo calculado</span><IconBtn icon="plus" size={14} label="Añadir propiedad" onClick={async () => { const k = await ask('Propiedad CSS (por ejemplo background, left, clipPath)'); if (k) setB(x => { x.style = { ...(x.style || {}), [k.trim()]: '' }; }); }} /></div>
        {b.style && Object.entries(b.style).map(([k, v]) => <div class="kv"><code>{k}</code><TextIn mono value={typeof v === 'string' ? v : ''} onChange={nv => setB(x => { x.style![k] = nv; }, 'st' + k)} placeholder="{{ variable }}%" /><IconBtn icon="close" size={12} label={`Quitar ${k}`} onClick={() => setB(x => { delete x.style![k]; if (!Object.keys(x.style!).length) x.style = undefined; })} /></div>)}</div>
      {n.type === 'scene3d' && <div class="bind"><div class="bind-h"><span>Escena enlazada</span></div>
        {(['primitive', 'color', 'accent', 'liquidColor', 'liquidLevel', 'pose'] as const).map(k => <BindingField label={({ primitive: 'Forma', color: 'Color', accent: 'Metal', liquidColor: 'Color del líquido', liquidLevel: 'Nivel del líquido (0–1)', pose: 'Pose' } as any)[k]} value={b.scene?.[k]} onChange={v => setB(x => { x.scene = { ...(x.scene || {}) }; if (v === undefined) delete x.scene[k]; else x.scene[k] = v; if (!Object.keys(x.scene).length) x.scene = undefined; }, 'sc' + k)} />)}</div>}
      <p class="note">Expresiones: {'{{ variable }}'}, {'{{ item.campo }}'} dentro de un repetidor, {'{{ precio * qty | money:COP }}'}, {'{{ sel | from:coleccion,campo }}'}. Filtros: money, upper, lower, round, fixed, plural, mul, add.</p>
    </Section>
  </div>;
}

/* ===================== Contenido y 3D ===================== */
export function ContentPanel() {
  const n = node.value!; const p = n.props; const s = site.value!;
  const set = (k: keyof RNode['props'], key = '') => (v: any) => setNode(x => { (x.props as any)[k] = v === '' ? undefined : v; }, key || String(k));
  const isRoot = n.id === page.value!.root;
  return <div class="insp-body">
    <Section title="Elemento">
      <Row label="Nombre"><TextIn value={n.name} onChange={v => setNode(x => { x.name = v || x.name; }, 'name')} /></Row>
      {(n.type === 'box' || n.type === 'repeat') && <Row label="Etiqueta HTML" hint="Ayuda a buscadores y lectores de pantalla"><Select value={p.tag || 'div'} onChange={set('tag')} options={[['div', 'Caja (div)'], ['section', 'Sección'], ['header', 'Cabecera'], ['footer', 'Pie'], ['nav', 'Navegación'], ['main', 'Principal'], ['article', 'Artículo'], ['aside', 'Lateral'], ['form', 'Formulario'], ['ul', 'Lista'], ['li', 'Elemento de lista'], ['figure', 'Figura']]} /></Row>}
      {!isRoot && <Row label="Ancla" hint="Permite enlaces como #contacto"><TextIn value={p.anchor} onChange={set('anchor')} placeholder="contacto" /></Row>}
      <Row label="Descripción accesible"><TextIn value={p.ariaLabel} onChange={set('ariaLabel')} placeholder="Para lectores de pantalla" /></Row>
      {!isRoot && <div class="pair"><Toggle label="Oculto al inicio" value={!!n.hidden} onChange={v => setNode(x => { x.hidden = v || undefined; })} /><Toggle label="Bloqueado" value={!!n.locked} onChange={v => setNode(x => { x.locked = v || undefined; })} /></div>}
    </Section>
    {(n.type === 'text' || n.type === 'button') && <Section title="Texto">
      <TextIn multiline value={p.text} onChange={set('text', 'text')} rows={4} label="Texto" />
      {n.type === 'text' && <Row label="Nivel"><Select value={p.tag || 'p'} onChange={set('tag')} options={[['h1', 'Título 1'], ['h2', 'Título 2'], ['h3', 'Título 3'], ['h4', 'Título 4'], ['p', 'Párrafo'], ['span', 'En línea'], ['blockquote', 'Cita'], ['small', 'Letra pequeña'], ['label', 'Etiqueta'], ['li', 'Elemento de lista']]} /></Row>}
      {n.type === 'button' && <Row label="Tipo"><Seg value={p.tag === 'submit' ? 'submit' : 'button'} onChange={v => set('tag')(v === 'submit' ? 'submit' : 'button')} options={[['button', 'Botón'], ['submit', 'Envía formulario']]} /></Row>}
      <Row label="Enlace"><TextIn value={p.href} onChange={set('href')} placeholder="https://… o #ancla" /></Row>
      {p.href && <Toggle label="Abrir en otra pestaña" value={!!p.newTab} onChange={set('newTab')} />}
      <p class="note">Doble clic en el lienzo para escribir directamente. Usa {'{{ variable }}'} para texto dinámico.</p>
    </Section>}
    {n.type === 'box' && <Section title="Enlace" open={!!p.href}><TextIn value={p.href} onChange={set('href')} placeholder="https://… o #ancla" /></Section>}
    {n.type === 'image' && <Section title="Imagen"><AssetPick value={p.src || ''} onChange={set('src')} /><Row label="Texto alternativo"><TextIn value={p.alt} onChange={set('alt')} placeholder="Describe la imagen" /></Row></Section>}
    {n.type === 'video' && <Section title="Video"><AssetPick kind="video" value={p.src || ''} onChange={set('src')} /><Row label="Portada"><AssetPick value={p.poster || ''} onChange={set('poster')} /></Row>
      <div class="chips"><Toggle label="Automático" value={!!p.autoplay} onChange={set('autoplay')} /><Toggle label="Bucle" value={!!p.loop} onChange={set('loop')} /><Toggle label="Silencio" value={p.muted !== false} onChange={v => set('muted')(v)} /><Toggle label="Controles" value={!!p.controls} onChange={set('controls')} /></div></Section>}
    {n.type === 'svg' && <Section title="Gráfico"><div class="icons">{Object.entries(ICONS).map(([k, v]) => <button type="button" class="iconpick" title={k} onClick={() => set('svg')(v)} dangerouslySetInnerHTML={{ __html: v }} />)}</div><TextIn mono multiline rows={5} value={p.svg} onChange={set('svg', 'svg')} label="Código SVG" /><p class="note">Pega cualquier SVG. Se limpia de scripts automáticamente. Usa currentColor para que tome el color del estilo.</p></Section>}
    {n.type === 'input' && <Section title="Campo">
      <Row label="Tipo"><Select value={p.inputType} onChange={set('inputType')} options={[['text', 'Texto'], ['email', 'Correo'], ['tel', 'Teléfono'], ['number', 'Número'], ['textarea', 'Texto largo'], ['select', 'Selector'], ['checkbox', 'Casilla'], ['range', 'Deslizador'], ['date', 'Fecha']]} /></Row>
      <Row label="Etiqueta"><TextIn value={p.label} onChange={set('label')} /></Row>
      <Row label="Nombre del dato"><TextIn value={p.name} onChange={set('name')} placeholder="correo" /></Row>
      {!['select', 'checkbox', 'range'].includes(p.inputType || '') && <Row label="Ejemplo"><TextIn value={p.placeholder} onChange={set('placeholder')} /></Row>}
      {p.inputType === 'select' && <Row label="Opciones" hint="Una por línea. valor|texto"><TextIn multiline value={p.options} onChange={set('options')} rows={4} /></Row>}
      {(p.inputType === 'range' || p.inputType === 'number') && <div class="grid3"><NumIn label="Mín" value={p.min} onChange={set('min')} /><NumIn label="Máx" value={p.max} onChange={set('max')} /><NumIn label="Paso" value={p.step} onChange={set('step')} /></div>}
      <Toggle label="Obligatorio" value={!!p.required} onChange={set('required')} />
      <Row label="Escribe en variable"><VarPick value={p.bindVar || ''} onChange={set('bindVar')} /></Row>
    </Section>}
    {n.type === 'repeat' && <Section title="Repetidor">
      <Row label="Datos"><Select value={p.collection} onChange={set('collection')} options={[['', 'Elegir…'], ...s.collections.map(c => [c.id, `Colección: ${c.name}`] as [string, string]), ...s.vars.filter(v => v.type === 'list').map(v => ['var:' + v.name, `Lista: ${v.name}`] as [string, string])]} /></Row>
      <Row label="Máximo"><NumIn value={p.limit || ''} onChange={set('limit')} placeholder="Todos" /></Row>
      <Row label="Filtrar por variable"><VarPick value={p.filterVar || ''} onChange={set('filterVar')} /></Row>
      {p.filterVar && <Row label="Campo a comparar"><Select value={p.filterField} onChange={set('filterField')} options={[['', 'Elegir…'], ...((s.collections.find(c => c.id === p.collection)?.fields || []).map(f => [f, f] as [string, string]))]} /></Row>}
      <p class="note">El primer hijo es la plantilla: diseña una tarjeta y usa {'{{ item.campo }}'} en sus textos e imágenes. Las copias del lienzo aparecen atenuadas.</p>
    </Section>}
    {n.type === 'instance' && <Section title="Componente">
      <Row label="Componente"><Select value={p.component} onChange={set('component')} options={s.components.map(c => [c.id, c.name] as [string, string])} /></Row>
      {(() => { const c = s.components.find(x => x.id === p.component); const vs = c ? Object.keys(c.nodes[c.root].style.states || {}) : []; return vs.length ? <Row label="Variante"><Select value={p.variant || ''} onChange={set('variant')} options={[['', 'Predeterminada'], ...vs.map(v => [v, v] as [string, string])]} /></Row> : null; })()}
      <Btn icon="ungroup" onClick={detachInstance}>Desvincular y editar por dentro</Btn>
      <p class="note">Edita el original en Añadir › Componentes. Los estados del elemento raíz funcionan como variantes.</p>
    </Section>}
    {n.type === 'scene3d' && <ScenePanel />}
    {!isRoot && <Section title="Organizar" open={false}>
      <div class="btns"><Btn icon="group" onClick={wrap}>Agrupar</Btn><Btn icon="ungroup" onClick={unwrap}>Desagrupar</Btn><Btn icon="component" onClick={makeComponent}>Crear componente</Btn><Btn icon="save" onClick={saveSelectionAsBlock}>Guardar en Mis bloques</Btn></div>
    </Section>}
  </div>;
}

function ScenePanel() {
  const n = node.value!; const sc: SceneProps = { ...defaultScene(), ...(n.props.scene || {}) };
  const set = (patch: Partial<SceneProps>, key = '') => setNode(x => { x.props.scene = { ...defaultScene(), ...(x.props.scene || {}), ...patch }; }, key ? 'sc' + key : '');
  const [pi, setPi] = useState(Math.max(0, sc.poses.findIndex(p => p.id === sc.pose)));
  const pose = sc.poses[pi] || sc.poses[0];
  const setPose = (patch: any, key: string) => set({ poses: sc.poses.map((p, i) => (i === pi ? { ...p, ...patch } : p)) }, key);
  return <>
    <Section title="Objeto 3D">
      <Row label="Origen"><Seg value={sc.source} onChange={v => set({ source: v as any })} options={[['primitive', 'Forma'], ['model', 'Modelo GLB']]} /></Row>
      {sc.source === 'primitive' ? <div class="shapes">{(['flacon', 'decanter', 'vase', 'tin', 'candle', 'orb', 'knot', 'ring', 'box', 'capsule'] as const).map(k => <button type="button" class={`chipb ${sc.primitive === k ? 'on' : ''}`} onClick={() => set({ primitive: k })}>{({ flacon: 'Frasco', decanter: 'Decantador', vase: 'Jarrón', tin: 'Lata', candle: 'Vela', orb: 'Esfera', knot: 'Nudo', ring: 'Aro', box: 'Bloque', capsule: 'Cápsula' } as any)[k]}</button>)}</div>
        : <AssetPick kind="model" value={sc.model || ''} onChange={v => set({ model: v })} />}
      <Row label="Material"><Select value={sc.material} onChange={v => set({ material: v as any })} options={[['glass', 'Vidrio'], ['metal', 'Metal'], ['gloss', 'Laca brillante'], ['matte', 'Mate'], ['clay', 'Arcilla']]} /></Row>
      <Row label="Color"><ColorIn value={sc.color} onChange={v => set({ color: v }, 'c')} /></Row>
      <Row label="Metal"><ColorIn value={sc.accent} onChange={v => set({ accent: v }, 'a')} /></Row>
      <Toggle label="Líquido o cera dentro" value={!!sc.liquid} onChange={v => set({ liquid: v ? { color: '#f2a93b', level: 0.8 } : null })} />
      {sc.liquid && <><Row label="Color del líquido"><ColorIn value={sc.liquid.color} onChange={v => set({ liquid: { ...sc.liquid!, color: v } }, 'lc')} /></Row><Slider label="Nivel" value={sc.liquid.level} onChange={v => set({ liquid: { ...sc.liquid!, level: v } }, 'll')} fmt={v => Math.round(v * 100) + '%'} /></>}
    </Section>
    <Section title="Luz y cámara">
      <Row label="Entorno"><Seg value={sc.environment} onChange={v => set({ environment: v as any })} options={[['studio', 'Estudio'], ['warm', 'Cálido'], ['cool', 'Frío'], ['night', 'Noche']]} /></Row>
      <Slider label="Exposición" min={0.3} max={2} value={sc.light} onChange={v => set({ light: v }, 'l')} />
      <Slider label="Lente" min={15} max={60} step={1} value={sc.fov} onChange={v => set({ fov: v }, 'f')} fmt={v => v + '°'} />
      <Slider label="Giro automático" min={0} max={2} value={sc.autoRotate} onChange={v => set({ autoRotate: v }, 'ar')} />
      <div class="chips"><Toggle label="Girar con el dedo" value={sc.drag} onChange={v => set({ drag: v })} /><Toggle label="Sigue al cursor" value={sc.pointer} onChange={v => set({ pointer: v })} /><Toggle label="Flotar" value={sc.float} onChange={v => set({ float: v })} /></div>
      <Row label="Calidad"><Seg value={sc.quality} onChange={v => set({ quality: v as any })} options={[['auto', 'Auto'], ['low', 'Ligera'], ['high', 'Alta']]} /></Row>
    </Section>
    <Section title="Poses">
      <div class="chips">{sc.poses.map((p, i) => <button type="button" class={`chipb ${i === pi ? 'on' : ''}`} onClick={() => { setPi(i); set({ pose: p.id }); }}>{p.name}</button>)}<IconBtn icon="plus" size={14} label="Nueva pose" onClick={() => { const id = uid('p'); set({ poses: [...sc.poses, { ...pose, id, name: `Pose ${sc.poses.length + 1}` }], pose: id }); setPi(sc.poses.length); }} /></div>
      {pose && <>
        <Row label="Nombre"><TextIn value={pose.name} onChange={v => setPose({ name: v }, 'pn')} /></Row>
        <Slider label="Posición X" min={-1} max={1} value={pose.x} onChange={v => setPose({ x: v }, 'px')} />
        <Slider label="Posición Y" min={-1} max={1} value={pose.y} onChange={v => setPose({ y: v }, 'py')} />
        <Slider label="Escala" min={0} max={2.5} value={pose.scale} onChange={v => setPose({ scale: v }, 'ps')} />
        <Slider label="Giro X" min={-180} max={180} step={1} value={pose.rx} onChange={v => setPose({ rx: v }, 'prx')} fmt={v => v + '°'} />
        <Slider label="Giro Y" min={-180} max={360} step={1} value={pose.ry} onChange={v => setPose({ ry: v }, 'pry')} fmt={v => v + '°'} />
        <Slider label="Giro Z" min={-180} max={180} step={1} value={pose.rz} onChange={v => setPose({ rz: v }, 'prz')} fmt={v => v + '°'} />
        {sc.poses.length > 1 && <Btn kind="danger" icon="trash" onClick={() => { const rest = sc.poses.filter((_, i) => i !== pi); set({ poses: rest, pose: rest[0].id }); setPi(0); }}>Borrar pose</Btn>}
      </>}
      <p class="note">Para mover la escena entre secciones: en cada sección añade la interacción "Al llegar al centro de la pantalla" → "Mover escena 3D a una pose". La transición es suave.</p>
    </Section>
    <Section title="Alternativa sin WebGL" open={false}><AssetPick value={sc.fallback || ''} onChange={v => set({ fallback: v })} /><p class="note">Se muestra si el dispositivo no puede dibujar 3D. También admite un degradado CSS.</p></Section>
  </>;
}
export type { Style };
