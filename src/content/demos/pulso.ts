import type { Site } from '../../model/types';
import { newSite, defaultScene } from '../../model/core';
import { page, box, txt, btn, svg, on, when, type T } from '../build';
import { preset } from '../presets';
import { ICONS } from '../art';

/* Demo de agencia: tipografía cinética, marquesina, cursor con etiquetas, tarjetas
   con inclinación 3D, tarjetas apiladas con sticky, acordeón, carrusel con snap,
   menú a pantalla completa, modal de proyecto alimentado por una colección. */

const PROJECTS = [
  { id: 'brisa', name: 'Brisa', kind: 'Identidad y empaque', year: '2026', c1: '#FF4D8D', c2: '#FFB4D2', desc: 'Una marca de agua mineral de Santander que necesitaba dejar de parecer farmacia. Rediseñamos botella, etiqueta y tono de voz alrededor de una sola idea: el agua también tiene clima.' },
  { id: 'ruta', name: 'Ruta 40', kind: 'Producto digital', year: '2026', c1: '#4D5BFF', c2: '#B6BDFF', desc: 'App de rutas en bici para Medellín. Diseñamos un mapa que prioriza pendientes y sombra, no solo distancia, y un sistema de íconos que se lee a pleno sol.' },
  { id: 'fogon', name: 'Fogón', kind: 'Campaña y motion', year: '2025', c1: '#FF8A3D', c2: '#FFD0A8', desc: 'Lanzamiento de una cadena de cocina de leña. Treinta piezas animadas, una tipografía hecha con brasas reales escaneadas y una canción de doce segundos.' },
  { id: 'nodo', name: 'Nodo', kind: 'Web y 3D', year: '2025', c1: '#1FC7A8', c2: '#A8F0E2', desc: 'Sitio para un laboratorio de biomateriales. Cada material se puede girar en 3D y comparar en peso, flexibilidad y huella de carbono.' }
];

