import type { Site } from '../../model/types';
import { newSite, defaultScene } from '../../model/core';
import { page, box, txt, btn, svg, on, when, type T } from '../build';
import { preset } from '../presets';
import { artSVG, ICONS } from '../art';

/* Demo comercial: catálogo con filtros, visor 3D enlazado a la pieza elegida,
   variantes de tamaño, bolsa persistente y pedido de prueba. Todo son nodos,
   variables, colecciones, enlaces y acciones nativas del editor. */

const ITEMS = [
  { id: 'marea', name: 'Decantador Marea', cat: 'mesa', shape: 'decanter', hex: '#FFB25E', price: '380000', desc: 'Cuello largo y base ancha para que el vino respire. Vidrio ámbar soplado en dos tiempos.' },
  { id: 'caldera', name: 'Jarrón Caldera', cat: 'jarrones', shape: 'vase', hex: '#FF7A1A', price: '310000', desc: 'Paredes gruesas que guardan el naranja del horno. Cada uno sale con un pliegue distinto.' },
  { id: 'bruma', name: 'Esfera Bruma', cat: 'lámparas', shape: 'orb', hex: '#7FD1C7', price: '420000', desc: 'Lámpara colgante de vidrio verde agua. Difunde la luz como la niebla del mar.' },
  { id: 'octavo', name: 'Frasco Octavo', cat: 'mesa', shape: 'flacon', hex: '#9DB4FF', price: '160000', desc: 'Ocho caras talladas a mano. Para aceites, perfumes o una sola flor.' },
  { id: 'niebla', name: 'Jarrón Niebla', cat: 'jarrones', shape: 'vase', hex: '#DCE6F2', price: '290000', desc: 'Vidrio esmerilado al ácido. Mate por fuera, brillante por dentro.' },
  { id: 'aro', name: 'Aro de Luz', cat: 'lámparas', shape: 'ring', hex: '#FFD36B', price: '520000', desc: 'Anillo de vidrio macizo que refracta una bombilla oculta en la base.' }
];
const SHAPE3D: Record<string, string> = { decanter: 'decanter', vase: 'vase', orb: 'orb', flacon: 'flacon', ring: 'ring' };

