import type { Variable } from '../model/types';
import { uid } from '../model/core';
import { box, txt, btn, svg, on, when, type T } from './build';
import { preset } from './presets';
import { ICONS } from './art';

/* Kit de secciones web. Cada función devuelve un árbol con elementos reales de un sitio
   (cabecera, portada, rejilla de ventajas, precios, preguntas, formulario, pie…), con
   estilos para escritorio, tableta y móvil y solo con capacidades del editor.
   Lo usan la biblioteca (Añadir) y las plantillas, así que lo que trae una plantilla
   se puede volver a insertar suelto. */

export const PAD_X = 'clamp(20px,5vw,72px)';
const sec = (name: string, c: T[], st: any = {}, o: Partial<T> = {}): T =>
  box({ padding: `clamp(64px,9vw,120px) ${PAD_X}`, gap: 0, alignItems: 'center', ...st }, [box({ width: '100%', maxWidth: 1200, padding: 0, gap: 32 }, c, { n: 'Contenido' })], { n: name, p: { tag: 'section' }, ...o });
const eyebrow = (t: string, st: any = {}) => txt('p', t, { fontSize: 13, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'token:accent', ...st }, { n: 'Antetítulo' });
const H = (tag: string, t: string, size: string | number, st: any = {}) => txt(tag, t, { fontFamily: 'token:display', fontSize: size, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.02, textWrap: 'balance', ...st }, { n: 'Título' });
const P = (t: string, st: any = {}) => txt('p', t, { fontSize: 18, lineHeight: 1.6, color: 'token:muted', maxWidth: '56ch', ...st }, { n: 'Texto' });
const primary = (t: string, href = '', st: any = {}): T => btn(t, { padding: '15px 26px', borderRadius: 999, background: 'token:accent', color: 'token:onAccent', fontWeight: 600, fontSize: 16, transition: 'all .3s cubic-bezier(.23,1,.32,1)', ...st }, { n: 'Botón principal', p: { text: t, ...(href ? { href } : {}) }, hv: { filter: 'brightness(1.08)', translate: '0 -2px' }, pr: { scale: 0.97 } });
const secondary = (t: string, href = '', st: any = {}): T => btn(t, { padding: '14px 24px', borderRadius: 999, border: '1.5px solid color-mix(in srgb, token:ink 30%, transparent)', color: 'token:ink', fontWeight: 600, fontSize: 16, transition: 'all .3s cubic-bezier(.23,1,.32,1)', ...st }, { n: 'Botón secundario', p: { text: t, ...(href ? { href } : {}) }, hv: { borderColor: 'token:ink' }, pr: { scale: 0.97 } });
const row = (c: T[], st: any = {}, o: Partial<T> = {}) => box({ flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 0, alignItems: 'center', ...st }, c, { n: 'Fila', ...o });
const grid = (cols: number, c: T[], st: any = {}, o: Partial<T> = {}) => box({ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 20, padding: 0, ...st }, c, { n: 'Rejilla', tb: { gridTemplateColumns: `repeat(${Math.min(cols, 2)}, minmax(0,1fr))` }, mb: { gridTemplateColumns: '1fr' }, ...o });
const media = (label: string, st: any = {}) => box({ minHeight: 360, borderRadius: 'token:radius', padding: 24, justifyContent: 'flex-end', background: 'radial-gradient(120% 90% at 80% 10%, color-mix(in srgb, token:accent 55%, transparent), transparent 60%), linear-gradient(160deg, token:surface, color-mix(in srgb, token:accent 22%, token:surface))', overflow: 'hidden', ...st }, [txt('span', label, { fontSize: 13, fontWeight: 600, color: 'token:ink', opacity: 0.7 }, { n: 'Pie de imagen' })], { n: 'Imagen destacada', mb: { minHeight: 260 } });

export interface Link { label: string; href: string }
export interface KitResult { tree: T; vars?: Variable[] }
/** Da a una sección un ancla para enlazarla con '#ancla'. */
export function anchor(k: KitResult, id: string): KitResult { k.tree.p = { ...(k.tree.p || {}), anchor: id }; return k; }

