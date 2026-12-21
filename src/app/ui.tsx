import { useState, useRef, useEffect } from 'preact/hooks';
import type { ComponentChildren, JSX } from 'preact';
import { site } from './store';

/* ---------- Iconos (trazo 1.6, 20px) ---------- */
const P: Record<string, string> = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  cloud: 'M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5z',
  sort: 'M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
  plus: 'M12 5v14M5 12h14',
  pages: 'M6 3h9l4 4v14H6zM14 3v5h5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5a1.5 1.5 0 1 0 .01 0',
  data: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-3 3-5c0-4-4-7-9-7zM7.5 11a1 1 0 1 0 .01 0M10 7a1 1 0 1 0 .01 0M15 7.5a1 1 0 1 0 .01 0',
  style: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  motion: 'M3 12c3-6 6-6 9 0s6 6 9 0M3 18h4M17 6h4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  content: 'M5 5h14M5 10h14M5 15h9M5 20h6',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  play: 'M7 4v16l13-8z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0',
  eyeoff: 'M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.8M6.6 6.6C3.9 8.4 2 12 2 12s4 7 10 7a9.6 9.6 0 0 0 5.4-1.6',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
  parent: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 5 5v6',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M9 6l6 6-6 6', chevdown: 'M6 9l6 6 6-6',
  desktop: 'M3 4h18v12H3zM8 20h8M12 16v4', tablet: 'M6 3h12v18H6zM11 18h2', mobile: 'M8 3h8v18H8zM11 18h2',
  download: 'M12 3v12M7 10l5 5 5-5M4 20h16', upload: 'M12 15V3M7 8l5-5 5 5M4 20h16',
  box: 'M4 4h16v16H4z', text: 'M5 6V4h14v2M12 4v16M9 20h6', button: 'M3 8h18v8H3zM8 12h8',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3', svg: 'M4 18L12 4l8 14zM12 10v4M12 17h.01', input: 'M4 7h16v10H4zM8 10v4',
  cube: 'M12 2l9 5v10l-9 5-9-5V7zM12 12l9-5M12 12v10M12 12L3 7', repeat: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  component: 'M12 2l4 4-4 4-4-4zM6 8l4 4-4 4-4-4zM18 8l4 4-4 4-4-4zM12 14l4 4-4 4-4-4z',
  wand: 'M15 4V2M15 10V8M11 6h2M17 6h2M4 20l10-10M18 13l1 1M20 11l-1 1',
  target: 'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 11.5a.5.5 0 1 0 .01 0',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  more: 'M5 12h.01M12 12h.01M19 12h.01', settings: 'M12 9a3 3 0 1 0 .01 0M19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L6 7.5 4 7 3 10l2 1v2l-2 1 1 3 2-.5 1.5 1.5-.5 2 3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z',
  timeline: 'M3 6h8M7 12h12M5 18h10M3 3v18', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12l5 5 9-10', save: 'M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7',
  group: 'M3 3h7v7H3zM14 14h7v7h-7zM6.5 10v4h4M17.5 14v-4h-4', ungroup: 'M3 3h18v18H3z', bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  scroll: 'M8 3h8a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM12 7v4', cursor: 'M5 3l14 7-6 2-2 6z',
  home: 'M3 11l9-8 9 8M5 9v12h14V9', search: 'M11 4a7 7 0 1 0 .01 0M20 20l-4-4', info: 'M12 3a9 9 0 1 0 .01 0M12 11v5M12 8h.01'
};
export function Icon({ n, size = 18, class: c = '' }: { n: string; size?: number; class?: string }) {
  return <svg class={'ic ' + c} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={P[n] || P.box} /></svg>;
}
export function Logo({ size = 28 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><circle cx="15" cy="17" r="11" fill="#2A2530" /><path d="M5.5 13.2A11 11 0 0 1 24.6 11.6L15 14z" fill="#C8102E" /><circle cx="19.5" cy="16.5" r="1.7" fill="#F7F8F9" /><path d="M25.6 17.6l4.4 1.4-4.6 1.2z" fill="#E7B84A" /></svg>;
}

export function IconBtn({ icon, label, onClick, active, disabled, size = 18, class: c = '', ...rest }: { icon: string; label: string; onClick?: (e: MouseEvent) => void; active?: boolean; disabled?: boolean; size?: number; class?: string } & Record<string, any>) {
  return <button type="button" class={`ibtn ${active ? 'on' : ''} ${c}`} aria-label={label} title={label} aria-pressed={active === undefined ? undefined : active} disabled={disabled} onClick={onClick as any} {...rest}><Icon n={icon} size={size} /></button>;
}
export function Btn({ children, onClick, kind = 'ghost', icon, class: c = '', disabled, type = 'button', title, label }: { children: ComponentChildren; onClick?: () => void; kind?: 'primary' | 'ghost' | 'quiet' | 'danger'; icon?: string; class?: string; disabled?: boolean; type?: 'button' | 'submit'; title?: string; label?: string }) {
  return <button type={type} class={`btn ${kind} ${c}`} onClick={onClick} disabled={disabled} title={title} aria-label={label}>{icon && <Icon n={icon} size={16} />}<span>{children}</span></button>;
}

export function Section({ title, children, open: o = true, right, id }: { title: string; children: ComponentChildren; open?: boolean; right?: ComponentChildren; id?: string }) {
  const key = 'rp-sec-' + (id || title);
  const [open, setOpen] = useState(() => { try { const v = sessionStorage.getItem(key); return v === null ? o : v === '1'; } catch { return o; } });
  const t = () => { setOpen(!open); try { sessionStorage.setItem(key, open ? '0' : '1'); } catch {} };
  return <section class={`sec ${open ? 'open' : ''}`}>
    <header><button type="button" class="sec-t" aria-expanded={open} onClick={t}><Icon n="chevdown" size={14} class="chev" />{title}</button>{right}</header>
    {open && <div class="sec-b">{children}</div>}
  </section>;
}
export function Row({ label, children, hint, over, onReset }: { label: string; children: ComponentChildren; hint?: string; over?: boolean; onReset?: () => void }) {
  return <div class="row"><span class="row-l" title={hint}>{over && <button type="button" class="ovr" title="Restablecer al valor de escritorio" aria-label="Restablecer" onClick={onReset} />}{label}</span><div class="row-c">{children}</div></div>;
}

/* ---------- Entradas ---------- */
const parseNum = (v: any) => { const m = String(v ?? '').match(/^(-?\d*\.?\d+)(px)?$/); return m ? Number(m[1]) : null; };
/** Campo numérico/CSS. Acepta "24", "50%", "auto", "clamp(...)". Arrastra la etiqueta para ajustar. */
export function NumIn({ value, onChange, placeholder, step = 1, min, max, unit, label, onCommit, wide }: { value: any; onChange: (v: string | number) => void; placeholder?: string; step?: number; min?: number; max?: number; unit?: string; label?: string; onCommit?: () => void; wide?: boolean }) {
  const [txt, setTxt] = useState(value === undefined || value === null ? '' : String(value));
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setTxt(value === undefined || value === null ? '' : String(value)); }, [value]);
  const emit = (s: string) => { const n = parseNum(s); if (s.trim() === '') onChange(''); else if (n !== null && !unit) onChange(n); else onChange(s.trim()); };
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const scrub = (e: PointerEvent) => {
    const start = parseNum(txt) ?? (typeof value === 'number' ? value : 0); const sx = e.clientX; const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const mv = (ev: PointerEvent) => { const d = Math.round((ev.clientX - sx) / 2) * step * (ev.shiftKey ? 10 : 1); const v = +clamp(start + d).toFixed(3); setTxt(String(v)); onChange(v); };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); onCommit?.(); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
  };
  return <div class={`num ${wide ? 'wide' : ''}`}>
    {label && <span class="num-l" onPointerDown={scrub as any} title="Arrastra para ajustar">{label}</span>}
    <input value={txt} placeholder={placeholder} inputMode="decimal" aria-label={label || placeholder}
      onFocus={() => (focused.current = true)} onBlur={() => { focused.current = false; emit(txt); onCommit?.(); }}
      onInput={e => { const v = (e.target as HTMLInputElement).value; setTxt(v); if (parseNum(v) !== null) emit(v); }}
      onKeyDown={e => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const n = parseNum(txt); if (n === null) return; e.preventDefault(); const v = +clamp(n + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)).toFixed(3); setTxt(String(v)); onChange(v); }
      }} />
  </div>;
}
export function TextIn({ value, onChange, placeholder, multiline, mono, rows = 3, label, live = true }: { value: any; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; mono?: boolean; rows?: number; label?: string; live?: boolean }) {
  const [t, setT] = useState(value ?? ''); const f = useRef(false);
  useEffect(() => { if (!f.current) setT(value ?? ''); }, [value]);
  const props = { value: t, placeholder, 'aria-label': label || placeholder, class: `tin ${mono ? 'mono' : ''}`, onFocus: () => (f.current = true), onBlur: () => { f.current = false; if (!live) onChange(t); }, onInput: (e: any) => { setT(e.target.value); if (live) onChange(e.target.value); } };
  return multiline ? <textarea rows={rows} {...props} /> : <input {...props} onKeyDown={(e: any) => e.key === 'Enter' && e.target.blur()} />;
}
export function Select({ value, onChange, options, label }: { value: any; onChange: (v: string) => void; options: (string | [string, string])[]; label?: string }) {
  return <div class="sel-w"><select class="sel" value={value ?? ''} aria-label={label} onChange={e => onChange((e.target as HTMLSelectElement).value)}>
    {options.map(o => (Array.isArray(o) ? <option value={o[0]}>{o[1]}</option> : <option value={o}>{o}</option>))}
  </select><Icon n="chevdown" size={14} /></div>;
}
export function Seg({ value, onChange, options, label }: { value: any; onChange: (v: string) => void; options: [string, string, string?][]; label?: string }) {
  return <div class="seg" role="radiogroup" aria-label={label}>{options.map(([v, l, ic]) => <button type="button" role="radio" aria-checked={String(value) === v} class={String(value) === v ? 'on' : ''} title={l} onClick={() => onChange(v)}>{ic ? <Icon n={ic} size={16} /> : l}</button>)}</div>;
}
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={!!value} class={`tog ${value ? 'on' : ''}`} onClick={() => onChange(!value)}><i /><span>{label}</span></button>;
}
export function Slider({ value, onChange, min = 0, max = 1, step = 0.01, label, fmt }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; fmt?: (v: number) => string }) {
  return <label class="sld"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onInput={e => onChange(Number((e.target as HTMLInputElement).value))} /><b>{fmt ? fmt(value) : value}</b></label>;
}

