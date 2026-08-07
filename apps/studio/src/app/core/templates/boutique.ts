import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Boutiques y comercio de autor.
 *
 * Lo que distingue a una tienda pequeña de un catálogo grande es que vende una
 * historia además de un objeto, y eso cambia la estructura: hay página de
 * proceso, hay temporada y hay cuidados. Las cuatro plantillas resuelven cuatro
 * ventas distintas —prenda a medida, pieza única, objeto técnico y producto de
 * repetición— y por eso ninguna comparte el recorrido de la otra.
 */

// ── 1. Atelier Nueve ────────────────────────────────────────────────────────
//
// Moda de autor por encargo. Hero tipográfico a pantalla partida, colección con
// filtros, y una página de proceso de medidas. Cabecera con navegación a la
// izquierda y marca a la derecha; pie de una sola declaración.

const atelierNueve = defineTemplate(
  {
    id: 'atelier-nueve',
    name: 'Atelier Nueve',
    templateId: 'minimal',
    theme: {
      primary: '#1c1c1c', secondary: '#8a7a66', background: '#f4f1ec', text: '#1c1c1c',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Inter',
      scale: 1.04, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'airy', containerWidth: 'wide', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Atelier Nueve · Sastrería contemporánea', description: 'Prendas cortadas a medida en series de nueve piezas.' },
    shell: ({ section, container, row, stack, h, p, link, social, to }) => ({
      header: section('header', [
        container([
          row([
            row([
              link('Colección', to('coleccion')),
              link('El taller', to('taller')),
              link('Medidas', to('medidas')),
            ], { gap: 'lg', name: 'Navegación' }),
            h(2, 'ATELIER NUEVE', { style: { size: 'lg', weight: 'regular', tracking: 14 } }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      footer: section('footer', [
        container([
          stack([
            h(3, 'Nueve piezas por serie. Cuando se agotan, no se repiten.', { style: { size: '2xl', leading: 130, align: 'center' } }),
            row([
              link('Colección', to('coleccion')),
              link('El taller', to('taller')),
              link('Pedir medidas', to('medidas')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            social([
              { network: 'instagram', href: 'https://instagram.com' },
              { network: 'pinterest', href: 'https://pinterest.com' },
            ], { style: { align: 'center' } }),
            p('Carrer de la Llana 9 · Barcelona · atelier@ateliernueve.es', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#e6e1d8', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La propuesta del taller y la serie vigente.',
        home: true,
        sections: ({ section, container, columns, column, stack, h, p, badge, button, actions, list, quote, to }) => [
          // Hero partido: la afirmación a un lado, la explicación al otro.
          section('hero', [
            container([
              columns('50-50', [
                column([
                  h(1, 'Ropa cortada para un cuerpo, no para una talla.', { style: { size: '4xl', weight: 'regular', leading: 100, tracking: -2 } }),
                ]),
                column([
                  badge('SERIE IX · OTOÑO', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                  p('Trabajamos por encargo y en series de nueve piezas. Cada prenda se corta sobre un patrón que se levanta con tus medidas y se queda archivado para la siguiente.', { style: { size: 'lg', leading: 170 } }),
                  actions([
                    button('Ver la serie', to('coleccion'), 'primary'),
                    button('Pedir cita de medidas', to('medidas'), 'ghost'),
                  ]),
                ], { gap: 'md' }),
              ], { align: 'end', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('manifesto', [
            container([
              stack([
                badge('CÓMO TRABAJAMOS', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                list([
                  'Nueve piezas por modelo. Ni una décima.',
                  'Tejido europeo comprado en pieza, no en rollo industrial.',
                  'Cuatro semanas desde la toma de medidas hasta la entrega.',
                  'El patrón queda archivado a tu nombre para siempre.',
                ], { ordered: true, style: { size: 'xl', leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Manifiesto', style: { padY: '2xl', border: 'hairline' } }),

          section('materials', [
            container([
              columns('40-60', [
                column([
                  h(2, 'El tejido manda', { style: { size: '3xl', weight: 'regular', tracking: -2 } }),
                ]),
                column([
                  p('Compramos en piezas cortas a tres tejedurías: una de lana en Sabadell, una de lino en Portugal y una de algodón egipcio en Italia. Cuando se acaba una pieza, se acaba el modelo.', { style: { size: 'lg', leading: 170 } }),
                  p('Es la razón de que las series sean de nueve y no de noventa: es lo que da una pieza de tejido bien elegida.', { style: { leading: 170 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Los tejidos', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Me hicieron un abrigo en 2021 y el año pasado me cortaron otro con el mismo patrón sin volver a medirme. Eso no lo hace ninguna tienda.', 'Clara Ibáñez · clienta desde 2021', { style: { size: '2xl', italic: true, leading: 145, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Voz de cliente', style: { bg: '#e6e1d8', padY: '2xl' } }),
        ],
      },
      {
        key: 'coleccion',
        title: 'Colección',
        slug: '/coleccion',
        purpose: 'Las piezas de la serie vigente.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('SERIE IX · DISPONIBLE', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Doce modelos, nueve piezas cada uno', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Los precios incluyen la toma de medidas, el patrón y dos pruebas.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de colección', style: { padY: '2xl' } }),

          section('catalog', [
            container([
              collection('grid', [
                card([
                  badge('540 € · LANA', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Abrigo recto sin forro', { role: 'title', style: { size: 'lg' } }),
                  p('Lana virgen de Sabadell de 620 g. Cae plomo y no necesita entretela.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['abrigo'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('320 € · LINO', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Camisa de cuello suave', { role: 'title', style: { size: 'lg' } }),
                  p('Lino portugués lavado tres veces antes de cortar para que ya no encoja.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['camisa'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('380 € · ALGODÓN', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Pantalón de pinza alta', { role: 'title', style: { size: 'lg' } }),
                  p('Algodón egipcio con caída. Bajo sin coser para ajustar en la última prueba.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['pantalon'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('460 € · LANA', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Chaqueta sin estructura', { role: 'title', style: { size: 'lg' } }),
                  p('Sin hombreras ni entretela: se sostiene por el patrón y por el peso del tejido.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['abrigo'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('290 € · LINO', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Camisola de manga ancha', { role: 'title', style: { size: 'lg' } }),
                  p('Un solo botón en el puño y sisa baja. Es la prenda que más se repite.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['camisa'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('340 € · ALGODÓN', { role: 'eyebrow', style: { size: 'xs', tracking: 4, color: 'secondary' } }),
                  h(3, 'Pantalón recto de tiro medio', { role: 'title', style: { size: 'lg' } }),
                  p('El patrón más pedido del taller. Se corta en tres pesos distintos.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['pantalon'], hover: 'outline', style: { padY: 'lg', border: 'hairline' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Toda la serie',
                  categories: [
                    { id: 'abrigo', label: 'Abrigos y chaquetas' },
                    { id: 'camisa', label: 'Camisas' },
                    { id: 'pantalon', label: 'Pantalones' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Catálogo de la serie', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'taller',
        title: 'El taller',
        slug: '/el-taller',
        purpose: 'Quién corta y cómo se trabaja.',
        sections: ({ section, container, columns, column, stack, h, p, badge, stat, row, list }) => [
          section('hero', [
            container([
              stack([
                badge('CARRER DE LA LLANA 9 · BARCELONA', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Dos personas, una mesa de corte', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Abrimos en 2016 después de doce años cortando para otros. El taller es también la tienda: si vienes, verás la mesa.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del taller', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('9', 'piezas por serie'),
                stat('4', 'semanas por encargo'),
                stat('3', 'tejedurías'),
                stat('420', 'patrones archivados'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('people', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Marta corta', { style: { size: '2xl', weight: 'regular' } }),
                  p('Doce años en sastrería de caballero antes de abrir esto. Levanta los patrones y hace las pruebas.', { style: { leading: 170 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Jon cose', { style: { size: '2xl', weight: 'regular' } }),
                  p('Viene de un taller de prenda técnica. Se ocupa del montaje y de que el interior de la prenda esté tan bien resuelto como el exterior.', { style: { leading: 170 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Quiénes somos', style: { padY: '2xl' } }),

          section('policy', [
            container([
              stack([
                h(2, 'Arreglos de por vida', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Ajustes de talla gratuitos siempre, sin importar el año de compra.',
                  'Reparación de forros, botones y bajos sin coste.',
                  'Si una prenda se rompe por costura, se rehace entera.',
                ], { style: { leading: 190, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Garantía', style: { bg: '#e6e1d8', padY: '2xl' } }),
        ],
      },
      {
        key: 'medidas',
        title: 'Medidas',
        slug: '/medidas',
        purpose: 'Cómo se pide una prenda y qué cuesta.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('CITA PREVIA', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'De la primera cita a la prenda', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -2 } }),
                p('Cuatro semanas y dos pruebas. Si vives fuera, la primera cita puede ser por vídeo con una guía de medidas.', { style: { align: 'center', size: 'lg', leading: 170 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de medidas', style: { padY: '2xl' } }),

          section('process', [
            container([
              timeline([
                milestone('Toma de medidas', [p('Una hora en el taller. Se eligen tejido y detalles, y se paga la mitad.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 1' }),
                milestone('Patrón y corte', [p('Se levanta el patrón a tu nombre y se corta el tejido. A partir de aquí no hay vuelta atrás.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 2' }),
                milestone('Primera prueba', [p('La prenda hilvanada, para ajustar hombro, sisa y largo.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 3' }),
                milestone('Prueba final y entrega', [p('Últimos ajustes y se acaba. Se paga la otra mitad al recoger.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 4' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'El proceso', style: { padY: 'xl' } }),

          section('request', [
            container([
              stack([
                h(2, 'Pedir cita', { style: { size: '2xl', weight: 'regular' } }),
                p('Contestamos en dos días laborables con las horas disponibles de las tres semanas siguientes.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel' },
                  { name: 'prenda', label: 'Qué prenda tienes en mente', kind: 'textarea', required: true },
                ], 'Pedir cita'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Solicitud de cita', style: { bg: '#e6e1d8', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'boutique',
    industry: ['moda', 'sastrería', 'hecho a medida', 'comercio de autor'],
    styleTags: ['editorial', 'minimal', 'tipografico'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Sastrería contemporánea por encargo: serie filtrable, proceso de medidas en cuatro pasos y política de arreglos. Para negocios que venden oficio y necesitan explicar por qué cuestan lo que cuestan.',
    shortDescription: 'Sastrería por encargo en series cortas.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    featured: true,
    themePresetId: 'editorial',
  },
);

// ── 2. Terrón Cerámica ──────────────────────────────────────────────────────
//
// Taller de cerámica con tienda y cursos. Hero apilado con dos llamadas
// distintas, piezas únicas en colección destacada y calendario de cursos.
// Cabecera de dos filas con aviso de curso; pie en rejilla de tres.

const terronCeramica = defineTemplate(
  {
    id: 'terron-ceramica',
    name: 'Terrón Cerámica',
    templateId: 'clay',
    theme: {
      primary: '#9c5b3c', secondary: '#5f7a6b', background: '#faf6f1', text: '#33261e',
      font: 'Manrope', headingFont: 'Manrope', bodyFont: 'Manrope',
      scale: 1.02, radius: 26, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Terrón Cerámica · Taller y tienda', description: 'Piezas de torno hechas de una en una, y cursos de iniciación.' },
    shell: ({ section, container, stack, row, h, p, badge, link, button, to }) => ({
      header: section('header', [
        container([
          stack([
            row([
              badge('PRÓXIMO CURSO · 12 DE OCTUBRE', { style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
              link('Quedan 3 plazas', to('cursos'), { style: { size: 'xs', weight: 'semibold' } }),
            ], { justify: 'between', align: 'center', wrap: true }),
            row([
              h(2, 'Terrón', { style: { size: '2xl', weight: 'bold' } }),
              row([
                link('Piezas', to('piezas')),
                link('Cursos', to('cursos')),
                link('El torno', to('torno')),
                button('Visitar el taller', to('torno'), 'secondary'),
              ], { gap: 'md', align: 'center', wrap: true, name: 'Navegación' }),
            ], { justify: 'between', align: 'center' }),
          ], { gap: 'sm' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Terrón Cerámica'),
              p('Camino del Alfar 4\n45500 Talavera', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              badge('TIENDA', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Piezas disponibles', to('piezas')),
              link('Encargos a medida', to('piezas')),
            ], { gap: 'xs' }),
            stack([
              badge('TALLER', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Cursos de iniciación', to('cursos')),
              link('Cómo trabajamos', to('torno')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Terrón · Cada pieza es distinta porque se hace de una en una', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#efe6dc', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Las piezas y los cursos, en dos caminos.',
        home: true,
        sections: ({ section, container, stack, columns, column, grid, card, h, p, badge, button, actions, quote, to }) => [
          // El hero es la bifurcación misma: el enunciado y, debajo, los dos
          // caminos como tarjetas. Un taller que vende y enseña tiene dos
          // públicos distintos y separarlos en dos secciones los ordenaba en
          // vertical, dando a entender que uno importa más que el otro.
          section('hero', [
            container([
              stack([
                badge('TALLER DE TORNO · TALAVERA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Ninguna pieza sale igual que la anterior', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 105, tracking: -2 } }),
                p('Torneamos de una en una, esmaltamos a mano y cocemos en un horno de gas que deja marcas distintas en cada hornada. Es un defecto y es el motivo por el que la gente vuelve.', { style: { align: 'center', size: 'lg', leading: 170 } }),
              ], { gap: 'md', align: 'center' }),
              grid([
                card([
                  badge('COMPRAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(2, 'Piezas listas', { role: 'title', style: { size: '2xl', weight: 'bold' } }),
                  p('Vajilla de diario, jarrones y piezas sueltas. Lo que hay en la tienda es lo que hay: cuando se vende, se hace otra parecida, no la misma.', { role: 'body', style: { leading: 170 } }),
                  button('Ver la tienda', to('piezas'), 'primary'),
                ], { hover: 'lift', style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('APRENDER', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                  h(2, 'Cursos de torno', { role: 'title', style: { size: '2xl', weight: 'bold' } }),
                  p('Seis plazas por curso y cuatro sesiones. Te llevas todo lo que hagas, cocido y esmaltado, tres semanas después.', { role: 'body', style: { leading: 170 } }),
                  button('Ver calendario', to('cursos'), 'secondary'),
                ], { hover: 'lift', style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 2 }, gap: 'lg', style: { marginY: 'xl' } }),
            ], { width: 'contained' }),
          ], { style: { bg: '#efe6dc', padY: '2xl' } }),

          section('care', [
            container([
              grid([
                card([
                  h(3, 'Apta para lavavajillas', { role: 'title' }),
                  p('El esmalte es estable y no lleva plomo. Se puede meter en el lavavajillas sin miedo.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, 'Al horno y al microondas', { role: 'title' }),
                  p('Gres cocido a 1.260°. Aguanta el horno siempre que no pase de frío a caliente de golpe.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, 'Se repone, no se repite', { role: 'title' }),
                  p('Si rompes una pieza de una vajilla, hacemos otra igual de tamaño y esmalte, con su propia marca.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Cuidados', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Compré seis tazas y ninguna pesa igual. Al principio me chocó y ahora es lo que más me gusta de ellas.', 'Rosa M. · compró en marzo', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'narrow' }),
          ], { name: 'Voz de cliente', style: { bg: 'secondary', color: 'on-primary', padY: '2xl' } }),
        ],
      },
      {
        key: 'piezas',
        title: 'Piezas',
        slug: '/piezas',
        purpose: 'Lo que hay disponible ahora mismo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('STOCK REAL · ACTUALIZADO EL LUNES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Lo que hay en la estantería', { style: { size: '4xl', weight: 'bold', leading: 105, tracking: -2 } }),
                p('Si una pieza aparece aquí, existe. No hacemos reposición automática de nada.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de tienda', style: { padY: '2xl' } }),

          section('shop', [
            container([
              collection('featured', [
                card([
                  badge('PIEZA ÚNICA · 180 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Jarrón de ceniza de olivo', { role: 'title', style: { size: '2xl' } }),
                  p('Cuarenta centímetros, torneado en dos piezas y unido en verde. El esmalte es ceniza de poda de olivo de la finca de al lado, y ese verde no se puede repetir porque depende de la madera que se quemó ese mes.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['decoracion'], style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('24 € · UNIDAD', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Taza de desayuno', { role: 'title' }),
                  p('350 ml, asa ancha. En blanco roto y en azul de cobalto.', { role: 'body' }),
                ], { categories: ['mesa'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('38 € · UNIDAD', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Plato llano de 27 cm', { role: 'title' }),
                  p('El borde queda irregular a propósito. Se vende suelto o en juego de seis.', { role: 'body' }),
                ], { categories: ['mesa'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('60 € · UNIDAD', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Fuente honda para horno', { role: 'title' }),
                  p('Gres refractario. Va del horno a la mesa sin plato intermedio.', { role: 'body' }),
                ], { categories: ['cocina'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('95 € · JUEGO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Juego de cuatro cuencos', { role: 'title' }),
                  p('Cuatro tamaños que encajan uno dentro de otro. Para servir y para guardar.', { role: 'body' }),
                ], { categories: ['cocina'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                featuredCount: 1,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todo',
                  categories: [
                    { id: 'mesa', label: 'Mesa' },
                    { id: 'cocina', label: 'Cocina' },
                    { id: 'decoracion', label: 'Decoración' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Piezas disponibles', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'cursos',
        title: 'Cursos',
        slug: '/cursos',
        purpose: 'Calendario, plazas y qué incluye.',
        sections: ({ section, container, stack, collection, card, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('SEIS PLAZAS POR CURSO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Cuatro sesiones para centrar el barro', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 105, tracking: -2 } }),
                p('180 € las cuatro sesiones, materiales y cocción incluidos. No hace falta saber nada.', { style: { align: 'center', size: 'lg', leading: 170 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de cursos', style: { padY: '2xl' } }),

          section('calendar', [
            container([
              collection('list', [
                card([
                  badge('12 OCT · 3 PLAZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Iniciación al torno · Octubre', { role: 'title' }),
                  p('Sábados de 10:00 a 13:00 durante cuatro semanas.', { role: 'body' }),
                ], { style: { padY: 'md', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('9 NOV · 6 PLAZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Iniciación al torno · Noviembre', { role: 'title' }),
                  p('Sábados de 10:00 a 13:00 durante cuatro semanas.', { role: 'body' }),
                ], { style: { padY: 'md', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('23 NOV · 4 PLAZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Esmaltes de ceniza · Intensivo', { role: 'title' }),
                  p('Un fin de semana completo. Requiere haber hecho el de iniciación.', { role: 'body' }),
                ], { style: { padY: 'md', radius: 'lg', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Calendario', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Antes de apuntarte', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Hace falta experiencia?', [p('Ninguna. La primera sesión entera es aprender a centrar, que es lo difícil.', { style: { leading: 165 } })]),
                accordionItem('¿Me llevo lo que haga?', [p('Sí, cocido y esmaltado. Se entrega tres semanas después de la última sesión.', { style: { leading: 165 } })]),
                accordionItem('¿Y si falto a una sesión?', [p('Se recupera en el curso siguiente sin coste, si hay hueco.', { style: { leading: 165 } })]),
              ], { icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas de cursos', style: { bg: '#efe6dc', padY: '2xl' } }),

          section('signup', [
            container([
              stack([
                h(2, 'Reservar plaza', { style: { size: '2xl', weight: 'bold' } }),
                p('Te confirmamos por correo y se paga el primer día.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'curso', label: 'Qué curso te interesa', kind: 'text', required: true },
                ], 'Reservar plaza'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Inscripción', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'torno',
        title: 'El torno',
        slug: '/el-torno',
        purpose: 'Cómo se hace una pieza, de barro a horno.',
        sections: ({ section, container, stack, timeline, milestone, columns, column, h, p, badge, list }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('DE BARRO A PIEZA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'Tres semanas por pieza, casi todo esperando', { style: { size: '4xl', weight: 'bold', leading: 105, tracking: -2 } }),
                  p('Lo que se tarda en tornear una taza son ocho minutos. El resto del tiempo es secado, cocción y esmalte, y no se puede acelerar sin que la pieza reviente.', { style: { size: 'lg', leading: 170 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    'Gres de Talavera',
                    'Cocción a 1.260°',
                    'Horno de gas',
                    'Esmaltes propios',
                  ], { style: { leading: 200, size: 'lg' } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada del proceso', style: { padY: '2xl' } }),

          section('process', [
            container([
              timeline([
                milestone('Torneado', [p('El barro se centra, se abre y se levanta. Ocho minutos si sale a la primera.', { style: { leading: 165 } })], { eyebrow: 'DÍA 1' }),
                milestone('Secado y torneado del pie', [p('Cinco días a la sombra hasta que el barro está a punto de cuero.', { style: { leading: 165 } })], { eyebrow: 'DÍAS 2-6' }),
                milestone('Primera cocción', [p('Doce horas a 950° para que la pieza admita el esmalte.', { style: { leading: 165 } })], { eyebrow: 'DÍA 8' }),
                milestone('Esmaltado a mano', [p('Por inmersión y a pincel en los bordes. Aquí se decide el color final.', { style: { leading: 165 } })], { eyebrow: 'DÍA 12' }),
                milestone('Cocción alta', [p('Catorce horas a 1.260° y dos días de enfriado. Hasta que no se abre no se sabe.', { style: { leading: 165 } })], { eyebrow: 'DÍAS 14-16' }),
              ], { variant: 'milestones' }),
            ], { width: 'contained' }),
          ], { name: 'El proceso', style: { padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'boutique',
    industry: ['cerámica', 'artesanía', 'taller', 'cursos'],
    styleTags: ['organico', 'calido', 'luminoso'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Taller de cerámica que vende piezas y enseña oficio: tienda con stock real, calendario de cursos con plazas y el proceso completo de una pieza. Para negocios con dos fuentes de ingreso.',
    shortDescription: 'Taller de cerámica con tienda y cursos.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    isNew: true,
    themePresetId: 'clay',
  },
);

// ── 3. Óptica Vidal ─────────────────────────────────────────────────────────
//
// Óptica técnica. La venta es de confianza y precisión, así que la estructura
// arranca por el servicio —la graduación— y no por el producto. Hero a tres
// columnas con datos, monturas en pestañas por forma de cara, y cita previa.

const opticaVidal = defineTemplate(
  {
    id: 'optica-vidal',
    name: 'Óptica Vidal',
    templateId: 'bento',
    theme: {
      primary: '#14487a', secondary: '#3fa9c9', background: '#f5f8fb', text: '#0f2438',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Inter',
      scale: 1, radius: 16, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Óptica Vidal · Optometría y monturas', description: 'Examen visual completo de cuarenta minutos y monturas seleccionadas.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Óptica Vidal', { style: { size: 'xl', weight: 'bold' } }),
              badge('OPTOMETRÍA CLÍNICA · DESDE 1974', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { gap: 'none' }),
            row([
              link('Monturas', to('monturas')),
              link('Examen visual', to('examen')),
              link('Lentes', to('lentes')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Pedir cita', to('examen'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', shadow: 'soft' } }),

      // Pie con la fila de contacto arriba y el aviso legal debajo.
      footer: section('footer', [
        container([
          stack([
            row([
              stack([badge('TIENDA', { style: { size: 'xs', upper: true, tracking: 6 } }), p('Avenida del Puerto 88\n46023 Valencia', { style: { size: 'sm', leading: 165 } })], { gap: 'xs' }),
              stack([badge('HORARIO', { style: { size: 'xs', upper: true, tracking: 6 } }), p('L a V · 9:30 a 13:30 y 17:00 a 20:30\nSábado · 10:00 a 13:30', { style: { size: 'sm', leading: 165 } })], { gap: 'xs' }),
              stack([badge('CONTACTO', { style: { size: 'xs', upper: true, tracking: 6 } }), p('963 000 000\ncita@opticavidal.es', { style: { size: 'sm', leading: 165 } })], { gap: 'xs' }),
              stack([badge('SERVICIOS', { style: { size: 'xs', upper: true, tracking: 6 } }), link('Examen visual', to('examen')), link('Lentes progresivas', to('lentes'))], { gap: 'xs' }),
            ], { justify: 'between', wrap: true }),
            p('© 2026 Óptica Vidal · Centro sanitario autorizado nº 46-C-000', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'lg' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#e8eff6', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El servicio técnico antes que el producto.',
        home: true,
        sections: ({ section, container, columns, column, stack, row, grid, card, h, p, badge, button, actions, stat, to }) => [
          // Hero a tres columnas: promesa, dato y acción. Rompe el 60-40 habitual.
          section('hero', [
            container([
              columns('50-25-25', [
                column([
                  badge('CUARENTA MINUTOS DE EXAMEN', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(1, 'Graduar bien tarda más de cinco minutos', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Hacemos un examen visual completo con retinografía y estudio binocular. Si no necesitas gafas, te lo decimos y no te cobramos.', { style: { size: 'lg', leading: 165 } }),
                  actions([
                    button('Pedir cita', to('examen'), 'primary'),
                    button('Ver monturas', to('monturas'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  stat('40', 'minutos por examen'),
                  stat('52', 'años en el barrio'),
                ], { gap: 'lg' }),
                column([
                  stat('0 €', 'si no necesitas gafas'),
                  stat('2', 'optometristas colegiados'),
                ], { gap: 'lg' }),
              ], { align: 'start', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('services', [
            container([
              grid([
                card([
                  badge('EXAMEN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Optometría completa', { role: 'title' }),
                  p('Agudeza, refracción, binocularidad y salud ocular. Informe escrito que te llevas.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('CONTROL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Seguimiento infantil', { role: 'title' }),
                  p('Control de miopía en niños con revisión cada seis meses incluida en el precio.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('ADAPTACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Lentes de contacto', { role: 'title' }),
                  p('Adaptación con topografía corneal y revisión al mes para comprobar tolerancia.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Servicios', style: { padY: '2xl' } }),

          section('guarantee', [
            container([
              row([
                stack([h(3, 'Adaptación garantizada', { style: { size: 'lg', weight: 'bold' } }), p('Si en treinta días no te acostumbras a unas progresivas, se rehacen o se devuelve el importe.', { style: { size: 'sm', leading: 160 } })], { gap: 'xs' }),
                stack([h(3, 'Revisión anual incluida', { style: { size: 'lg', weight: 'bold' } }), p('Mientras uses tus gafas, la revisión de graduación no se cobra.', { style: { size: 'sm', leading: 160 } })], { gap: 'xs' }),
                stack([h(3, 'Ajustes de por vida', { style: { size: 'lg', weight: 'bold' } }), p('Plaquetas, varillas y limpieza por ultrasonidos siempre que pases.', { style: { size: 'sm', leading: 160 } })], { gap: 'xs' }),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Garantías', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),
        ],
      },
      {
        key: 'monturas',
        title: 'Monturas',
        slug: '/monturas',
        purpose: 'Las monturas por forma de cara.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CATORCE MARCAS INDEPENDIENTES', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Elegir montura por forma, no por marca', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Lo que decide si una montura te queda bien es la relación entre su forma y la de tu cara. Aquí están ordenadas así.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de monturas', style: { padY: '2xl' } }),

          // Pestañas por forma de cara: es la pregunta real del cliente.
          section('frames', [
            container([
              tabs([
                tab('Cara redonda', [
                  card([
                    badge('DESDE 180 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Rectangular de acetato', { role: 'title' }),
                    p('Alarga visualmente y marca ángulo. La opción más segura.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('DESDE 240 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Cuadrada de titanio', { role: 'title' }),
                    p('Ligera y con líneas rectas. Buena para uso continuo.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
                tab('Cara alargada', [
                  card([
                    badge('DESDE 195 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Redonda de metal fino', { role: 'title' }),
                    p('Suaviza y acorta. Cuidado con las muy pequeñas.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('DESDE 210 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Panto de acetato ancho', { role: 'title' }),
                    p('Frente ancho y calibre alto para equilibrar la proporción.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
                tab('Cara cuadrada', [
                  card([
                    badge('DESDE 175 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Ovalada de acetato', { role: 'title' }),
                    p('Rompe la línea de la mandíbula sin recargar.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('DESDE 260 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                    h(3, 'Redonda de titanio', { role: 'title' }),
                    p('Muy ligera, con puente ajustable. Aguanta graduaciones altas.', { role: 'body' }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Monturas por forma', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'examen',
        title: 'Examen visual',
        slug: '/examen-visual',
        purpose: 'Qué incluye la prueba y cómo pedir cita.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('CUARENTA MINUTOS · 45 €', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Qué te hacemos exactamente', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -2 } }),
                p('El importe se descuenta si acabas comprando gafas. Si no necesitas nada, no se cobra.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del examen', style: { padY: '2xl' } }),

          section('protocol', [
            container([
              timeline([
                milestone('Historia y agudeza visual', [p('Qué te pasa, desde cuándo y cuánto ves ahora con y sin corrección.', { style: { leading: 165 } })], { eyebrow: '5 MIN' }),
                milestone('Refracción objetiva y subjetiva', [p('Primero la máquina y después tú decides, comparando de dos en dos.', { style: { leading: 165 } })], { eyebrow: '15 MIN' }),
                milestone('Estudio binocular', [p('Cómo trabajan los dos ojos juntos. Aquí aparece la mitad de los dolores de cabeza.', { style: { leading: 165 } })], { eyebrow: '10 MIN' }),
                milestone('Retinografía y presión', [p('Fotografía del fondo de ojo y toma de presión intraocular.', { style: { leading: 165 } })], { eyebrow: '10 MIN' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'El protocolo', style: { padY: 'xl' } }),

          section('appointment', [
            container([
              stack([
                h(2, 'Pedir cita', { style: { size: '2xl', weight: 'bold' } }),
                p('Te confirmamos por teléfono el mismo día. Trae tus gafas actuales si las tienes.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email' },
                  { name: 'motivo', label: 'Qué te ocurre o qué necesitas revisar', kind: 'textarea' },
                ], 'Pedir cita'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Cita previa', style: { bg: '#e8eff6', padY: '2xl' } }),
        ],
      },
      {
        key: 'lentes',
        title: 'Lentes',
        slug: '/lentes',
        purpose: 'Tipos de lente y cuál conviene.',
        sections: ({ section, container, stack, accordion, accordionItem, columns, column, h, p, badge, list }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('LO QUE DE VERDAD SE PAGA', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(1, 'La lente cuesta más que la montura, y se nota más', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Se puede llevar una montura de 90 € con una lente excelente y ver perfectamente. Al revés no funciona.', { style: { size: 'lg', leading: 165 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    'Monofocales desde 60 €',
                    'Progresivas desde 240 €',
                    'Ocupacionales desde 180 €',
                    'Filtro azul incluido',
                  ], { style: { leading: 195 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de lentes', style: { padY: '2xl' } }),

          section('types', [
            container([
              h(2, 'Qué lente te conviene', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('Monofocales', [p('Una sola graduación para toda la lente. Si sólo necesitas ver de lejos o sólo de cerca, es lo que hay que llevar. Lo demás es gastar de más.', { style: { leading: 165 } })]),
                accordionItem('Progresivas', [p('Lejos, media distancia y cerca en la misma lente, sin línea visible. La calidad del diseño decide cuánto campo útil tienes: las baratas obligan a mover mucho la cabeza.', { style: { leading: 165 } })]),
                accordionItem('Ocupacionales', [p('Pensadas para escritorio: nítidas de cerca y hasta metro y medio. Para quien pasa el día delante de una pantalla son mejores que las progresivas.', { style: { leading: 165 } })]),
                accordionItem('Tratamientos', [p('Antirreflejante siempre. El filtro de luz azul lo incluimos sin cargo porque cuesta poco y algo ayuda. El fotocromático sólo si lo pides.', { style: { leading: 165 } })]),
              ], { multiple: true, firstOpen: true, icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Tipos de lente', style: { padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'boutique',
    industry: ['óptica', 'salud visual', 'comercio técnico', 'optometría'],
    styleTags: ['minimal', 'geometrico', 'luminoso'],
    interactionTags: ['pestanas', 'acordeon', 'formulario', 'contadores'],
    description: 'Óptica que vende servicio técnico antes que producto: monturas ordenadas por forma de cara, protocolo de examen paso a paso y comparativa de lentes. Para comercios donde la confianza pesa más que el escaparate.',
    shortDescription: 'Óptica técnica con examen y monturas.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    themePresetId: 'bento',
  },
);

// ── 4. Ámbar Perfumes ───────────────────────────────────────────────────────
//
// Perfumería de nicho. La venta es olfativa y no se puede enseñar, así que la
// estructura se apoya en familias, notas y descubrimiento. Hero oscuro y
// envolvente, catálogo por familia olfativa y una guía de cómo elegir.

const ambarPerfumes = defineTemplate(
  {
    id: 'ambar-perfumes',
    name: 'Ámbar Perfumes',
    templateId: 'spatial',
    theme: {
      primary: '#c8a862', secondary: '#6b4e7a', background: '#17141c', text: '#efe9e0',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.1, radius: 22, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'full', surface: 'glass', border: 'hairline',
    },
    seo: { title: 'Ámbar · Perfumería de nicho', description: 'Perfumes de autor por familia olfativa, con muestras antes de comprar.' },
    shell: ({ section, container, stack, row, h, p, link, button, actions, social, to }) => ({
      // Cabecera mínima y muy espaciada: la marca sola y un menú corto.
      header: section('header', [
        container([
          stack([
            h(2, 'Á M B A R', { style: { size: 'xl', weight: 'regular', tracking: 18, align: 'center' } }),
            // En móvil los enlaces envuelven en vez de apilarse: tres destinos
            // en tres filas separadas convertían la cabecera en media pantalla.
            row([
              link('Familias', to('familias')),
              link('Descubrir', to('descubrir')),
              link('La casa', to('casa')),
            ], { gap: 'lg', justify: 'center', align: 'center', mobile: 'wrap', name: 'Navegación' }),
          ], { gap: 'sm', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline', borderColor: 'primary' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Ámbar', { style: { tracking: 6 } }),
              p('Perfumería de nicho desde 2009.\nCalle del Prado 22, Madrid.', { style: { size: 'sm', leading: 165 } }),
              social([{ network: 'instagram', href: 'https://instagram.com' }]),
            ], { gap: 'sm' }),
            stack([
              link('Todas las familias', to('familias')),
              link('Caja de muestras', to('descubrir')),
              link('Sobre la casa', to('casa')),
              link('Envíos y devoluciones', to('casa')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Ámbar · Envío gratuito a partir de 60 €', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#0f0d13', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La promesa olfativa y el camino a la muestra.',
        home: true,
        sections: ({ section, container, stack, grid, card, h, p, badge, button, actions, quote, to }) => [
          // Hero envolvente con degradado y mucho aire.
          section('hero', [
            container([
              stack([
                badge('PERFUMERÍA DE NICHO · MADRID', { style: { size: 'xs', upper: true, tracking: 12, color: 'primary' } }),
                h(1, 'Un perfume no se elige con los ojos', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -1 } }),
                p('Por eso no vendemos nada sin que lo hayas olido antes. Pide una caja de seis muestras, quédate con el que te acompañe una semana y descuéntala de tu primer frasco.', { style: { align: 'center', size: 'lg', leading: 175 } }),
                actions([
                  button('Pedir caja de muestras', to('descubrir'), 'primary'),
                  button('Ver familias olfativas', to('familias'), 'ghost'),
                ], { style: { justify: 'center' } }),
              ], { gap: 'lg', align: 'center' }),
            ], { width: 'contained' }),
          ], { style: { gradient: { from: '#17141c', to: '#2b2233', angle: 150 }, padY: '2xl' } }),

          // Las familias como puerta de entrada, en rejilla de cuatro.
          section('families', [
            container([
              stack([
                badge('POR DÓNDE EMPEZAR', { style: { size: 'xs', upper: true, tracking: 12, color: 'primary' } }),
                h(2, 'Cuatro familias', { style: { size: '3xl', weight: 'regular', align: 'center', tracking: -1 } }),
              ], { gap: 'xs', align: 'center', style: { marginY: 'lg' } }),
              grid([
                card([
                  h(3, 'Cítricos', { role: 'title', style: { tracking: 4 } }),
                  p('Bergamota, neroli y petitgrain. Frescos, cortos y de mañana.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { hover: 'outline', style: { padY: 'xl', padX: 'lg', radius: 'lg', border: 'hairline', borderColor: 'primary' } }),
                card([
                  h(3, 'Florales', { role: 'title', style: { tracking: 4 } }),
                  p('Rosa turca, jazmín sambac e iris. De los más luminosos a los más densos.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { hover: 'outline', style: { padY: 'xl', padX: 'lg', radius: 'lg', border: 'hairline', borderColor: 'primary' } }),
                card([
                  h(3, 'Amaderados', { role: 'title', style: { tracking: 4 } }),
                  p('Cedro, vetiver y sándalo. Los que más duran y menos cansan.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { hover: 'outline', style: { padY: 'xl', padX: 'lg', radius: 'lg', border: 'hairline', borderColor: 'primary' } }),
                card([
                  h(3, 'Ambarados', { role: 'title', style: { tracking: 4 } }),
                  p('Benjuí, labdano y vainilla. Dulces, resinosos y de invierno.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { hover: 'outline', style: { padY: 'xl', padX: 'lg', radius: 'lg', border: 'hairline', borderColor: 'primary' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Familias', style: { padY: '2xl' } }),

          section('promise', [
            container([
              quote('Pedí la caja porque no me fiaba de comprar un frasco a ciegas. Me quedé con el tercero y ya voy por el segundo bote.', 'Elena D. · clienta desde 2023', { style: { size: '2xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: 'secondary', color: 'on-primary', padY: '2xl' } }),
        ],
      },
      {
        key: 'familias',
        title: 'Familias',
        slug: '/familias',
        purpose: 'El catálogo por familia olfativa.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('TREINTA Y DOS REFERENCIAS', { style: { size: 'xs', upper: true, tracking: 12, color: 'primary' } }),
                h(1, 'El catálogo, por cómo huele', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -1 } }),
                p('Ordenado por familia y no por marca, que es como se elige de verdad.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del catálogo', style: { padY: '2xl' } }),

          section('catalog', [
            container([
              collection('grid', [
                card([
                  badge('CÍTRICO · 92 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Sal de Bergamota', { role: 'title' }),
                  p('Bergamota de Calabria sobre una base salina. Dura tres horas y esa es su gracia.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['citrico'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('CÍTRICO · 88 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Neroli Once', { role: 'title' }),
                  p('Azahar limpio, casi jabonoso. El más vendido de la casa en verano.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['citrico'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('FLORAL · 110 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Iris de Marzo', { role: 'title' }),
                  p('Raíz de iris con un fondo de zanahoria. Terroso y muy poco dulce.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['floral'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('FLORAL · 105 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Jazmín Nocturno', { role: 'title' }),
                  p('Sambac indólico, denso y sin miedo. No es un perfume discreto.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['floral'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('AMADERADO · 118 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Vetiver de Haití', { role: 'title' }),
                  p('Raíz ahumada y tierra mojada. Ocho horas de duración fácil.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['amaderado'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('AMBARADO · 124 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Benjuí de Siam', { role: 'title' }),
                  p('Resina, vainilla y un fondo de cuero. Para noviembre en adelante.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['ambarado'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todas',
                  search: true,
                  categories: [
                    { id: 'citrico', label: 'Cítricos' },
                    { id: 'floral', label: 'Florales' },
                    { id: 'amaderado', label: 'Amaderados' },
                    { id: 'ambarado', label: 'Ambarados' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Catálogo por familia', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'descubrir',
        title: 'Descubrir',
        slug: '/descubrir',
        purpose: 'La caja de muestras y cómo funciona.',
        sections: ({ section, container, stack, columns, column, timeline, milestone, h, p, badge, form, actions, button, to }) => [
          section('hero', [
            container([
              stack([
                badge('SEIS MUESTRAS · 18 €', { style: { size: 'xs', upper: true, tracking: 12, color: 'primary' } }),
                h(1, 'Huele antes de decidir', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -1 } }),
                p('Elegimos seis según lo que nos cuentes. Si luego compras un frasco, los 18 € se descuentan del precio.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de muestras', style: { padY: '2xl' } }),

          section('how', [
            container([
              timeline([
                milestone('Cuéntanos qué llevas ahora', [p('Y qué te gustó y qué no. Con dos referencias tenemos suficiente para acertar.', { style: { leading: 170 } })], { eyebrow: 'PASO 1' }),
                milestone('Preparamos seis viales', [p('Dos de la familia que ya usas y cuatro para abrir camino. Salen en 48 horas.', { style: { leading: 170 } })], { eyebrow: 'PASO 2' }),
                milestone('Pruébalos una semana cada uno', [p('En piel y en días distintos. Un perfume no se juzga en el primer minuto.', { style: { leading: 170 } })], { eyebrow: 'PASO 3' }),
                milestone('Descuenta la caja', [p('Nos dices cuál y te mandamos el frasco con los 18 € ya restados.', { style: { leading: 170 } })], { eyebrow: 'PASO 4' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Cómo funciona', style: { padY: 'xl' } }),

          section('order', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Pedir la caja', { style: { size: '2xl', weight: 'regular' } }),
                  p('Cuanto más concreto seas, mejor acertamos. Vale decir «me gusta a limpio y odio lo dulce».', { style: { leading: 170 } }),
                  form([
                    { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'gustos', label: 'Qué usas ahora y qué buscas', kind: 'textarea', required: true },
                  ], 'Pedir muestras'),
                ], { gap: 'md' }),
                column([
                  h(2, '¿Prefieres venir?', { style: { size: '2xl', weight: 'regular' } }),
                  p('En la tienda hacemos consulta olfativa sin cita, de martes a sábado. Se tarda una media hora y no cuesta nada.', { style: { leading: 175 } }),
                  p('Calle del Prado 22, Madrid.\nMartes a sábado, 11:00 a 20:00.', { style: { leading: 170 } }),
                  actions([button('Ver el catálogo', to('familias'), 'ghost')]),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Pedido de muestras', style: { bg: '#0f0d13', padY: '2xl' } }),
        ],
      },
      {
        key: 'casa',
        title: 'La casa',
        slug: '/la-casa',
        purpose: 'Quiénes somos y cómo seleccionamos.',
        sections: ({ section, container, stack, columns, column, h, p, badge, stat, row, list }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 2009', { style: { size: 'xs', upper: true, tracking: 12, color: 'primary' } }),
                h(1, 'Vendemos menos referencias de las que podríamos', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -1 } }),
                p('Trabajamos con once casas independientes y rechazamos la mayoría de lo que nos ofrecen. No por esnobismo: si no lo usaríamos, no sabemos venderlo.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de la casa', style: { padY: '2xl' } }),

          section('stats', [
            container([
              row([
                stat('32', 'referencias en catálogo'),
                stat('11', 'casas independientes'),
                stat('17', 'años en el Barrio de las Letras'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: '#17141c', padY: 'xl' } }),

          section('criteria', [
            container([
              columns('40-60', [
                column([
                  h(2, 'Qué pedimos a un perfume', { style: { size: '2xl', weight: 'regular' } }),
                ]),
                column([
                  list([
                    'Que la casa diga qué lleva dentro.',
                    'Que la concentración sea de eau de parfum o superior.',
                    'Que no cambie de fórmula sin avisar.',
                    'Que quien lo firma pueda explicarlo por teléfono.',
                  ], { style: { leading: 195, size: 'lg' } }),
                ]),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Criterios', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'boutique',
    industry: ['perfumería', 'nicho', 'comercio de lujo', 'cosmética'],
    styleTags: ['oscuro', 'editorial', 'minimal'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Perfumería de nicho organizada por familia olfativa, con caja de muestras como puerta de entrada y criterios de selección explicados. Para comercios que venden algo que no se puede fotografiar.',
    shortDescription: 'Perfumería de nicho por familias olfativas.',
    colorMode: 'dark',
    complexity: 'immersive',
    interactionLevel: 'immersive',
    featured: true,
    isNew: true,
    themePresetId: 'spatial',
  },
);

export const BOUTIQUE_TEMPLATES: readonly TemplateManifest[] = [
  atelierNueve, terronCeramica, opticaVidal, ambarPerfumes,
];