/** Barra de anuncio que se puede cerrar. */
export function announce(text: string, link?: Link): KitResult {
  const id = uid('ann');
  return { tree: box({ id, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, padding: `10px ${PAD_X}`, background: 'token:ink', color: 'token:bg', fontSize: 14, position: 'relative' } as any, [
    txt('p', text, { fontSize: 14, fontWeight: 500 }, { n: 'Mensaje' }),
    ...(link ? [txt('p', link.label + ' →', { fontSize: 14, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }, { n: 'Enlace', p: { tag: 'p', text: link.label + ' →', href: link.href } })] : []),
    btn('', { position: 'absolute', right: 12, top: '50%', translate: '0 -50%', width: 28, height: 28, borderRadius: 14, display: 'grid', placeItems: 'center', color: 'token:bg', opacity: 0.75 }, { n: 'Cerrar anuncio', p: { text: '', ariaLabel: 'Cerrar anuncio' }, hv: { opacity: 1 }, e: [on('click', [{ do: 'visibility', target: id, mode: 'hide' }])], c: [svg(ICONS.close || ICONS.menu, { width: 14, height: 14 })] })
  ], { id, n: 'Barra de anuncio', p: { tag: 'aside', ariaLabel: 'Anuncio' }, mb: { justifyContent: 'flex-start', padding: '10px 48px 10px 20px', flexWrap: 'wrap', gap: 6 } }) };
}

/** Cabecera fija con enlaces, botón y menú desplegable en móvil. */
export function navbar(brand: string, links: Link[], cta?: Link, variable = 'menuAbierto'): KitResult {
  return {
    vars: [{ name: variable, type: 'bool', initial: 'false' }],
    tree: box({ position: 'sticky', top: 0, zIndex: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 24, padding: `16px ${PAD_X}`, background: 'color-mix(in srgb, token:bg 88%, transparent)', backdropFilter: 'blur(14px)', borderBottom: '1px solid color-mix(in srgb, token:ink 8%, transparent)' }, [
      txt('p', brand, { fontFamily: 'token:display', fontWeight: 800, fontSize: 22, letterSpacing: '-.02em' }, { n: 'Logo', p: { tag: 'p', text: brand, href: '#/inicio' } }),
      box({ flexDirection: 'row', gap: 30, padding: 0, alignItems: 'center' }, links.map(l => txt('p', l.label, { fontSize: 15, fontWeight: 500, opacity: 0.78, transition: 'opacity .2s' }, { n: `Enlace ${l.label}`, p: { tag: 'p', text: l.label, href: l.href }, hv: { opacity: 1 } })), { n: 'Enlaces', p: { tag: 'nav', ariaLabel: 'Principal' }, tb: { gap: 20 }, mb: { display: 'none' } }),
      row([
        ...(cta ? [primary(cta.label, cta.href, { padding: '11px 20px', fontSize: 15 })] : []),
        btn('', { display: 'none', width: 44, height: 44, borderRadius: 22, placeItems: 'center', border: '1px solid color-mix(in srgb, token:ink 20%, transparent)' }, { n: 'Botón menú', p: { text: '', ariaLabel: 'Abrir menú' }, mb: { display: 'grid' }, e: [on('click', [{ do: 'setVar', var: variable, op: 'toggle' }])], c: [svg(ICONS.menu, { width: 20, height: 20 })] })
      ], { gap: 10 }, { n: 'Acciones' }),
      box({ position: 'fixed', inset: '76px 0 0 0', background: 'token:bg', padding: 28, gap: 6, opacity: 0, pointerEvents: 'none', translate: '0 -12px', transition: 'opacity .3s, translate .4s cubic-bezier(.23,1,.32,1)', display: 'none' }, links.map(l => txt('p', l.label, { fontFamily: 'token:display', fontSize: 36, fontWeight: 700, padding: '8px 0' }, { n: l.label, p: { tag: 'p', text: l.label, href: l.href }, e: [on('click', [{ do: 'setVar', var: variable, op: 'set', value: 'false' }])] })), { n: 'Menú móvil', mb: { display: 'flex' }, st: { open: { opacity: 1, pointerEvents: 'auto', translate: '0 0' } }, b: { states: [{ state: 'open', when: [when(variable, 'truthy')] }] } })
    ], { n: 'Cabecera', p: { tag: 'header' }, mb: { padding: '12px 20px' } })
  };
}