export function pulso(): Site {
  const s = newSite('Pulso — estudio creativo');
  s.tokens.colors = [
    { id: 'bg', name: 'Lavanda', value: '#DCD6F7' },
    { id: 'surface', name: 'Lavanda oscura', value: '#C9C1F0' },
    { id: 'ink', name: 'Violeta noche', value: '#1A1240' },
    { id: 'muted', name: 'Violeta suave', value: '#5A4F86' },
    { id: 'accent', name: 'Chicle', value: '#FF4D8D' },
    { id: 'onAccent', name: 'Sobre chicle', value: '#1A1240' },
    { id: 'paper', name: 'Papel', value: '#F7F4FF' }
  ];
  s.tokens.fonts = [{ id: 'display', name: 'Títulos', family: 'Unbounded Variable' }, { id: 'body', name: 'Texto', family: 'Space Grotesk Variable' }];
  s.tokens.radius = 28;
  s.vars = [
    { name: 'menu', type: 'bool', initial: 'false' },
    { name: 'proyecto', type: 'text', initial: 'brisa' },
    { name: 'modal', type: 'bool', initial: 'false' },
    { name: 'mensajes', type: 'list', initial: '[]' }
  ];
  s.collections = [{ id: 'proyectos', name: 'Proyectos', fields: ['id', 'name', 'kind', 'year', 'c1', 'c2', 'desc'], items: PROJECTS }];
  s.settings.cursor = { enabled: true, size: 18, color: '#FF4D8D', blend: 'normal', ring: false };

  const pad = { paddingLeft: 'clamp(20px,4.5vw,72px)', paddingRight: 'clamp(20px,4.5vw,72px)' };
  const H = (tag: string, t: string, st: any = {}, o: Partial<T> = {}) => txt(tag, t, { fontFamily: 'token:display', fontWeight: 700, letterSpacing: '-.04em', lineHeight: 0.92, ...st }, o);

  const header = box({ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', ...pad, mixBlendMode: 'normal' }, [
    H('span', 'pulso°', { fontSize: 26, letterSpacing: '-.05em' }, { n: 'Logo', p: { tag: 'span', text: 'pulso°', href: '#top' } }),
    box({ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 0 }, [
      btn('Escríbenos', { padding: '12px 20px', borderRadius: 999, background: 'token:ink', color: 'token:paper', fontWeight: 500 }, { n: 'Contacto', fx: { magnetic: 0.8 }, mb: { display: 'none' }, e: [on('click', [{ do: 'scrollTo', target: 'pl-contact' }])] }),
      btn('', { width: 48, height: 48, borderRadius: 24, background: 'token:accent', color: 'token:ink', display: 'grid', placeItems: 'center' }, { n: 'Abrir menú', p: { text: '', ariaLabel: 'Abrir menú' }, fx: { magnetic: 1 }, pr: { scale: 0.92 }, e: [on('click', [{ do: 'setVar', var: 'menu', op: 'toggle' }])], c: [svg(ICONS.menu, { width: 20, height: 20 })] })
    ], { n: 'Acciones' })
  ], { n: 'Cabecera', p: { tag: 'header' } });

  const menuLink = (t: string, target: string): T => H('a', t, { fontSize: 'clamp(44px,8vw,110px)', color: 'token:paper', padding: '4px 0', transition: 'color .3s, padding-left .45s cubic-bezier(.23,1,.32,1)' }, { n: `Menú ${t}`, p: { tag: 'span', text: t, href: '#' + target }, hv: { color: 'token:accent', paddingLeft: 24 }, e: [on('click', [{ do: 'setVar', var: 'menu', op: 'set', value: 'false' }])] });
  const menu = box({ position: 'fixed', inset: 0, zIndex: 55, background: 'token:ink', justifyContent: 'center', padding: '100px 0 40px', ...pad, gap: 0, clipPath: 'circle(0% at calc(100% - 60px) 42px)', transition: 'clip-path .8s cubic-bezier(.77,0,.18,1)', pointerEvents: 'none' }, [
    menuLink('Trabajo', 'trabajo'), menuLink('Proceso', 'proceso'), menuLink('Servicios', 'servicios'), menuLink('Contacto', 'contacto'),
    txt('p', 'Medellín · trabajamos con equipos de todo el continente', { color: 'token:surface', marginTop: 40, fontSize: 16 })
  ], { n: 'Menú completo', st: { open: { clipPath: 'circle(150% at calc(100% - 60px) 42px)', pointerEvents: 'auto' } }, b: { states: [{ state: 'open', when: [when('menu', 'truthy')] }] }, e: [on('keyEsc', [{ do: 'setVar', var: 'menu', op: 'set', value: 'false' }])], p: { tag: 'nav', ariaLabel: 'Menú' } });

  const badge = svg(`<svg viewBox="0 0 200 200"><defs><path id="c" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0"/></defs><text font-family="Space Grotesk Variable, sans-serif" font-size="17"  fill="currentColor"><textPath href="#c" textLength="482" lengthAdjust="spacing">AGENDA ABIERTA PARA 2027 ✺ </textPath></text><circle cx="100" cy="100" r="34" fill="#FF4D8D"/></svg>`, { width: 150, height: 150, color: 'token:ink' }, { n: 'Sello giratorio', m: [preset('spin', { duration: 16000 })], mb: { width: 104, height: 104 } });

  const hero = box({ minHeight: '100svh', justifyContent: 'flex-end', padding: '130px 0 48px', ...pad, position: 'relative', overflow: 'hidden' }, [
    { t: 'scene3d', n: 'Nudo 3D', s: { position: 'absolute', right: '-4%', top: '6%', width: 'min(58vw,760px)', height: 'min(58vw,760px)', zIndex: 0 }, mb: { width: '100vw', height: '100vw', right: '-20%', top: '10%', opacity: 0.85 },
      p: { scene: { ...defaultScene(), primitive: 'knot', material: 'gloss', color: '#FF4D8D', accent: '#ffffff', liquid: null, environment: 'cool', autoRotate: 0.4, drag: false, pointer: true, float: true, fov: 30, poses: [{ id: 'a', name: 'Inicio', x: 0, y: 0, scale: 1, rx: 20, ry: 0, rz: 10 }], pose: 'a', fallback: 'radial-gradient(50% 50% at 50% 50%, #FF4D8D, transparent 70%)' } },
      m: [preset('scrollzoom', { from: { scale: 1, y: 0 }, to: { scale: 0.7, y: 160 }, scroll: { start: 50, end: 100, source: 'parent' } })] } as T,
    box({ position: 'relative', zIndex: 1, gap: 0, padding: 0 }, [
      H('h1', 'Diseñamos', { fontSize: 'clamp(54px,11.5vw,190px)' }, { n: 'Línea 1', m: [preset('chars', { delay: 200 })] }),
      H('p', 'marcas que', { fontSize: 'clamp(54px,11.5vw,190px)', paddingLeft: '12vw' }, { n: 'Línea 2', m: [preset('chars', { delay: 450 })], mb: { paddingLeft: 0 } }),
      H('p', 'se mueven.', { fontSize: 'clamp(54px,11.5vw,190px)', color: 'token:accent', WebkitTextStroke: '0px' }, { n: 'Línea 3', m: [preset('chars', { delay: 700 })] })
    ], { n: 'Titular', p: { tag: 'div' } }),
    box({ position: 'relative', zIndex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, padding: 0, marginTop: 40 }, [
      txt('p', 'Estudio de identidad, producto digital y animación. Doce personas, un taller en Laureles y la costumbre de prototipar todo antes de presentarlo.', { maxWidth: '40ch', fontSize: 'clamp(17px,1.3vw,20px)', lineHeight: 1.45, color: 'token:muted' }, { n: 'Entrada', m: [preset('rise', { trigger: 'load', delay: 1300 })] }),
      badge
    ], { n: 'Pie portada' })
  ], { n: 'Portada', p: { tag: 'section', anchor: 'top' } });

  const words = ['Identidad', 'Producto digital', 'Motion', 'Web 3D', 'Dirección de arte', 'Empaque'];
  const runRow = (): T => box({ flexDirection: 'row', gap: 0, padding: 0, flex: 'none', alignItems: 'center' }, words.flatMap(w => [H('span', w, { fontSize: 'clamp(36px,5vw,72px)', padding: '0 28px', whiteSpace: 'nowrap', fontWeight: 600 }), svg(ICONS.spark, { width: 28, height: 28, color: 'token:accent', flex: 'none' })]), { n: 'Fila' });
  const marquee = box({ background: 'token:ink', color: 'token:paper', padding: '28px 0', overflow: 'hidden', rotate: -2, margin: '40px -20px', position: 'relative', zIndex: 2 }, [
    box({ flexDirection: 'row', width: 'max-content', padding: 0, gap: 0 }, [runRow(), runRow()], { n: 'Cinta', m: [preset('marquee', { duration: 22000 })] })
  ], { n: 'Marquesina', p: { tag: 'div', ariaLabel: 'Servicios' } });

  const pcard: T = btn('', { position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minHeight: 'clamp(340px,42vw,560px)', borderRadius: 'token:radius', padding: 28, overflow: 'hidden', textAlign: 'left', color: 'token:ink', transition: 'transform .5s cubic-bezier(.23,1,.32,1)' }, {
    n: 'Tarjeta proyecto', p: { text: '', ariaLabel: 'Abrir proyecto' }, fx: { tilt: 10, cursorLabel: 'Abrir', cursorSize: 90 },
    b: { style: { background: 'radial-gradient(80% 70% at 70% 20%, {{ item.c2 }}, {{ item.c1 }})' } },
    e: [on('click', [{ do: 'setVar', var: 'proyecto', op: 'set', value: '{{ item.id }}' }, { do: 'setVar', var: 'modal', op: 'set', value: 'true' }])],
    c: [
      svg('<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="100" cy="100" r="40" fill="currentColor" opacity=".9"/><path d="M30 100h140M100 30v140" stroke="currentColor" stroke-width="1.2"/></svg>', { position: 'absolute', top: 24, right: 24, width: '42%', height: 'auto', aspectRatio: '1', color: 'token:ink', opacity: 0.85 }, { n: 'Motivo', m: [preset('spin', { duration: 30000 })] }),
      txt('p', '', { fontSize: 15, opacity: 0.75 }, { n: 'Tipo', b: { text: '{{ item.kind }} · {{ item.year }}' } }),
      H('h3', '', { fontSize: 'clamp(40px,5vw,76px)' }, { n: 'Nombre', b: { text: '{{ item.name }}' } })
    ]
  });

  const work = box({ padding: '120px 0 60px', ...pad, gap: 40 }, [
    box({ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, padding: 0 }, [
      H('h2', 'Trabajo\nreciente', { fontSize: 'clamp(46px,7vw,110px)' }, { n: 'Título trabajo', m: [preset('words')] }),
      txt('p', 'Cuatro proyectos de este año. Toca uno para ver qué hicimos y por qué.', { maxWidth: '32ch', color: 'token:muted', fontSize: 18 })
    ], { n: 'Cabecera trabajo' }),
    { t: 'repeat', n: 'Proyectos', p: { tag: 'ul', collection: 'proyectos' }, s: { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 24, perspective: '1200px' }, mb: { gridTemplateColumns: '1fr' }, c: [pcard], m: [preset('cascade', { stagger: 110, from: { opacity: 0, y: 60, rotateX: 18 }, to: { opacity: 1, y: 0, rotateX: 0 } })] }
  ], { n: 'Trabajo', p: { tag: 'section', anchor: 'trabajo' } });

  const stepCard = (i: number, title: string, body: string, bg: string, color: string): T => box({ position: 'sticky', top: 110 + i * 26, minHeight: '62vh', borderRadius: 'token:radius', background: bg, color, padding: 'clamp(28px,4vw,56px)', justifyContent: 'space-between', gap: 24, boxShadow: '0 -20px 60px -30px rgba(26,18,64,.5)' }, [
    box({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 0, gap: 20 }, [
      H('span', String(i + 1).padStart(2, '0'), { fontSize: 'clamp(70px,10vw,160px)', opacity: 0.9 }),
      txt('p', ['Una semana', 'Dos a tres semanas', 'Cuatro a ocho semanas', 'Siempre'][i], { fontSize: 15, padding: '8px 14px', border: '1px solid currentColor', borderRadius: 999, whiteSpace: 'nowrap' }, { n: 'Duración' })
    ], { n: 'Cabecera paso' }),
    box({ padding: 0, gap: 12, maxWidth: 680 }, [H('h3', title, { fontSize: 'clamp(32px,4vw,60px)' }), txt('p', body, { fontSize: 'clamp(17px,1.4vw,21px)', lineHeight: 1.5 })], { n: 'Texto paso' })
  ], { n: `Paso ${i + 1}`, mb: { top: 90 + i * 16, minHeight: '70vh' } });

  const process = box({ padding: '80px 0 120px', ...pad, gap: 28 }, [
    H('h2', 'Cómo trabajamos', { fontSize: 'clamp(46px,7vw,110px)', marginBottom: 20 }, { n: 'Título proceso', m: [preset('mask')] }),
    stepCard(0, 'Escuchar antes de dibujar', 'Entrevistas con tu equipo y con tus clientes. Salimos con un documento de una página que todos firman.', '#1A1240', '#F7F4FF'),
    stepCard(1, 'Explorar en voz alta', 'Tres direcciones visuales, prototipadas y animadas. Nada de presentaciones estáticas: lo ves moverse desde el primer día.', '#FF4D8D', '#1A1240'),
    stepCard(2, 'Construir el sistema', 'Logotipo, tipografía, color, movimiento y componentes listos para tu equipo de producto, con documentación viva.', '#F7F4FF', '#1A1240'),
    stepCard(3, 'Quedarnos cerca', 'Revisamos lo que sale al mundo durante seis meses. Las marcas se rompen en el uso, no en la entrega.', '#4D5BFF', '#F7F4FF')
  ], { n: 'Proceso', p: { tag: 'section', anchor: 'proceso' } });

  const acc = (id: string, title: string, body: string): T => box({ borderTop: '1.5px solid token:ink', padding: 0, gap: 0 }, [
    btn('', { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '26px 0', gap: 16, textAlign: 'left' }, {
      n: 'Encabezado', p: { text: '', ariaLabel: title },
      e: [on('click', [{ do: 'state', target: id + '-c', state: 'open', mode: 'toggle' }, { do: 'state', target: id + '-i', state: 'open', mode: 'toggle' }])],
      c: [H('span', title, { fontSize: 'clamp(26px,3.4vw,48px)', fontWeight: 600 }), { ...svg(ICONS.plus, { width: 34, height: 34, flex: 'none', transition: 'rotate .45s cubic-bezier(.23,1,.32,1)' }), id: id + '-i', n: 'Ícono', st: { open: { rotate: 45 } } }]
    }),
    box({ display: 'grid', gridTemplateRows: '0fr', transition: 'grid-template-rows .55s cubic-bezier(.23,1,.32,1)', padding: 0 }, [
      box({ overflow: 'hidden', padding: 0 }, [txt('p', body, { maxWidth: '60ch', fontSize: 18, lineHeight: 1.55, color: 'token:muted', paddingBottom: 28 })], { n: 'Recorte' })
    ], { id: id + '-c', n: 'Contenido', st: { open: { gridTemplateRows: '1fr' } } })
  ], { n: `Servicio ${title}` });

  const services = box({ background: 'token:paper', padding: '120px 0', ...pad, gap: 36, borderRadius: '40px 40px 0 0' }, [
    H('h2', 'Lo que hacemos', { fontSize: 'clamp(46px,7vw,110px)' }, { n: 'Título servicios', m: [preset('mask')] }),
    box({ padding: 0, gap: 0, borderBottom: '1.5px solid token:ink' }, [
      acc('sv1', 'Identidad de marca', 'Nombre, logotipo, tipografía, color, tono de voz y un sistema de movimiento. Entregamos un manual vivo en la web, no un PDF que nadie abre.'),
      acc('sv2', 'Producto digital', 'Investigación, arquitectura de información, prototipos navegables y diseño de interfaz listo para desarrollo, con componentes y estados.'),
      acc('sv3', 'Motion y 3D', 'Animación de marca, piezas para redes, renders de producto y escenas 3D interactivas para la web.'),
      acc('sv4', 'Sitios web', 'Sitios editoriales y de producto con interacciones a medida. Los entregamos en REDPOLL para que tu equipo los siga editando.')
    ], { n: 'Acordeón' })
  ], { n: 'Servicios', p: { tag: 'section', anchor: 'servicios' } });

  const quote = (q: string, who: string, role: string, bg: string): T => box({ flex: '0 0 min(560px,86vw)', scrollSnapAlign: 'start', background: bg, borderRadius: 'token:radius', padding: 36, gap: 32, justifyContent: 'space-between', minHeight: 320 }, [
    txt('p', `“${q}”`, { fontSize: 'clamp(20px,1.8vw,26px)', lineHeight: 1.35, fontWeight: 500 }), box({ padding: 0, gap: 2 }, [txt('p', who, { fontWeight: 700 }), txt('p', role, { opacity: 0.7, fontSize: 15 })], { n: 'Autor' })
  ], { n: 'Testimonio' });
  const voices = box({ background: 'token:paper', padding: '40px 0 120px', gap: 28 }, [
    box({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', padding: 0, ...pad, gap: 20, flexWrap: 'wrap' }, [
      H('h2', 'Lo que dicen', { fontSize: 'clamp(40px,5vw,76px)' }),
      box({ flexDirection: 'row', gap: 10, padding: 0 }, [
        btn('', { width: 56, height: 56, borderRadius: 28, border: '1.5px solid token:ink', display: 'grid', placeItems: 'center' }, { n: 'Anterior', p: { text: '', ariaLabel: 'Anterior' }, hv: { background: 'token:ink', color: 'token:paper' }, e: [on('click', [{ do: 'scrollBy', target: 'pl-track', amount: -0.8 }])], c: [svg(ICONS.arrowL, { width: 22, height: 22 })] }),
        btn('', { width: 56, height: 56, borderRadius: 28, border: '1.5px solid token:ink', display: 'grid', placeItems: 'center' }, { n: 'Siguiente', p: { text: '', ariaLabel: 'Siguiente' }, hv: { background: 'token:ink', color: 'token:paper' }, e: [on('click', [{ do: 'scrollBy', target: 'pl-track', amount: 0.8 }])], c: [svg(ICONS.arrow, { width: 22, height: 22 })] })
      ], { n: 'Controles' })
    ], { n: 'Cabecera testimonios' }),
    box({ flexDirection: 'row', gap: 20, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '0 0 12px', ...pad, scrollPaddingLeft: 'clamp(20px,4.5vw,72px)', scrollbarWidth: 'none' }, [
      quote('Nos entregaron una marca que nuestro equipo entendió en una tarde y que seguimos usando sin pedir ayuda.', 'Laura Gómez', 'Directora, Brisa', '#FFB4D2'),
      quote('El prototipo animado de la primera semana nos ahorró dos meses de discusiones internas.', 'Andrés Restrepo', 'Producto, Ruta 40', '#B6BDFF'),
      quote('Les pedimos un logo y nos ayudaron a entender qué vendíamos. Eso no estaba en la cotización.', 'Mariana Ortiz', 'Fundadora, Fogón', '#FFD0A8'),
      quote('Por fin un sitio que el equipo de ciencia puede actualizar sin llamar a nadie.', 'Jorge Patiño', 'Comunicaciones, Nodo', '#A8F0E2')
    ], { id: 'pl-track', n: 'Carrusel', p: { tag: 'div', ariaLabel: 'Testimonios' } }),
    txt('p', 'Testimonios de demostración.', { ...pad, fontSize: 14, color: 'token:muted' })
  ], { n: 'Testimonios', p: { tag: 'section' } });

  const field = (n: string, label: string, type: any, extra: any = {}): T => ({ t: 'input', n: label, p: { inputType: type, name: n, label, required: true, ...extra }, s: {} });
  const contact = box({ background: 'token:ink', color: 'token:paper', padding: '120px 0 40px', ...pad, gap: 56 }, [
    box({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(320px,480px)', gap: 'clamp(28px,5vw,80px)', alignItems: 'start', padding: 0 }, [
      box({ padding: 0, gap: 28 }, [
        H('h2', '¿Hablamos?', { fontSize: 'clamp(60px,10vw,170px)', color: 'token:accent' }, { n: 'Título contacto', m: [preset('chars')] }),
        txt('p', 'Cuéntanos qué quieres construir. Respondemos en dos días hábiles con preguntas, no con una cotización genérica.', { maxWidth: '40ch', fontSize: 19, lineHeight: 1.5, opacity: 0.8 }),
        btn('hola@pulso.estudio', { alignSelf: 'flex-start', padding: '22px 34px', borderRadius: 999, background: 'token:accent', color: 'token:ink', fontWeight: 600, fontSize: 19 }, { n: 'Correo', fx: { magnetic: 1, cursorLabel: 'Copiar' }, e: [on('click', [{ do: 'copy', text: 'hola@pulso.estudio' }])] })
      ], { n: 'Columna mensaje' }),
      { t: 'box', n: 'Formulario', p: { tag: 'form' }, s: { display: 'grid', gap: 14, background: 'rgba(247,244,255,.06)', padding: 28, borderRadius: 'token:radius', border: '1px solid rgba(247,244,255,.15)' },
        e: [on('submit', [{ do: 'saveForm', var: 'mensajes' }, { do: 'toast', text: 'Mensaje recibido. Te escribimos pronto.' }, { do: 'resetForm' }])],
        c: [field('nombre', 'Tu nombre', 'text'), field('correo', 'Correo', 'email'), field('presupuesto', 'Presupuesto aproximado', 'select', { options: 'menos|Menos de 30 millones\nmedio|Entre 30 y 80 millones\nalto|Más de 80 millones' }), field('mensaje', 'Qué quieres construir', 'textarea'),
          btn('Enviar mensaje', { padding: 18, borderRadius: 999, background: 'token:paper', color: 'token:ink', fontWeight: 600, textAlign: 'center' }, { n: 'Enviar', p: { text: 'Enviar mensaje', tag: 'submit' }, hv: { background: 'token:accent' } })] } as T
    ], { n: 'Rejilla contacto', tb: { gridTemplateColumns: '1fr' } }),
    box({ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: 0, paddingTop: 28, borderTop: '1px solid rgba(247,244,255,.15)', fontSize: 14, opacity: 0.6 }, [txt('span', 'Pulso es un estudio ficticio creado como demostración de REDPOLL.'), txt('span', 'Laureles, Medellín')], { n: 'Legal' })
  ], { n: 'Contacto', p: { tag: 'footer', anchor: 'contacto' }, id: 'pl-contact' });

  const modal = box({ position: 'fixed', inset: 0, zIndex: 90, padding: 0, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }, [
    btn('', { position: 'absolute', inset: 0, background: 'rgba(26,18,64,.7)', backdropFilter: 'blur(6px)', opacity: 0, transition: 'opacity .35s' }, { n: 'Velo', p: { text: '', ariaLabel: 'Cerrar' }, st: { open: { opacity: 1, pointerEvents: 'auto' } }, b: { states: [{ state: 'open', when: [when('modal', 'truthy')] }] }, e: [on('click', [{ do: 'setVar', var: 'modal', op: 'set', value: 'false' }])] }),
    box({ position: 'relative', width: 'min(760px,calc(100% - 32px))', maxHeight: '88vh', overflow: 'auto', borderRadius: 'token:radius', background: 'token:paper', color: 'token:ink', padding: 0, gap: 0, opacity: 0, scale: 0.94, y: 30, transition: 'opacity .35s, scale .5s cubic-bezier(.23,1,.32,1), translate .5s cubic-bezier(.23,1,.32,1)', pointerEvents: 'auto' }, [
      box({ height: 260, padding: 28, justifyContent: 'flex-end' }, [txt('p', '', { fontSize: 15, opacity: 0.75 }, { n: 'Tipo', b: { text: '{{ proyecto | from:proyectos,kind }} · {{ proyecto | from:proyectos,year }}' } }), H('h2', '', { fontSize: 'clamp(48px,7vw,96px)' }, { n: 'Nombre', b: { text: '{{ proyecto | from:proyectos,name }}' } })],
        { n: 'Portada modal', b: { style: { background: 'radial-gradient(80% 90% at 80% 0%, {{ proyecto | from:proyectos,c2 }}, {{ proyecto | from:proyectos,c1 }})' } } }),
      box({ padding: 28, gap: 20 }, [
        txt('p', '', { fontSize: 19, lineHeight: 1.55 }, { n: 'Descripción', b: { text: '{{ proyecto | from:proyectos,desc }}' } }),
        btn('Cerrar', { alignSelf: 'flex-start', padding: '14px 24px', borderRadius: 999, border: '1.5px solid token:ink', fontWeight: 600 }, { n: 'Cerrar', hv: { background: 'token:ink', color: 'token:paper' }, e: [on('click', [{ do: 'setVar', var: 'modal', op: 'set', value: 'false' }])] })
      ], { n: 'Cuerpo modal' })
    ], { n: 'Ventana', p: { tag: 'div', ariaLabel: 'Detalle del proyecto' }, st: { open: { opacity: 1, scale: 1, y: 0 } }, b: { states: [{ state: 'open', when: [when('modal', 'truthy')] }] }, e: [on('keyEsc', [{ do: 'setVar', var: 'modal', op: 'set', value: 'false' }])] })
  ], { n: 'Modal proyecto' });

  const root = box({ display: 'block', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body', minHeight: '100vh', padding: 0, overflowX: 'clip' }, [header, menu, hero, marquee, work, process, services, voices, contact, modal], { n: 'Página', p: { tag: 'main' } });
  s.pages = [page('Inicio', 'inicio', root, { title: 'Pulso — estudio creativo' })];
  return s;
}