/** Color: muestra, texto libre (hex, rgba, gradiente) y tokens del sistema. */
export function ColorIn({ value, onChange, allowGradient }: { value: any; onChange: (v: string) => void; allowGradient?: boolean }) {
  const [open, setOpen] = useState(false);
  const tokens = site.value?.tokens.colors || [];
  const v = String(value ?? '');
  const tok = v.startsWith('token:') ? tokens.find(t => t.id === v.slice(6)) : null;
  const sw = tok ? tok.value : v.replace(/token:([\w-]+)/g, (_, id) => tokens.find(t => t.id === id)?.value || '#ccc');
  const hex = /^#[0-9a-f]{6}$/i.test(sw) ? sw : '#000000';
  return <div class="col">
    <button type="button" class="col-sw" style={{ background: sw || 'transparent' }} aria-label="Elegir color" onClick={() => setOpen(!open)} />
    <TextIn value={tok ? tok.name : v} onChange={x => onChange(tokens.find(t => t.name === x) ? 'token:' + tokens.find(t => t.name === x)!.id : x)} placeholder="Sin color" />
    {open && <div class="pop" onPointerDown={e => e.stopPropagation()}>
      <div class="pop-row">{tokens.map(t => <button type="button" class={`tk ${v === 'token:' + t.id ? 'on' : ''}`} title={t.name} style={{ background: t.value }} onClick={() => { onChange('token:' + t.id); setOpen(false); }} />)}</div>
      <label class="pop-pick"><input type="color" value={hex} onInput={e => onChange((e.target as HTMLInputElement).value)} /><span>Color propio</span></label>
      {allowGradient && <div class="pop-row grads">{['linear-gradient(135deg, token:accent, token:ink)', 'radial-gradient(80% 80% at 30% 20%, token:surface, token:bg)', 'linear-gradient(180deg, transparent, rgba(0,0,0,.6))', 'conic-gradient(from 90deg, token:accent, token:surface, token:accent)'].map(g => <button type="button" class="tk wide" title={g} style={{ background: g.replace(/token:([\w-]+)/g, (_, id) => tokens.find(t => t.id === id)?.value || '#ccc') }} onClick={() => { onChange(g); setOpen(false); }} />)}</div>}
      <div class="pop-row"><Btn kind="quiet" onClick={() => { onChange(''); setOpen(false); }}>Quitar</Btn><Btn kind="quiet" onClick={() => setOpen(false)}>Listo</Btn></div>
    </div>}
  </div>;
}