export function vitrea(): Site {
  const s = newSite('Vitrea — taller de vidrio');
  s.tokens.colors = [
    { id: 'bg', name: 'Noche cobalto', value: '#0A1333' },
    { id: 'surface', name: 'Superficie', value: '#121E4A' },
    { id: 'ink', name: 'Hielo', value: '#EAF1F6' },
    { id: 'muted', name: 'Bruma', value: '#97A6C8' },
    { id: 'accent', name: 'Horno', value: '#FF7A1A' },
    { id: 'onAccent', name: 'Sobre horno', value: '#1A0B02' },
    { id: 'sea', name: 'Verde agua', value: '#7FD1C7' }
  ];
  s.tokens.fonts = [{ id: 'display', name: 'Títulos', family: 'Syne Variable' }, { id: 'body', name: 'Texto', family: 'Onest Variable' }];
  s.tokens.radius = 18;
  s.vars = [
    { name: 'cart', type: 'list', initial: '[]', persist: true },
    { name: 'cartOpen', type: 'bool', initial: 'false' },
    { name: 'menu', type: 'bool', initial: 'false' },
    { name: 'filtro', type: 'text', initial: 'todo' },
    { name: 'sel', type: 'text', initial: 'marea' },
    { name: 'talla', type: 'text', initial: 'S' },
    { name: 'factor', type: 'number', initial: '1' },
    { name: 'pedidos', type: 'list', initial: '[]' }
  ];
  s.collections = [{ id: 'piezas', name: 'Piezas', fields: ['id', 'name', 'cat', 'shape', 'shape3d', 'hex', 'price', 'desc', 'art'], items: ITEMS.map(i => ({ ...i, shape3d: SHAPE3D[i.shape], art: artSVG(i.shape, i.hex) })) }];
  s.settings.cursor = { enabled: true, size: 14, color: '#FF7A1A', blend: 'normal', ring: false };

  const W = (c: T[], st = {}) => box({ width: '100%', maxWidth: 1320, margin: '0 auto', paddingLeft: 'clamp(20px,4vw,56px)', paddingRight: 'clamp(20px,4vw,56px)', ...st }, c, { n: 'Contenedor' });
  const chip = (label: string, varName: string, value: string, extra: any[] = []): T => btn(label,
    { padding: '10px 18px', borderRadius: 999, border: '1px solid rgba(234,241,246,.2)', fontSize: 15, transition: 'background .25s, color .25s, border-color .25s', background: 'transparent', color: 'token:ink' },
    { n: `Filtro ${label}`, hv: { borderColor: 'rgba(234,241,246,.6)' }, st: { active: { background: 'token:ink', color: 'token:bg', borderColor: 'token:ink' } },
      b: { states: [{ state: 'active', when: [when(varName, '==', value)] }] }, e: [on('click', [{ do: 'setVar', var: varName, op: 'set', value }, ...extra])] });
  const pose = (p: string) => on('inView', [{ do: 'pose', target: 'vt-float', pose: p }]);

  const nav = box({ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '18px clamp(20px,4vw,56px)', background: 'linear-gradient(to bottom, rgba(10,19,51,.85), rgba(10,19,51,0))', gap: 16 }, [
    txt('a', 'Vitrea', { fontFamily: 'token:display', fontWeight: 800, fontSize: 24, letterSpacing: '-.02em' }, { n: 'Logo', p: { tag: 'span', text: 'Vitrea', href: '#inicio' } }),
    box({ display: 'flex', flexDirection: 'row', gap: 32, fontSize: 15, padding: 0 }, [
      txt('span', 'Piezas', { opacity: 0.85 }, { p: { tag: 'span', text: 'Piezas', href: '#piezas' }, hv: { opacity: 1 }, n: 'Enlace piezas' }),
      txt('span', 'El taller', { opacity: 0.85 }, { p: { tag: 'span', text: 'El taller', href: '#taller' }, hv: { opacity: 1 }, n: 'Enlace taller' }),
      txt('span', 'Visítanos', { opacity: 0.85 }, { p: { tag: 'span', text: 'Visítanos', href: '#visita' }, hv: { opacity: 1 }, n: 'Enlace visita' })
    ], { n: 'Menú', mb: { display: 'none' }, p: { tag: 'nav', ariaLabel: 'Principal' } }),
    box({ display: 'flex', flexDirection: 'row', gap: 10, padding: 0, alignItems: 'center' }, [
      btn('Bolsa', { display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 14px 10px 18px', border: '1px solid rgba(234,241,246,.22)', borderRadius: 999, fontSize: 15, background: 'rgba(10,19,51,.4)', backdropFilter: 'blur(10px)' }, {
        n: 'Botón bolsa', hv: { borderColor: 'rgba(234,241,246,.6)' }, e: [on('click', [{ do: 'setVar', var: 'cartOpen', op: 'set', value: 'true' }])],
        c: [txt('span', '0', { minWidth: 24, height: 24, borderRadius: 12, background: 'token:accent', color: 'token:onAccent', fontSize: 13, fontWeight: 700, display: 'grid', placeItems: 'center', padding: '0 7px' }, { n: 'Contador', b: { text: '{{ cart.count }}' } })]
      })
    ], { n: 'Acciones' })
  ], { n: 'Navegación', p: { tag: 'header' } });

  const floatScene = { t: 'scene3d', id: 'vt-float', n: 'Pieza flotante', s: { position: 'fixed', inset: 0, width: '100%', height: '100vh', zIndex: 1, pointerEvents: 'none' }, p: { scene: { ...defaultScene(), primitive: 'decanter', material: 'glass', color: '#ffd9a8', accent: '#c9a24d', liquid: { color: '#FF9A3C', level: 0.55 }, environment: 'warm', autoRotate: 0.25, drag: false, pointer: true, float: true, fov: 30,
    poses: [
      { id: 'hero', name: 'Portada', x: 0.42, y: -0.02, scale: 1.1, rx: 6, ry: 0, rz: -6 },
      { id: 'manifiesto', name: 'Manifiesto', x: 0.62, y: 0.05, scale: 0.7, rx: 14, ry: 40, rz: 12 },
      { id: 'izq', name: 'Izquierda', x: -0.5, y: 0, scale: 0.85, rx: 8, ry: 90, rz: 0 },
      { id: 'der', name: 'Derecha', x: 0.5, y: 0, scale: 0.85, rx: 8, ry: 180, rz: -4 },
      { id: 'fuera', name: 'Oculta', x: 0.9, y: -1.4, scale: 0.01, rx: 0, ry: 0, rz: 0 }
    ], pose: 'hero', fallback: 'radial-gradient(40% 50% at 70% 50%, rgba(255,122,26,.35), transparent 70%)' } }, mb: { opacity: 0.5 } } as T;

  const hero = box({ position: 'relative', zIndex: 2, minHeight: '100svh', justifyContent: 'flex-end', padding: '140px 0 56px' }, [
    W([
      txt('h1', 'Vidrio\nque guarda\nla luz.', { fontFamily: 'token:display', fontWeight: 700, fontSize: 'clamp(64px,10vw,168px)', lineHeight: 0.88, letterSpacing: '-.045em', maxWidth: '9ch' }, { n: 'Titular', m: [preset('chars', { stagger: 22, delay: 300 })] }),
      box({ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 28, padding: 0, marginTop: 36 }, [
        txt('p', 'Piezas sopladas a mano en un taller de Cartagena. Seis diseños, cuarenta unidades de cada uno y ningún molde.', { fontSize: 'clamp(17px,1.4vw,20px)', maxWidth: '34ch', color: 'token:muted', lineHeight: 1.5 }, { n: 'Entrada', m: [preset('rise', { trigger: 'load', delay: 1100 })] }),
        box({ display: 'flex', flexDirection: 'row', gap: 14, padding: 0, alignItems: 'center', flexWrap: 'wrap' }, [
          btn('Ver las piezas', { padding: '18px 30px', borderRadius: 999, background: 'token:accent', color: 'token:onAccent', fontWeight: 600, fontSize: 17 }, { n: 'CTA principal', fx: { magnetic: 1, cursorLabel: 'Ir' }, pr: { scale: 0.97 }, hv: { background: '#ff9446' }, e: [on('click', [{ do: 'scrollTo', target: 'vt-catalog' }])] }),
          btn('Cómo trabajamos', { padding: '18px 26px', borderRadius: 999, border: '1px solid rgba(234,241,246,.25)', fontSize: 17 }, { n: 'CTA secundaria', hv: { background: 'rgba(234,241,246,.08)' }, e: [on('click', [{ do: 'scrollTo', target: 'vt-taller' }])] })
        ], { n: 'Botones', m: [preset('rise', { trigger: 'load', delay: 1250 })] })
      ], { n: 'Fila inferior' })
    ])
  ], { n: 'Portada', p: { tag: 'section', anchor: 'inicio' }, e: [pose('hero')] });

  const manifesto = box({ position: 'relative', zIndex: 2, minHeight: '110svh', justifyContent: 'center', padding: '18vh 0' }, [
    W([txt('p', 'Soplamos a mil cien grados, enfriamos durante doce horas y rompemos sin pena lo que no devuelve la luz como debe. Lo que llega a tu mesa sobrevivió a eso.', { fontFamily: 'token:display', fontWeight: 600, fontSize: 'clamp(30px,4.4vw,64px)', lineHeight: 1.08, letterSpacing: '-.025em', maxWidth: '20ch' }, { n: 'Manifiesto', m: [preset('lightwords')] })])
  ], { n: 'Manifiesto', p: { tag: 'section' }, e: [pose('manifiesto')] });

  const step = (n: string, title: string, body: string, side: 'izq' | 'der'): T => box({ minHeight: '78svh', justifyContent: 'center', padding: '40px 0', alignItems: side === 'izq' ? 'flex-start' : 'flex-end' }, [
    box({ maxWidth: 440, padding: 28, gap: 14, borderRadius: 'token:radius', background: 'rgba(18,30,74,.55)', backdropFilter: 'blur(14px)', border: '1px solid rgba(234,241,246,.12)' }, [
      txt('span', n, { fontFamily: 'token:display', fontSize: 15, color: 'token:accent', fontWeight: 700 }, { n: 'Número' }),
      txt('h3', title, { fontFamily: 'token:display', fontSize: 'clamp(32px,3.4vw,48px)', fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1 }, { n: 'Título paso' }),
      txt('p', body, { color: 'token:muted', fontSize: 17, lineHeight: 1.55 }, { n: 'Texto paso' })
    ], { n: 'Tarjeta paso', m: [preset('rise')] })
  ], { n: `Paso ${n}`, e: [pose(side === 'izq' ? 'der' : 'izq')], mb: { alignItems: 'stretch', minHeight: '90svh', justifyContent: 'flex-end' } });

  const process = box({ position: 'relative', zIndex: 2, padding: '10vh 0' }, [
    W([
      txt('h2', 'Del horno a tu mesa, en tres tiempos', { fontFamily: 'token:display', fontSize: 'clamp(40px,5vw,76px)', fontWeight: 700, letterSpacing: '-.035em', lineHeight: 0.95, maxWidth: '14ch' }, { n: 'Título proceso', m: [preset('mask')] }),
      step('1', 'Fundir', 'Arena de sílice, ceniza de soda y vidrio reciclado del propio taller. Doce horas en el crisol hasta que la mezcla parece miel encendida.', 'izq'),
      step('2', 'Soplar', 'Dos personas por pieza: una sopla y gira la caña, la otra da forma con madera húmeda y pinzas. Ningún molde, ninguna pieza igual.', 'der'),
      step('3', 'Templar', 'La pieza descansa en el horno de recocido y baja de temperatura muy despacio. Si se apura, se quiebra semanas después en tu casa.', 'izq')
    ])
  ], { n: 'El taller', p: { tag: 'section', anchor: 'taller' }, id: 'vt-taller' });

  const card: T = box({ gap: 14, padding: 0, position: 'relative' }, [
    btn('', { position: 'relative', display: 'block', width: '100%', aspectRatio: '4/5', borderRadius: 'token:radius', overflow: 'hidden', background: 'token:surface', padding: 0 }, {
      n: 'Imagen tarjeta', p: { text: '', ariaLabel: 'Ver en 3D' }, fx: { cursorLabel: 'Ver 3D', cursorSize: 84 },
      b: { style: { background: 'radial-gradient(70% 60% at 50% 60%, {{ item.hex }}40, transparent 70%), #121E4A' } },
      e: [on('click', [{ do: 'setVar', var: 'sel', op: 'set', value: '{{ item.id }}' }, { do: 'scrollTo', target: 'vt-viewer' }])],
      c: [{ t: 'image', n: 'Arte', p: { src: '', alt: '' }, s: { width: '100%', height: '100%', objectFit: 'contain', padding: '12%', transition: 'scale .8s cubic-bezier(.23,1,.32,1)' }, hv: {}, b: { src: '{{ item.art }}', text: undefined } } as T]
    }),
    box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: 0 }, [
      box({ padding: 0, gap: 4 }, [
        txt('h3', 'Nombre', { fontFamily: 'token:display', fontSize: 22, fontWeight: 700, letterSpacing: '-.02em' }, { n: 'Nombre', b: { text: '{{ item.name }}' } }),
        txt('p', 'Precio', { color: 'token:muted', fontSize: 15 }, { n: 'Precio', b: { text: '{{ item.price | money:COP }}' } })
      ], { n: 'Datos' }),
      btn('', { width: 46, height: 46, borderRadius: 23, border: '1px solid rgba(234,241,246,.25)', display: 'grid', placeItems: 'center', flex: 'none', transition: 'background .25s, color .25s' }, {
        n: 'Añadir', p: { text: '', ariaLabel: 'Añadir a la bolsa' }, hv: { background: 'token:ink', color: 'token:bg' }, pr: { scale: 0.92 },
        e: [on('click', [{ do: 'listAdd', var: 'cart', item: { key: '{{ item.id }}-M', name: '{{ item.name }}', price: '{{ item.price }}', talla: 'M', art: '{{ item.art }}' } }, { do: 'toast', text: '{{ item.name }} está en tu bolsa' }])],
        c: [svg(ICONS.plus, { width: 18, height: 18 })]
      })
    ], { n: 'Pie tarjeta' })
  ], { n: 'Tarjeta de pieza' });

  const catalog = box({ position: 'relative', zIndex: 3, background: 'token:bg', padding: '120px 0 80px', borderTop: '1px solid rgba(234,241,246,.1)' }, [
    W([
      box({ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, padding: 0, marginBottom: 44 }, [
        txt('h2', 'Seis piezas,\ncuarenta de cada una', { fontFamily: 'token:display', fontSize: 'clamp(40px,5vw,76px)', fontWeight: 700, letterSpacing: '-.035em', lineHeight: 0.95 }, { n: 'Título catálogo', m: [preset('words')] }),
        box({ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 0 }, [chip('Todo', 'filtro', 'todo'), chip('Jarrones', 'filtro', 'jarrones'), chip('Lámparas', 'filtro', 'lámparas'), chip('Mesa', 'filtro', 'mesa')], { n: 'Filtros', p: { tag: 'div', ariaLabel: 'Filtrar piezas' } })
      ], { n: 'Cabecera catálogo' }),
      { t: 'repeat', n: 'Catálogo', p: { tag: 'ul', collection: 'piezas', filterVar: 'filtro', filterField: 'cat' }, s: { display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 28 }, tb: { gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }, mb: { gridTemplateColumns: '1fr', gap: 36 }, c: [card], m: [preset('cascade', { stagger: 70 })] }
    ])
  ], { n: 'Piezas', p: { tag: 'section', anchor: 'piezas' }, id: 'vt-catalog', e: [pose('fuera')] });

  const sizes: [string, string, string][] = [['S', '1', 'Pequeño'], ['M', '1.35', 'Mediano'], ['L', '1.8', 'Grande']];
  const viewer = box({ position: 'relative', zIndex: 3, background: 'linear-gradient(180deg, token:bg, #0E1A44)', padding: '100px 0' }, [
    W([
      box({ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(320px,.8fr)', gap: 'clamp(20px,4vw,64px)', alignItems: 'center', padding: 0 }, [
        { t: 'scene3d', n: 'Visor 3D', s: { width: '100%', height: 'min(72vh,680px)', borderRadius: 28, background: 'radial-gradient(60% 60% at 50% 55%, rgba(127,209,199,.16), transparent 70%)' }, mb: { height: '52vh' },
          p: { scene: { ...defaultScene(), primitive: 'decanter', material: 'glass', color: '#FFB25E', accent: '#c9a24d', liquid: null, environment: 'studio', autoRotate: 0.35, drag: true, pointer: false, float: true, fov: 28, poses: [{ id: 'v', name: 'Vista', x: 0, y: 0, scale: 1.05, rx: 8, ry: 0, rz: 0 }], pose: 'v' } },
          fx: { cursorLabel: 'Girar', cursorSize: 84 },
          b: { scene: { primitive: '{{ sel | from:piezas,shape3d }}', color: '{{ sel | from:piezas,hex }}' } } } as T,
        box({ gap: 18, padding: 0 }, [
          txt('p', 'Pieza seleccionada', { color: 'token:muted', fontSize: 15 }, { n: 'Etiqueta' }),
          txt('h2', 'Decantador Marea', { fontFamily: 'token:display', fontSize: 'clamp(36px,3.6vw,56px)', fontWeight: 700, letterSpacing: '-.035em', lineHeight: 0.95 }, { n: 'Nombre visor', b: { text: '{{ sel | from:piezas,name }}' } }),
          txt('p', '', { color: 'token:muted', fontSize: 17, lineHeight: 1.55, maxWidth: '40ch' }, { n: 'Descripción visor', b: { text: '{{ sel | from:piezas,desc }}' } }),
          box({ gap: 10, padding: 0, paddingTop: 16, borderTop: '1px solid rgba(234,241,246,.14)' }, [
            txt('p', 'Tamaño', { fontSize: 14, color: 'token:muted' }, { n: 'Etiqueta tamaño' }),
            box({ display: 'flex', flexDirection: 'row', gap: 8, padding: 0, flexWrap: 'wrap' }, sizes.map(([k, f, l]) => chip(l, 'talla', k, [{ do: 'setVar', var: 'factor', op: 'set', value: f }])), { n: 'Tallas' })
          ], { n: 'Variantes' }),
          box({ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 0, paddingTop: 8, flexWrap: 'wrap' }, [
            txt('p', '', { fontFamily: 'token:display', fontSize: 38, fontWeight: 700, letterSpacing: '-.02em' }, { n: 'Precio visor', b: { text: '{{ sel | from:piezas,price | mul:factor | money:COP }}' } }),
            btn('Añadir a la bolsa', { padding: '16px 26px', borderRadius: 999, background: 'token:accent', color: 'token:onAccent', fontWeight: 600 }, { n: 'Añadir visor', fx: { magnetic: 0.6 }, hv: { background: '#ff9446' }, pr: { scale: 0.97 },
              e: [on('click', [{ do: 'listAdd', var: 'cart', item: { key: '{{ sel }}-{{ talla }}', name: '{{ sel | from:piezas,name }}', talla: '{{ talla }}', price: '{{ sel | from:piezas,price | mul:factor }}', art: '{{ sel | from:piezas,art }}' } }, { do: 'setVar', var: 'cartOpen', op: 'set', value: 'true' }])] })
          ], { n: 'Compra' }),
          txt('p', 'Arrastra la pieza para girarla. Envío asegurado contra roturas a todo el país.', { color: 'token:muted', fontSize: 14 }, { n: 'Nota' })
        ], { n: 'Panel visor' })
      ], { n: 'Rejilla visor', mb: { gridTemplateColumns: '1fr' } })
    ])
  ], { n: 'Visor', p: { tag: 'section' }, id: 'vt-viewer' });

  const visit = box({ position: 'relative', zIndex: 3, background: 'token:ink', color: 'token:bg', padding: '110px 0 40px' }, [
    W([
      box({ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 32, padding: 0, paddingBottom: 80 }, [
        box({ padding: 0, gap: 10 }, [txt('h3', 'El taller', { fontFamily: 'token:display', fontSize: 24, fontWeight: 700 }), txt('p', 'Calle del Arsenal 24, Getsemaní, Cartagena. Puedes ver soplar de jueves a sábado, de 9 a. m. a 1 p. m.', { opacity: 0.75 })], { n: 'Dirección' }),
        box({ padding: 0, gap: 10 }, [txt('h3', 'Envíos', { fontFamily: 'token:display', fontSize: 24, fontWeight: 700 }), txt('p', 'Embalaje en cartón de panal y seguro contra roturas. Si algo llega roto, soplamos otro.', { opacity: 0.75 })], { n: 'Envíos' }),
        box({ padding: 0, gap: 10 }, [txt('h3', 'Encargos', { fontFamily: 'token:display', fontSize: 24, fontWeight: 700 }), txt('p', 'Hacemos series para restaurantes y hoteles desde doce piezas. Escríbenos con una foto o un dibujo.', { opacity: 0.75 })], { n: 'Encargos' })
      ], { n: 'Información', tb: { gridTemplateColumns: '1fr' }, m: [preset('cascade')] }),
      txt('p', 'Vitrea', { fontFamily: 'token:display', fontWeight: 800, fontSize: 'clamp(90px,24vw,360px)', lineHeight: 0.8, letterSpacing: '-.06em', textAlign: 'center' }, { n: 'Marca gigante', m: [preset('scrollzoom', { from: { scale: 0.86, opacity: 0.2 }, to: { scale: 1, opacity: 1 } })] }),
      box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: 0, paddingTop: 28, fontSize: 14, opacity: 0.6 }, [txt('span', 'Vitrea es una marca ficticia creada como demostración de REDPOLL.'), txt('span', 'Hecho a mano, sin moldes.')], { n: 'Legal' })
    ])
  ], { n: 'Visítanos', p: { tag: 'footer', anchor: 'visita' } });

  const line: T = box({ display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: 14, alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(234,241,246,.12)' }, [
    { t: 'image', n: 'Miniatura', p: { src: '', alt: '' }, s: { width: 64, height: 80, objectFit: 'contain', background: '#121E4A', borderRadius: 10, padding: 6 }, b: { src: '{{ item.art }}' } } as T,
    box({ gap: 6, padding: 0 }, [
      txt('p', '', { fontFamily: 'token:display', fontWeight: 700, fontSize: 17 }, { n: 'Nombre línea', b: { text: '{{ item.name }}' } }),
      txt('p', '', { fontSize: 13, color: 'token:muted' }, { n: 'Talla línea', b: { text: 'Tamaño {{ item.talla }}' } }),
      box({ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', border: '1px solid rgba(234,241,246,.2)', borderRadius: 999, padding: 0, alignSelf: 'flex-start' }, [
        btn('', { width: 36, height: 36, display: 'grid', placeItems: 'center' }, { n: 'Menos', p: { text: '', ariaLabel: 'Quitar una unidad' }, e: [on('click', [{ do: 'listQty', var: 'cart', key: '{{ item.key }}', by: -1 }])], c: [svg(ICONS.minus, { width: 14, height: 14 })] }),
        txt('span', '', { minWidth: 20, textAlign: 'center', fontSize: 14 }, { n: 'Cantidad', b: { text: '{{ item.qty }}' } }),
        btn('', { width: 36, height: 36, display: 'grid', placeItems: 'center' }, { n: 'Más', p: { text: '', ariaLabel: 'Añadir una unidad' }, e: [on('click', [{ do: 'listQty', var: 'cart', key: '{{ item.key }}', by: 1 }])], c: [svg(ICONS.plus, { width: 14, height: 14 })] })
      ], { n: 'Cantidad' })
    ], { n: 'Detalle línea' }),
    txt('p', '', { fontSize: 15, alignSelf: 'flex-start' }, { n: 'Subtotal línea', b: { text: '{{ item.price * item.qty | money:COP }}' } })
  ], { n: 'Línea de bolsa' });

  const drawer = box({ position: 'fixed', inset: 0, zIndex: 80, pointerEvents: 'none', padding: 0 }, [
    btn('', { position: 'absolute', inset: 0, background: 'rgba(3,6,20,.6)', opacity: 0, transition: 'opacity .35s', cursor: 'default' }, { n: 'Velo', p: { text: '', ariaLabel: 'Cerrar la bolsa' }, st: { open: { opacity: 1, pointerEvents: 'auto' } }, b: { states: [{ state: 'open', when: [when('cartOpen', 'truthy')] }] }, e: [on('click', [{ do: 'setVar', var: 'cartOpen', op: 'set', value: 'false' }])] }),
    box({ position: 'absolute', top: 0, right: 0, bottom: 0, width: 'min(440px,100%)', background: '#0D1740', borderLeft: '1px solid rgba(234,241,246,.12)', padding: 0, gap: 0, translate: '102% 0', transition: 'translate .55s cubic-bezier(.23,1,.32,1)', pointerEvents: 'auto' }, [
      box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid rgba(234,241,246,.12)' }, [
        txt('h2', 'Tu bolsa', { fontFamily: 'token:display', fontSize: 28, fontWeight: 700 }),
        btn('', { width: 44, height: 44, borderRadius: 22, display: 'grid', placeItems: 'center' }, { n: 'Cerrar', p: { text: '', ariaLabel: 'Cerrar la bolsa' }, hv: { background: 'rgba(234,241,246,.1)' }, e: [on('click', [{ do: 'setVar', var: 'cartOpen', op: 'set', value: 'false' }])], c: [svg(ICONS.close, { width: 18, height: 18 })] })
      ], { n: 'Cabecera bolsa' }),
      box({ flex: 1, overflow: 'auto', padding: '4px 24px', gap: 0 }, [
        txt('p', 'Tu bolsa está vacía. Elige una pieza del catálogo y quedará aquí aunque cierres la página.', { color: 'token:muted', padding: '32px 0' }, { n: 'Vacía', b: { visible: [when('cart', 'falsy')] } }),
        { t: 'repeat', n: 'Líneas', p: { tag: 'div', collection: 'var:cart' }, s: { display: 'flex', flexDirection: 'column' }, c: [line] }
      ], { n: 'Contenido bolsa' }),
      { t: 'box', n: 'Pago', p: { tag: 'form' }, s: { padding: '18px 24px 24px', borderTop: '1px solid rgba(234,241,246,.12)', display: 'grid', gap: 12 }, b: { visible: [when('cart', 'truthy')] },
        e: [on('submit', [{ do: 'saveForm', var: 'pedidos' }, { do: 'listClear', var: 'cart' }, { do: 'setVar', var: 'cartOpen', op: 'set', value: 'false' }, { do: 'toast', text: 'Pedido de prueba recibido. No se cobró nada.' }, { do: 'resetForm' }])],
        c: [
          box({ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', padding: 0, fontSize: 18 }, [txt('span', 'Subtotal'), txt('strong', '', { fontWeight: 600 }, { n: 'Total', b: { text: '{{ cart.total | money:COP }}' } })], { n: 'Subtotal' }),
          { t: 'input', n: 'Correo', p: { inputType: 'email', name: 'correo', label: 'Correo para el pedido', placeholder: 'nombre@correo.com', required: true }, s: {} } as T,
          btn('Confirmar pedido de prueba', { padding: '16px', borderRadius: 999, background: 'token:accent', color: 'token:onAccent', fontWeight: 600, textAlign: 'center' }, { n: 'Confirmar', p: { text: 'Confirmar pedido de prueba', tag: 'submit' }, hv: { background: '#ff9446' } }),
          txt('p', 'Demostración: no se cobra ni se envía nada.', { fontSize: 13, color: 'token:muted', textAlign: 'center' })
        ] } as T
    ], { n: 'Panel bolsa', st: { open: { translate: '0 0' } }, b: { states: [{ state: 'open', when: [when('cartOpen', 'truthy')] }] }, p: { tag: 'aside', ariaLabel: 'Tu bolsa' }, e: [on('keyEsc', [{ do: 'setVar', var: 'cartOpen', op: 'set', value: 'false' }])] })
  ], { n: 'Bolsa' });

  const root: T = box({ display: 'block', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body', minHeight: '100vh', padding: 0, overflowX: 'clip' }, [
    { ...box({ position: 'fixed', inset: 0, zIndex: 0, padding: 0, background: 'radial-gradient(60% 55% at 72% 38%, #1d3a8a 0%, rgba(29,58,138,0) 65%), radial-gradient(50% 50% at 8% 95%, #3a1a10 0%, rgba(58,26,16,0) 70%)' }), n: 'Fondo' },
    floatScene, nav, hero, manifesto, process, catalog, viewer, visit, drawer
  ], { n: 'Página', p: { tag: 'main' } });

  s.pages = [page('Inicio', 'inicio', root, { title: 'Vitrea — vidrio soplado a mano' })];
  return s;
}