export function heroSplit(o: { eyebrow?: string; title: string; text: string; cta: Link; cta2?: Link; media: string }): KitResult {
  return { tree: box({ padding: `clamp(48px,8vw,104px) ${PAD_X}`, alignItems: 'center' }, [
    box({ display: 'grid', gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,1fr)', gap: 'clamp(28px,5vw,64px)', alignItems: 'center', width: '100%', maxWidth: 1200, padding: 0 }, [
      box({ padding: 0, gap: 22 }, [
        ...(o.eyebrow ? [eyebrow(o.eyebrow)] : []),
        H('h1', o.title, 'clamp(42px,6.2vw,88px)', { lineHeight: 0.98 }),
        P(o.text, { fontSize: 20 }),
        row([primary(o.cta.label, o.cta.href), ...(o.cta2 ? [secondary(o.cta2.label, o.cta2.href)] : [])], { marginTop: 8 })
      ], { n: 'Texto', m: [preset('rise', { trigger: 'load' })] }),
      media(o.media, { minHeight: 520 })
    ], { n: 'Rejilla', tb: { gridTemplateColumns: '1fr' } })
  ], { n: 'Portada', p: { tag: 'section' } }) };
}

export function heroCentered(o: { eyebrow?: string; title: string; text: string; cta: Link; cta2?: Link }): KitResult {
  return { tree: box({ padding: `clamp(80px,13vw,180px) ${PAD_X}`, alignItems: 'center', textAlign: 'center', gap: 24 }, [
    ...(o.eyebrow ? [eyebrow(o.eyebrow)] : []),
    H('h1', o.title, 'clamp(46px,8vw,120px)', { lineHeight: 0.94, maxWidth: '14ch' }),
    P(o.text, { fontSize: 20, textAlign: 'center' }),
    row([primary(o.cta.label, o.cta.href), ...(o.cta2 ? [secondary(o.cta2.label, o.cta2.href)] : [])], { justifyContent: 'center', marginTop: 8 })
  ], { n: 'Portada centrada', p: { tag: 'section' }, m: [preset('rise', { trigger: 'load' })] }) };
}

export function logos(title: string, names: string[]): KitResult {
  return { tree: box({ padding: `40px ${PAD_X}`, gap: 18, alignItems: 'center', borderTop: '1px solid color-mix(in srgb, token:ink 8%, transparent)', borderBottom: '1px solid color-mix(in srgb, token:ink 8%, transparent)' }, [
    txt('p', title, { fontSize: 13, letterSpacing: '.12em', textTransform: 'uppercase', color: 'token:muted', textAlign: 'center' }, { n: 'Título' }),
    row(names.map(n => txt('p', n, { fontFamily: 'token:display', fontSize: 24, fontWeight: 700, opacity: 0.55, letterSpacing: '-.02em' }, { n: `Logo ${n}` })), { justifyContent: 'center', gap: 'clamp(24px,5vw,64px)' }, { n: 'Logos' })
  ], { n: 'Franja de logos', p: { tag: 'section' } }) };
}

export function features(o: { eyebrow?: string; title: string; text?: string; items: { icon?: keyof typeof ICONS | string; title: string; text: string }[]; cols?: number }): KitResult {
  return { tree: sec('Ventajas', [
    box({ padding: 0, gap: 14, maxWidth: 720 }, [...(o.eyebrow ? [eyebrow(o.eyebrow)] : []), H('h2', o.title, 'clamp(34px,4.6vw,60px)'), ...(o.text ? [P(o.text)] : [])], { n: 'Encabezado' }),
    grid(o.cols || 3, o.items.map(it => box({ padding: 28, gap: 12, borderRadius: 'token:radius', background: 'token:surface', transition: 'translate .35s cubic-bezier(.23,1,.32,1)' }, [
      ...(it.icon && (ICONS as any)[it.icon] ? [box({ width: 48, height: 48, borderRadius: 14, display: 'grid', placeItems: 'center', background: 'color-mix(in srgb, token:accent 16%, transparent)', color: 'token:accent', padding: 0 }, [svg((ICONS as any)[it.icon], { width: 22, height: 22 })], { n: 'Icono' })] : []),
      txt('h3', it.title, { fontFamily: 'token:display', fontSize: 22, fontWeight: 700, letterSpacing: '-.01em' }, { n: 'Título' }),
      txt('p', it.text, { fontSize: 16, lineHeight: 1.55, color: 'token:muted' }, { n: 'Texto' })
    ], { n: it.title, hv: { translate: '0 -4px' } })), {}, { n: 'Tarjetas', m: [preset('rise', { stagger: 90, split: 'children' })] })
  ], {}, { p: { tag: 'section', anchor: 'servicios' } }) };
}