export function Empty({ icon, title, children }: { icon: string; title: string; children?: ComponentChildren }) {
  return <div class="empty"><Icon n={icon} size={26} /><b>{title}</b>{children && <p>{children}</p>}</div>;
}

/* ---------- Diálogos propios (los nativos no funcionan dentro de marcos aislados) ---------- */
import { signal } from '@preact/signals';
type Dlg = { kind: 'ask' | 'confirm'; title: string; value: string; multiline?: boolean; danger?: boolean; ok: string; resolve: (v: any) => void };
const dlg = signal<Dlg | null>(null);
export const ask = (title: string, value = '', opts: { multiline?: boolean; ok?: string } = {}) => new Promise<string | null>(resolve => { dlg.value = { kind: 'ask', title, value, multiline: opts.multiline, ok: opts.ok || 'Aceptar', resolve }; });
export const confirmAsk = (title: string, ok = 'Borrar') => new Promise<boolean>(resolve => { dlg.value = { kind: 'confirm', title, value: '', danger: true, ok, resolve }; });
/** Cierra el diálogo abierto como si se cancelara. Devuelve si había uno. */
export function dismissDialog() { const d = dlg.value; if (!d) return false; dlg.value = null; d.resolve(d.kind === 'ask' ? null : false); return true; }
export function Dialogs() {
  const d = dlg.value; const [v, setV] = useState('');
  useEffect(() => { if (d) setV(d.value); }, [d]);
  if (!d) return null;
  const close = (r: any) => { dlg.value = null; d.resolve(r); };
  return <div class="modal" role="dialog" aria-modal="true" aria-labelledby="dlg-t" onClick={e => e.target === e.currentTarget && close(d.kind === 'ask' ? null : false)} onKeyDown={e => e.key === 'Escape' && close(d.kind === 'ask' ? null : false)}>
    <form class="modal-c dlg" onSubmit={e => { e.preventDefault(); close(d.kind === 'ask' ? v.trim() || null : true); }}>
      <h2 id="dlg-t">{d.title}</h2>
      {d.kind === 'ask' && (d.multiline ? <textarea class="tin mono" rows={6} value={v} autoFocus onInput={e => setV((e.target as HTMLTextAreaElement).value)} /> : <input class="tin" value={v} autoFocus onInput={e => setV((e.target as HTMLInputElement).value)} onFocus={e => (e.target as HTMLInputElement).select()} />)}
      <div class="btns end"><Btn kind="quiet" onClick={() => close(d.kind === 'ask' ? null : false)}>Cancelar</Btn><Btn type="submit" kind={d.danger ? 'danger' : 'primary'}>{d.ok}</Btn></div>
    </form>
  </div>;
}
