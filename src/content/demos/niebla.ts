import type { Site } from '../../model/types';
import { newSite, defaultScene } from '../../model/core';
import { page, box, txt, btn, svg, on, when, type T } from '../build';
import { preset } from '../presets';
import { ridgeSVG, ICONS } from '../art';

/* Demo editorial: barra de lectura ligada al scroll, parallax por capas, capítulos
   fijados (sticky) que cambian una variable, una escena 3D que se llena de agua según
   el capítulo, gráfico que crece con el scroll y texto que se enciende al leer. */

export function niebla(): Site {
  const s = newSite('Donde nace el agua');
  s.tokens.colors = [
    { id: 'bg', name: 'Neblina', value: '#E3E9E4' },
    { id: 'surface', name: 'Liquen', value: '#CBD6CE' },
    { id: 'ink', name: 'Musgo profundo', value: '#10241D' },
    { id: 'muted', name: 'Musgo', value: '#4F6359' },
    { id: 'accent', name: 'Orquídea', value: '#E2A93B' },
    { id: 'onAccent', name: 'Sobre orquídea', value: '#10241D' },
    { id: 'water', name: 'Agua', value: '#6FA3B8' }
  ];
  s.tokens.fonts = [{ id: 'display', name: 'Títulos', family: 'Fraunces Variable' }, { id: 'body', name: 'Texto', family: 'Hanken Grotesk Variable' }];
  s.tokens.radius = 6;
  s.vars = [{ name: 'capitulo', type: 'number', initial: '1' }, { name: 'nivel', type: 'number', initial: '0.08' }];

  const col = (c: T[], st = {}) => box({ width: '100%', maxWidth: 680, margin: '0 auto', padding: '0 24px', gap: 26, ...st }, c, { n: 'Columna de lectura' });
  const P = (t: string, st = {}) => txt('p', t, { fontSize: 'clamp(18px,1.35vw,21px)', lineHeight: 1.72, ...st }, { n: 'Párrafo' });
  const SERIF = { fontFamily: 'token:display', fontWeight: 400, letterSpacing: '-.02em' };

  const progress = box({ position: 'fixed', top: 0, left: 0, right: 0, height: 4, zIndex: 70, background: 'token:accent', transformOrigin: 'left center', padding: 0 }, [], { n: 'Barra de lectura', m: [preset('progress', { from: { scale: 0 }, to: { scale: 1 }, scroll: { start: 0, end: 100, source: 'nb-article' } })] });

  const layer = (fill: string, seed: number, speed: number, bottom: number, h = 260): T => svg(ridgeSVG(fill, seed, h), { position: 'absolute', left: '-5%', right: '-5%', bottom, width: '110%', height: h, color: fill }, { n: 'Cordillera', m: [preset('parallax', { from: { y: 0 }, to: { y: speed }, scroll: { start: 50, end: 100, source: 'parent' } })] });

  const hero = box({ position: 'relative', height: '100svh', minHeight: 620, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', background: 'linear-gradient(180deg, #F1F4F0 0%, #DCE5E0 55%, #B9C8BF 100%)', padding: 0 }, [
    box({ position: 'absolute', left: '50%', top: '18%', width: 260, height: 260, marginLeft: -130, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%)', padding: 0 }, [], { n: 'Sol velado', m: [preset('parallax', { from: { y: 0 }, to: { y: 220 }, scroll: { start: 50, end: 100, source: 'parent' } })] }),
    layer('#A9BBB2', 3, 160, 120, 300), layer('#7F978B', 7, 110, 40, 300), layer('#4F6A5E', 11, 60, -10, 260),
    box({ position: 'relative', zIndex: 2, alignItems: 'center', textAlign: 'center', gap: 22, padding: '0 24px', marginTop: '-12vh' }, [
      txt('p', 'Crónica · Andes colombianos', { fontSize: 15, color: 'token:muted', letterSpacing: '.02em' }, { n: 'Antetítulo', m: [preset('fade', { trigger: 'load', delay: 200 })] }),
      txt('h1', 'Donde nace\nel agua', { ...SERIF, fontSize: 'clamp(60px,10.5vw,170px)', lineHeight: 0.9, fontStyle: 'italic' }, { n: 'Título', m: [preset('words', { trigger: 'load', delay: 400, stagger: 120, from: { opacity: 0, y: 40, blur: 10 }, to: { opacity: 1, y: 0, blur: 0 }, duration: 1400 })] }),
      txt('p', 'En el bosque de niebla casi no llueve lo suficiente. El agua llega de otra forma, y de ella dependen ríos que bajan hasta las ciudades.', { maxWidth: '36ch', fontSize: 'clamp(17px,1.4vw,20px)', lineHeight: 1.5, color: 'token:ink' }, { n: 'Bajada', m: [preset('rise', { trigger: 'load', delay: 1200 })] })
    ], { n: 'Encabezado' }),
    box({ position: 'absolute', bottom: 28, left: '50%', translate: '-50% 0', alignItems: 'center', gap: 6, padding: 0, zIndex: 3, color: '#E3E9E4', fontSize: 14 }, [txt('span', 'Baja para leer'), svg(ICONS.chevron, { width: 22, height: 22 }, { m: [preset('float', { duration: 1400 })] })], { n: 'Indicación' })
  ], { n: 'Portada', p: { tag: 'header' } });

  const intro = box({ padding: '16vh 0 10vh', background: 'token:bg' }, [
    col([
      P('A unos dos mil quinientos metros de altura, en la vertiente de la cordillera, las nubes no pasan por encima del bosque: lo atraviesan. Durante buena parte del día los árboles están envueltos en una niebla tan espesa que no se ve el siguiente tronco.', { fontSize: 'clamp(21px,1.7vw,25px)', lineHeight: 1.6 }),
      P('Esa niebla es el secreto. Los musgos, los helechos y las bromelias que cubren cada rama funcionan como un peine: atrapan las gotas diminutas suspendidas en el aire y las dejan caer al suelo. Los científicos lo llaman precipitación horizontal. La gente de la zona dice, sin más, que el bosque ordeña la nube.'),
      txt('blockquote', 'El bosque no espera la lluvia. Sale a buscarla.', { ...SERIF, fontSize: 'clamp(34px,3.8vw,56px)', lineHeight: 1.1, fontStyle: 'italic', padding: '24px 0 24px 28px', borderLeft: '3px solid token:accent', margin: '20px 0' }, { n: 'Cita', m: [preset('mask', { duration: 1300 })] }),
      P('Lo que sigue es un recorrido por ese mecanismo, en cuatro tiempos, desde la nube hasta el grifo.')
    ])
  ], { n: 'Introducción', p: { tag: 'section' } });

  const chapters = [
    { n: 1, t: 'La nube llega', b: 'El aire húmedo sube desde los valles calientes empujado por el viento. Al ganar altura se enfría y el vapor se condensa en millones de gotas suspendidas: una nube que, aquí, está a la altura de los árboles.', lvl: '0.12', pose: 'a' },
    { n: 2, t: 'Las ramas la peinan', b: 'Cada hoja, cada hilo de musgo, intercepta gotas. Se juntan, engordan y escurren. Un solo árbol cubierto de epífitas puede retener mucha más agua que su propio peso en hojas.', lvl: '0.38', pose: 'b' },
    { n: 3, t: 'El suelo la guarda', b: 'Bajo los árboles hay capas de materia orgánica que actúan como una esponja. Sueltan el agua despacio, incluso en semanas secas, y por eso las quebradas no se apagan.', lvl: '0.66', pose: 'c' },
    { n: 4, t: 'El río la lleva', b: 'De esas quebradas nacen ríos que abastecen acueductos, riegos y hidroeléctricas valle abajo. Cuando se tala el bosque de niebla, el agua no desaparece de golpe: deja de llegar en verano.', lvl: '0.92', pose: 'd' }
  ];
  const sticky = box({ position: 'sticky', top: 0, height: '100svh', justifyContent: 'center', alignItems: 'center', padding: 0, gap: 0 }, [
    { t: 'scene3d', n: 'Gota 3D', s: { width: '100%', height: '70vh' }, mb: { height: '46vh' },
      p: { scene: { ...defaultScene(), primitive: 'orb', material: 'glass', color: '#ffffff', accent: '#E2A93B', liquid: { color: '#6FA3B8', level: 0.1 }, environment: 'cool', autoRotate: 0.18, drag: false, pointer: true, float: true, fov: 28,
        poses: [{ id: 'a', name: 'Nube', x: 0, y: 0.05, scale: 0.7, rx: 0, ry: 0, rz: 0 }, { id: 'b', name: 'Ramas', x: 0, y: 0, scale: 0.85, rx: 10, ry: 60, rz: 0 }, { id: 'c', name: 'Suelo', x: 0, y: -0.04, scale: 0.95, rx: 18, ry: 120, rz: 0 }, { id: 'd', name: 'Río', x: 0, y: 0, scale: 1.05, rx: 6, ry: 200, rz: 0 }], pose: 'a',
        fallback: 'radial-gradient(40% 40% at 50% 50%, rgba(111,163,184,.5), transparent 70%)' } },
      b: { scene: { liquidLevel: '{{ nivel }}' } } } as T,
    box({ flexDirection: 'row', gap: 8, padding: 0, marginTop: 8 }, chapters.map(c => box({ width: 30, height: 4, borderRadius: 2, background: 'token:ink', opacity: 0.18, padding: 0, transition: 'opacity .4s, width .5s cubic-bezier(.23,1,.32,1)' }, [], { n: `Indicador ${c.n}`, st: { on: { opacity: 1, width: 56 } }, b: { states: [{ state: 'on', when: [when('capitulo', '==', String(c.n))] }] } })), { n: 'Indicadores' }),
    txt('p', 'Capítulo 1 de 4', { marginTop: 14, fontSize: 14, color: 'token:muted' }, { n: 'Leyenda', b: { text: 'Capítulo {{ capitulo }} de 4' } })
  ], { n: 'Visual fijo', mb: { height: '56svh', top: 0, zIndex: 1, background: 'linear-gradient(180deg, token:bg 82%, rgba(227,233,228,0))' } });

  const chapterText = (c: typeof chapters[0]): T => box({ minHeight: '100svh', justifyContent: 'center', padding: '10vh 0', gap: 16 }, [
    txt('span', `0${c.n}`, { ...SERIF, fontSize: 64, color: 'token:accent', fontStyle: 'italic', lineHeight: 1 }, { n: 'Número' }),
    txt('h3', c.t, { ...SERIF, fontSize: 'clamp(36px,3.6vw,54px)', lineHeight: 1.02 }, { n: 'Título capítulo' }),
    P(c.b, { color: 'token:ink', maxWidth: '38ch' })
  ], { n: `Capítulo ${c.n}`, m: [preset('rise', { once: false })], e: [on('inView', [{ do: 'setVar', var: 'capitulo', op: 'set', value: String(c.n) }, { do: 'setVar', var: 'nivel', op: 'set', value: c.lvl }, { do: 'pose', target: 'nb-orb', pose: c.pose }])], mb: { minHeight: '80svh', justifyContent: 'flex-end', padding: '0 0 8vh', position: 'relative', zIndex: 2 } });

  const story = box({ background: 'token:bg', padding: 0 }, [
    box({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'clamp(20px,5vw,80px)', maxWidth: 1240, width: '100%', margin: '0 auto', padding: '0 24px' }, [
      sticky,
      box({ padding: 0, gap: 0 }, chapters.map(chapterText), { n: 'Capítulos' })
    ], { n: 'Rejilla historia', mb: { gridTemplateColumns: '1fr', gap: 0 } })
  ], { n: 'Historia fijada', p: { tag: 'section' } });
  // La escena del visual fijo necesita un id estable para la acción "pose".
  (sticky.c![0] as T).id = 'nb-orb';

  const bands = [
    { n: 'Selva de montaña', h: '34%', r: 'hasta ~1.500 m', c: '#7F978B' },
    { n: 'Bosque andino', h: '58%', r: '~1.500 a 2.500 m', c: '#5E7A6D' },
    { n: 'Bosque de niebla', h: '80%', r: '~2.500 a 3.200 m', c: '#E2A93B' },
    { n: 'Páramo', h: '100%', r: 'por encima de ~3.200 m', c: '#A9BBB2' }
  ];
  const chart = box({ background: 'token:ink', color: 'token:bg', padding: '120px 0' }, [
    col([
      txt('h2', 'Una franja estrecha de la montaña', { ...SERIF, fontSize: 'clamp(36px,4vw,60px)', lineHeight: 1.05 }, { n: 'Título gráfico', m: [preset('mask')] }),
      P('El bosque de niebla ocupa la faja donde las nubes se recuestan contra la cordillera. Las alturas cambian según la vertiente y la latitud; estas son aproximadas.', { opacity: 0.8 })
    ]),
    box({ flexDirection: 'row', alignItems: 'flex-end', gap: 'clamp(10px,2vw,28px)', height: 'min(60vh,520px)', maxWidth: 1000, width: '100%', margin: '60px auto 0', padding: '0 24px' }, bands.map(b => box({ flex: 1, height: '100%', justifyContent: 'flex-end', padding: 0, gap: 12 }, [
      box({ height: b.h, background: b.c, borderRadius: '6px 6px 0 0', transformOrigin: 'bottom center', padding: 0 }, [], { n: 'Barra', m: [preset('progress', { from: { scale: 0.02 }, to: { scale: 1 }, scroll: { start: 10, end: 55, source: 'nb-chart' } })], st: {} }),
      txt('p', b.n, { fontWeight: 600, fontSize: 'clamp(13px,1.2vw,17px)' }), txt('p', b.r, { fontSize: 13, opacity: 0.7 })
    ], { n: b.n })), { n: 'Gráfico', id: 'nb-chart' })
  ], { n: 'Altitudes', p: { tag: 'section' } });

  const species = [
    { t: 'Orquídeas', d: 'Colombia es uno de los países con más especies de orquídeas del mundo, y muchas crecen sobre las ramas del bosque de niebla.', i: ICONS.spark, c: '#E2A93B' },
    { t: 'Bromelias', d: 'Sus hojas en roseta forman pequeños depósitos de agua donde viven ranas, insectos y larvas.', i: ICONS.drop, c: '#6FA3B8' },
    { t: 'Musgos y líquenes', d: 'Cubren troncos y ramas como una piel. Son los primeros en atrapar la niebla.', i: ICONS.leaf, c: '#7F978B' },
    { t: 'Oso de anteojos', d: 'El único oso de Sudamérica recorre estos bosques y el páramo, y dispersa semillas a su paso.', i: ICONS.pin, c: '#4F6A5E' }
  ];
  const life = box({ background: 'token:bg', padding: '130px 0' }, [
    col([txt('h2', 'Lo que vive en la niebla', { ...SERIF, fontSize: 'clamp(36px,4vw,60px)', lineHeight: 1.05 }, { n: 'Título especies', m: [preset('mask')] })]),
    box({ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 18, maxWidth: 1240, width: '100%', margin: '56px auto 0', padding: '0 24px' }, species.map(sp => box({ padding: 26, gap: 16, borderRadius: 'token:radius', background: '#F1F4F0', border: '1px solid rgba(16,36,29,.1)', minHeight: 300, justifyContent: 'space-between' }, [
      box({ width: 54, height: 54, borderRadius: 27, display: 'grid', placeItems: 'center', background: sp.c, color: '#10241D', padding: 0 }, [svg(sp.i, { width: 24, height: 24 })], { n: 'Ícono' }),
      box({ padding: 0, gap: 8 }, [txt('h3', sp.t, { ...SERIF, fontSize: 28, lineHeight: 1.05 }), txt('p', sp.d, { fontSize: 16, lineHeight: 1.55, color: 'token:muted' })], { n: 'Texto' })
    ], { n: sp.t })), { n: 'Especies', tb: { gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }, mb: { gridTemplateColumns: '1fr' }, m: [preset('cascade', { stagger: 120, from: { opacity: 0, y: 40, blur: 8 }, to: { opacity: 1, y: 0, blur: 0 } })] })
  ], { n: 'Especies', p: { tag: 'section' } });

  const closing = box({ background: 'linear-gradient(180deg, token:bg, #B9C8BF)', padding: '16vh 0 18vh' }, [
    col([
      txt('p', 'Proteger un bosque de niebla no es una causa lejana. Es cuidar la tubería más antigua y más barata que tiene una ciudad: una que no se ve, que no se paga y que solo funciona mientras los árboles sigan en pie.', { ...SERIF, fontSize: 'clamp(28px,3.2vw,46px)', lineHeight: 1.2 }, { n: 'Cierre', m: [preset('lightwords', { scroll: { start: 10, end: 55, source: 'self' } })] }),
      btn('Volver al inicio', { alignSelf: 'flex-start', marginTop: 20, padding: '14px 22px', border: '1.5px solid token:ink', borderRadius: 999, fontWeight: 600 }, { n: 'Volver', hv: { background: 'token:ink', color: 'token:bg' }, e: [on('click', [{ do: 'scrollTo', target: '$top' }])] })
    ])
  ], { n: 'Cierre', p: { tag: 'section' } });

  const footer = box({ background: 'token:ink', color: 'token:bg', padding: '40px 24px', alignItems: 'center', textAlign: 'center', gap: 6, fontSize: 14 }, [
    txt('p', 'Pieza editorial de demostración creada con REDPOLL. Las cifras de altitud son aproximadas y varían según la región.', { opacity: 0.7, maxWidth: '60ch' })
  ], { n: 'Créditos', p: { tag: 'footer' } });

  const article = box({ padding: 0, gap: 0 }, [intro, story, chart, life, closing], { id: 'nb-article', n: 'Artículo', p: { tag: 'article' } });
  const root = box({ display: 'block', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body', minHeight: '100vh', padding: 0, overflowX: 'clip' }, [progress, hero, article, footer], { n: 'Página', p: { tag: 'main' } });
  s.pages = [page('Crónica', 'cronica', root, { title: 'Donde nace el agua — crónica' })];
  return s;
}