export function stats(items: { value: string; label: string }[]): KitResult {
  return { tree: sec('Cifras', [grid(items.length, items.map(i => box({ padding: 0, gap: 6 }, [
    txt('p', i.value, { fontFamily: 'token:display', fontSize: 'clamp(44px,6vw,76px)', fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1, color: 'token:accent' }, { n: 'Cifra' }),
    txt('p', i.label, { fontSize: 16, color: 'token:muted' }, { n: 'Etiqueta' })
  ], { n: i.label })), { gap: 32 }, { tb: { gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }, mb: { gridTemplateColumns: 'repeat(2, minmax(0,1fr))' } })], { paddingTop: 72, paddingBottom: 72 }) };
}

export function carousel(title: string, slides: { title: string; text: string }[]): KitResult {
  const track = uid('track');
  const arrow = (label: string, dir: number) => btn('', { width: 48, height: 48, borderRadius: 24, display: 'grid', placeItems: 'center', border: '1px solid color-mix(in srgb, token:ink 22%, transparent)', transition: 'all .2s' }, { n: label, p: { text: '', ariaLabel: label }, hv: { background: 'token:ink', color: 'token:bg' }, e: [on('click', [{ do: 'scrollBy', target: track, amount: dir * 440 }])], c: [svg(dir < 0 ? ICONS.arrowL : ICONS.arrow, { width: 18, height: 18 })] });
  return { tree: sec('Carrusel', [
    row([H('h2', title, 'clamp(32px,4.4vw,56px)'), row([arrow('Anterior', -1), arrow('Siguiente', 1)], { gap: 8 }, { n: 'Flechas' })], { justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }, { n: 'Encabezado' }),
    box({ flexDirection: 'row', gap: 18, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '0 0 8px', scrollbarWidth: 'none', scrollBehavior: 'smooth' }, slides.map((s, i) => box({ flex: '0 0 min(420px,82vw)', scrollSnapAlign: 'start', minHeight: 340, borderRadius: 'token:radius', padding: 28, gap: 10, justifyContent: 'flex-end', background: `linear-gradient(165deg, token:surface 30%, color-mix(in srgb, token:accent ${14 + i * 10}%, token:surface))` }, [
      txt('h3', s.title, { fontFamily: 'token:display', fontSize: 28, fontWeight: 700, letterSpacing: '-.02em' }, { n: 'Título' }),
      txt('p', s.text, { fontSize: 16, lineHeight: 1.5, color: 'token:muted' }, { n: 'Texto' })
    ], { n: `Diapositiva ${i + 1}` })), { id: track, n: 'Pista', p: { tag: 'div', ariaLabel: title } })
  ]) };
}

export function pricing(o: { title: string; text?: string; ctaHref?: string; plans: { name: string; price: string; period?: string; features: string[]; cta: string; featured?: boolean }[] }): KitResult {
  return { tree: sec('Precios', [
    box({ padding: 0, gap: 12, alignItems: 'center', textAlign: 'center' }, [H('h2', o.title, 'clamp(34px,4.6vw,60px)'), ...(o.text ? [P(o.text, { textAlign: 'center' })] : [])], { n: 'Encabezado' }),
    grid(o.plans.length, o.plans.map(pl => box({ padding: 32, gap: 18, borderRadius: 'token:radius', background: pl.featured ? 'token:ink' : 'token:surface', color: pl.featured ? 'token:bg' : 'token:ink', position: 'relative' }, [
      txt('h3', pl.name, { fontSize: 18, fontWeight: 700 }, { n: 'Plan' }),
      row([txt('p', pl.price, { fontFamily: 'token:display', fontSize: 52, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1 }, { n: 'Precio' }), ...(pl.period ? [txt('p', pl.period, { fontSize: 15, opacity: 0.7 }, { n: 'Periodo' })] : [])], { alignItems: 'baseline', gap: 6 }),
      box({ padding: 0, gap: 10, flex: '1' }, pl.features.map(f => txt('p', '✓  ' + f, { fontSize: 15, lineHeight: 1.5, opacity: 0.85 }, { n: 'Incluye' })), { n: 'Incluye', p: { tag: 'div' } }),
      pl.featured ? primary(pl.cta, o.ctaHref ?? '#contacto', { alignSelf: 'stretch', justifyContent: 'center', display: 'flex' }) : secondary(pl.cta, o.ctaHref ?? '#contacto', { alignSelf: 'stretch', justifyContent: 'center', display: 'flex' })
    ], { n: pl.name })), { alignItems: 'stretch' })
  ], {}, { p: { tag: 'section', anchor: 'precios' } }) };
}

export function testimonials(title: string, items: { quote: string; name: string; role: string }[]): KitResult {
  return { tree: sec('Testimonios', [H('h2', title, 'clamp(32px,4.4vw,56px)'), grid(Math.min(3, items.length), items.map(t => box({ padding: 30, gap: 20, borderRadius: 'token:radius', border: '1px solid color-mix(in srgb, token:ink 10%, transparent)', justifyContent: 'space-between' }, [
    txt('p', '“' + t.quote + '”', { fontFamily: 'token:display', fontSize: 22, lineHeight: 1.35, letterSpacing: '-.01em' }, { n: 'Cita' }),
    box({ padding: 0, gap: 2 }, [txt('p', t.name, { fontWeight: 700, fontSize: 15 }, { n: 'Nombre' }), txt('p', t.role, { fontSize: 14, color: 'token:muted' }, { n: 'Cargo' })], { n: 'Autor' })
  ], { n: t.name })))], {}, { p: { tag: 'section', anchor: 'opiniones' } }) };
}

export function faq(title: string, items: { q: string; a: string }[]): KitResult {
  return { tree: sec('Preguntas frecuentes', [H('h2', title, 'clamp(32px,4.4vw,56px)'), box({ padding: 0, gap: 0, borderTop: '1px solid color-mix(in srgb, token:ink 12%, transparent)' }, items.map(({ q, a }) => {
    const ans = uid('faq'); const item = uid('faqi');
    return box({ padding: 0, gap: 0, borderBottom: '1px solid color-mix(in srgb, token:ink 12%, transparent)' }, [
      btn('', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '22px 0', width: '100%', textAlign: 'left', fontSize: 19, fontWeight: 600 }, { n: 'Pregunta', p: { text: q }, e: [on('click', [{ do: 'visibility', target: ans, mode: 'toggle' }, { do: 'state', target: item, state: 'open', mode: 'toggle' }])] }),
      txt('p', a, { fontSize: 17, lineHeight: 1.6, color: 'token:muted', padding: '0 0 22px', maxWidth: '64ch' }, { id: ans, n: 'Respuesta', hidden: true })
    ], { id: item, n: q, st: { open: {} } });
  }), { n: 'Lista' })], {}, { p: { tag: 'section', anchor: 'faq' } }) };
}

export function contact(o: { title: string; text: string; details: string[]; listVar?: string }): KitResult {
  const v = o.listVar || 'mensajes';
  const field = (name: string, label: string, type: any = 'text', ph = '') => ({ t: 'input', n: label, p: { inputType: type, name, label, placeholder: ph, required: true }, s: { display: 'grid', gap: 6, width: '100%' } } as T);
  return {
    vars: [{ name: v, type: 'list', initial: '[]' }],
    tree: sec('Contacto', [box({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.1fr)', gap: 'clamp(28px,5vw,72px)', padding: 0 }, [
      box({ padding: 0, gap: 16 }, [H('h2', o.title, 'clamp(34px,4.6vw,60px)'), P(o.text), box({ padding: 0, gap: 8, marginTop: 8 }, o.details.map(d => txt('p', d, { fontSize: 17, fontWeight: 500 }, { n: 'Dato' })), { n: 'Datos' })], { n: 'Texto' }),
      { t: 'box', n: 'Formulario', p: { tag: 'form', ariaLabel: 'Formulario de contacto' }, s: { display: 'grid', gap: 14, padding: 28, borderRadius: 'token:radius', background: 'token:surface' }, e: [on('submit', [{ do: 'saveForm', var: v }, { do: 'toast', text: 'Gracias. Te respondemos pronto.' }, { do: 'resetForm' }])], c: [
        field('nombre', 'Nombre', 'text', 'Tu nombre'), field('correo', 'Correo', 'email', 'tu@correo.com'),
        { t: 'input', n: 'Mensaje', p: { inputType: 'textarea', name: 'mensaje', label: 'Mensaje', placeholder: 'Cuéntanos en qué podemos ayudarte', required: true }, s: { display: 'grid', gap: 6, width: '100%' } } as T,
        btn('Enviar', { padding: '15px 26px', borderRadius: 999, background: 'token:accent', color: 'token:onAccent', fontWeight: 600, justifySelf: 'start' }, { n: 'Enviar', p: { tag: 'submit', text: 'Enviar' }, pr: { scale: 0.97 } })
      ] } as T
    ], { n: 'Rejilla', tb: { gridTemplateColumns: '1fr' } })], {}, { p: { tag: 'section', anchor: 'contacto' } })
  };
}

export function ctaBanner(title: string, text: string, cta: Link): KitResult {
  return { tree: box({ padding: `clamp(40px,6vw,72px) ${PAD_X}`, alignItems: 'center' }, [box({ width: '100%', maxWidth: 1200, padding: 'clamp(40px,6vw,80px)', borderRadius: 'calc(token:radius * 1.6)', background: 'token:accent', color: 'token:onAccent', alignItems: 'center', textAlign: 'center', gap: 18 }, [
    H('h2', title, 'clamp(32px,5vw,64px)', { maxWidth: '18ch' }), txt('p', text, { fontSize: 18, lineHeight: 1.55, opacity: 0.85, maxWidth: '52ch' }, { n: 'Texto' }),
    btn(cta.label, { padding: '15px 28px', borderRadius: 999, background: 'token:onAccent', color: 'token:accent', fontWeight: 700, marginTop: 8 }, { n: 'Botón', p: { text: cta.label, href: cta.href }, hv: { translate: '0 -2px' }, pr: { scale: 0.97 } })
  ], { n: 'Banner', m: [preset('rise')] })], { n: 'Llamada a la acción', p: { tag: 'section' } }) };
}

export function footer(brand: string, tagline: string, columns: { title: string; links: Link[] }[], legal: string): KitResult {
  return { tree: box({ padding: `72px ${PAD_X} 36px`, background: 'token:ink', color: 'token:bg', gap: 48, alignItems: 'center' }, [
    box({ display: 'grid', gridTemplateColumns: `minmax(0,1.4fr) repeat(${columns.length}, minmax(0,1fr))`, gap: 32, width: '100%', maxWidth: 1200, padding: 0 }, [
      box({ padding: 0, gap: 12 }, [txt('p', brand, { fontFamily: 'token:display', fontSize: 28, fontWeight: 800, letterSpacing: '-.02em' }, { n: 'Marca' }), txt('p', tagline, { fontSize: 15, lineHeight: 1.55, opacity: 0.7, maxWidth: '36ch' }, { n: 'Lema' })], { n: 'Marca' }),
      ...columns.map(c => box({ padding: 0, gap: 10 }, [txt('p', c.title, { fontSize: 13, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', opacity: 0.6 }, { n: 'Título' }), ...c.links.map(l => txt('p', l.label, { fontSize: 15, opacity: 0.85 }, { n: l.label, p: { tag: 'p', text: l.label, href: l.href }, hv: { opacity: 1 } }))], { n: c.title, p: { tag: 'nav', ariaLabel: c.title } }))
    ], { n: 'Columnas', tb: { gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }, mb: { gridTemplateColumns: '1fr' } }),
    box({ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, width: '100%', maxWidth: 1200, padding: '20px 0 0', borderTop: '1px solid color-mix(in srgb, token:bg 18%, transparent)' }, [txt('p', legal, { fontSize: 13, opacity: 0.6 }, { n: 'Legal' }), txt('p', 'Hecho con REDPOLL', { fontSize: 13, opacity: 0.6 }, { n: 'Crédito' })], { n: 'Base' })
  ], { n: 'Pie de página', p: { tag: 'footer' } }) };
}

/** Lista con precios (carta, servicios, tarifas). */
export function menuList(title: string, groups: { name: string; items: { name: string; text?: string; price: string }[] }[]): KitResult {
  return { tree: sec('Carta', [H('h2', title, 'clamp(34px,4.6vw,60px)'), grid(Math.min(2, groups.length), groups.map(g => box({ padding: 0, gap: 4 }, [
    txt('h3', g.name, { fontSize: 13, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'token:accent', paddingBottom: 10 }, { n: 'Grupo' }),
    ...g.items.map(i => box({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, padding: '14px 0', borderBottom: '1px dashed color-mix(in srgb, token:ink 18%, transparent)' }, [
      box({ padding: 0, gap: 2 }, [txt('p', i.name, { fontSize: 18, fontWeight: 600 }, { n: 'Plato' }), ...(i.text ? [txt('p', i.text, { fontSize: 15, color: 'token:muted' }, { n: 'Descripción' })] : [])], { n: 'Nombre' }),
      txt('p', i.price, { fontFamily: 'token:display', fontSize: 20, fontWeight: 700, whiteSpace: 'nowrap' }, { n: 'Precio' })
    ], { n: i.name }))
  ], { n: g.name })), { gap: 48 })], {}, { p: { tag: 'section', anchor: 'carta' } }) };
}
