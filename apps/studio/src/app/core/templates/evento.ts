import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Eventos.
 *
 * Un evento tiene fecha, y eso cambia la estructura: hay una cuenta atrás
 * implícita, hay entradas que se agotan y hay una página que deja de tener
 * sentido al día siguiente. Las cuatro plantillas resuelven cuatro urgencias
 * distintas —cartel, programa, visita y convocatoria— y por eso ninguna coloca
 * la misma información en el mismo sitio.
 */

// ── 1. Sonora ───────────────────────────────────────────────────────────────
//
// Festival de música. El cartel es el producto: va antes que nada y la venta de
// abonos va pegada. Programa por día en pestañas e información práctica.

const sonora = defineTemplate(
  {
    id: 'sonora-festival',
    name: 'Sonora',
    templateId: 'brutal',
    theme: {
      primary: '#f5f5f5', secondary: '#facc15', background: '#0c0c0c', text: '#f5f5f5',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.16, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'compact', containerWidth: 'full', surface: 'flat', border: 'thick',
    },
    seo: { title: 'Sonora 2026 · Festival de música', description: 'Tres días de música en el puerto de Gijón. 24 y 25 de julio de 2026.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      // Cabecera en dos filas: identidad y fechas arriba, navegación debajo. En
      // un festival la fecha es la mitad de la información.
      header: section('header', [
        container([
          stack([
            row([
              h(2, 'SONORA', { style: { size: '2xl', weight: 'black', tracking: 6 } }),
              badge('24-26 JULIO 2026 · GIJÓN', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
            ], { justify: 'between', align: 'center', wrap: true }),
            row([
              link('Cartel', to('cartel')),
              link('Programa', to('programa')),
              link('Info práctica', to('info')),
              button('Abonos', to('entradas'), 'primary'),
            ], { gap: 'md', align: 'center', wrap: true, name: 'Navegación' }),
          ], { gap: 'sm' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'sm', border: 'thick' } }),

      footer: section('footer', [
        container([
          h(3, 'SONORA 2026', { style: { size: '3xl', weight: 'black', tracking: 4 } }),
          row([
            link('Cartel completo', to('cartel')),
            link('Programa por días', to('programa')),
            link('Cómo llegar y dormir', to('info')),
            link('Entradas y abonos', to('entradas')),
          ], { gap: 'lg', wrap: true }),
          p('Puerto Deportivo de Gijón · info@sonorafest.es · Organiza Asociación Cultural Sonora', { style: { size: 'xs', leading: 175 } }),
        ], { width: 'wide', gap: 'md' }),
      ], { name: 'Pie', style: { bg: '#141414', padY: '2xl', border: 'thick' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El cartel y la venta de abonos.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, actions, button, row, stat, to }) => [
          // El cartel dentro del hero: en un festival, quién toca ES el titular.
          section('hero', [
            container([
              h(1, 'TRES DÍAS DE MÚSICA EN EL PUERTO', { style: { size: '4xl', weight: 'black', leading: 92, tracking: -3, upper: true } }),
              p('24, 25 y 26 de julio de 2026. Dos escenarios a cien metros del mar, sin solapamientos entre cabezas de cartel y con la última actuación a las tres de la mañana.', { style: { size: 'lg', leading: 160, width: 'content' } }),
              actions([
                button('Comprar abono', to('entradas'), 'primary'),
                button('Ver cartel completo', to('cartel'), 'secondary'),
              ]),
              collection('horizontal', [
                card([
                  badge('VIERNES 24', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'La Plata · Rufus T. Firefly · Melenas', { role: 'title', style: { size: 'lg', weight: 'bold' } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'thick' } }),
                card([
                  badge('SÁBADO 25', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Carolina Durante · Cariño · Ultraligera', { role: 'title', style: { size: 'lg', weight: 'bold' } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'thick' } }),
                card([
                  badge('DOMINGO 26', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Los Planetas · Alcalá Norte · Depresión Sonora', { role: 'title', style: { size: 'lg', weight: 'bold' } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'thick' } }),
              ], { style: { marginY: 'xl' } }),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('24', 'grupos'),
                stat('2', 'escenarios'),
                stat('3', 'días'),
                stat('0', 'solapamientos'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'secondary', color: '#0c0c0c', padY: 'xl' } }),

          section('why', [
            container([
              stack([
                h(2, 'Un festival que se puede ver entero', { style: { size: '3xl', weight: 'black', tracking: -2, upper: true } }),
                p('Dos escenarios y ni un solo solapamiento entre grupos grandes. Puedes ver a los veinticuatro si te da el cuerpo, que es exactamente lo contrario de lo que hacen los festivales de siete escenarios donde te pierdes la mitad del cartel por el que pagaste.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Propuesta', style: { padY: '2xl' } }),

          section('cta', [
            container([
              stack([
                h(2, 'ABONO DE TRES DÍAS · 78 €', { style: { size: '3xl', weight: 'black', align: 'center', upper: true, tracking: -1 } }),
                p('Sube a 92 € el 1 de mayo. No hay entradas de día hasta junio.', { style: { align: 'center', size: 'lg' } }),
                actions([button('Comprar ahora', to('entradas'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Cierre', style: { bg: '#141414', padY: '2xl', border: 'thick' } }),
        ],
      },
      {
        key: 'cartel',
        title: 'Cartel',
        slug: '/cartel',
        purpose: 'Todos los grupos confirmados.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('24 GRUPOS CONFIRMADOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'CARTEL 2026', { style: { size: '4xl', weight: 'black', upper: true, tracking: -3 } }),
                p('Ordenado alfabéticamente porque el orden de un cartel no dice nada de la música.', { style: { size: 'lg', leading: 160 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del cartel', style: { padY: '2xl' } }),

          section('lineup', [
            container([
              collection('grid', [
                card([
                  badge('DOMINGO · ESCENARIO MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Alcalá Norte', { role: 'title', style: { weight: 'bold' } }),
                  p('Primera vez en Asturias después del disco de 2024.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['domingo'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('SÁBADO · ESCENARIO MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Carolina Durante', { role: 'title', style: { weight: 'bold' } }),
                  p('Cabeza de cartel del sábado. Cierran a la una y media.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['sabado'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('SÁBADO · ESCENARIO PUERTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Cariño', { role: 'title', style: { weight: 'bold' } }),
                  p('Vuelven después de dos años sin tocar juntas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['sabado'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('DOMINGO · ESCENARIO MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Los Planetas', { role: 'title', style: { weight: 'bold' } }),
                  p('Cierre del festival. Repertorio de treinta años.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['domingo'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('VIERNES · ESCENARIO PUERTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Melenas', { role: 'title', style: { weight: 'bold' } }),
                  p('Abren el festival a las seis y media de la tarde.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['viernes'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('VIERNES · ESCENARIO MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Rufus T. Firefly', { role: 'title', style: { weight: 'bold' } }),
                  p('Con la formación ampliada de siete músicos.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['viernes'], style: { padY: 'lg', padX: 'lg', border: 'solid' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'viernes', label: 'Viernes 24' },
                    { id: 'sabado', label: 'Sábado 25' },
                    { id: 'domingo', label: 'Domingo 26' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Grupos confirmados', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'programa',
        title: 'Programa',
        slug: '/programa',
        purpose: 'Horarios por día y escenario.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('HORARIOS DEFINITIVOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'PROGRAMA', { style: { size: '4xl', weight: 'black', upper: true, tracking: -3 } }),
                p('Sin solapamientos entre escenarios. Se puede ver todo.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del programa', style: { padY: '2xl' } }),

          section('schedule', [
            container([
              tabs([
                tab('Viernes 24', [
                  card([
                    badge('18:30 · PUERTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Melenas', { role: 'title', style: { weight: 'bold' } }),
                    p('Cincuenta minutos de apertura.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                  card([
                    badge('20:00 · MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Rufus T. Firefly', { role: 'title', style: { weight: 'bold' } }),
                    p('Setenta minutos con la formación ampliada.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                  card([
                    badge('22:00 · MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'La Plata', { role: 'title', style: { weight: 'bold' } }),
                    p('Cierre del viernes. Ochenta minutos.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                ]),
                tab('Sábado 25', [
                  card([
                    badge('19:00 · PUERTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Cariño', { role: 'title', style: { weight: 'bold' } }),
                    p('Sesenta minutos.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                  card([
                    badge('23:45 · MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Carolina Durante', { role: 'title', style: { weight: 'bold' } }),
                    p('Noventa minutos. Cabeza de cartel del sábado.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                ]),
                tab('Domingo 26', [
                  card([
                    badge('20:30 · PUERTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Alcalá Norte', { role: 'title', style: { weight: 'bold' } }),
                    p('Sesenta minutos.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                  card([
                    badge('23:00 · MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Los Planetas', { role: 'title', style: { weight: 'bold' } }),
                    p('Cien minutos y fin de festival.', { role: 'body', style: { size: 'sm' } }),
                  ], { style: { padY: 'md', padX: 'lg', border: 'solid' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Horarios', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'entradas',
        title: 'Entradas',
        slug: '/entradas',
        purpose: 'Tipos de abono y condiciones.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('SUBEN EL 1 DE MAYO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'ENTRADAS', { style: { size: '4xl', weight: 'black', align: 'center', upper: true, tracking: -3 } }),
                p('Todos los precios incluyen gastos de gestión. No cobramos nada aparte al final del proceso.', { style: { align: 'center', size: 'lg', leading: 160 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de entradas', style: { padY: '2xl' } }),

          section('tickets', [
            container([
              grid([
                card([
                  badge('78 €', { role: 'eyebrow', style: { size: '2xl', weight: 'black', color: 'secondary' } }),
                  h(3, 'Abono tres días', { role: 'title', style: { weight: 'bold' } }),
                  p('Los tres días completos. Sube a 92 € el 1 de mayo.', { role: 'body' }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'thick' } }),
                card([
                  badge('42 €', { role: 'eyebrow', style: { size: '2xl', weight: 'black', color: 'secondary' } }),
                  h(3, 'Entrada de día', { role: 'title', style: { weight: 'bold' } }),
                  p('A la venta desde junio, si quedan.', { role: 'body' }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'thick' } }),
                card([
                  badge('56 €', { role: 'eyebrow', style: { size: '2xl', weight: 'black', color: 'secondary' } }),
                  h(3, 'Abono reducido', { role: 'title', style: { weight: 'bold' } }),
                  p('Menores de 26, desempleados y familias numerosas.', { role: 'body' }),
                ], { style: { bg: 'secondary', color: '#0c0c0c', padY: 'xl', padX: 'lg' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Tipos de entrada', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'CONDICIONES', { style: { size: '2xl', weight: 'black', upper: true, marginY: 'md' } }),
              accordion([
                accordionItem('¿Se devuelve el dinero si se cancela?', [p('Sí, íntegro y sin gastos, en un plazo máximo de treinta días. Si se aplaza, el abono vale para la nueva fecha o se devuelve, tú eliges.', { style: { leading: 170 } })]),
                accordionItem('¿Y si cambia el cartel?', [p('Si cae un cabeza de cartel y no se sustituye por otro de nivel similar, se devuelve el importe a quien lo pida. Está en las condiciones de venta.', { style: { leading: 170 } })]),
                accordionItem('¿Puedo revender mi abono?', [p('Sí, a través del cambio de titularidad oficial y gratuito. La reventa fuera de ese canal invalida la entrada.', { style: { leading: 170 } })]),
                accordionItem('¿Hay acceso para personas con movilidad reducida?', [p('Sí, plataforma elevada en los dos escenarios y acompañante gratuito. Se solicita al comprar.', { style: { leading: 170 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones de venta', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'info',
        title: 'Info práctica',
        slug: '/info-practica',
        purpose: 'Cómo llegar, dormir y qué llevar.',
        sections: ({ section, container, columns, column, stack, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('PUERTO DEPORTIVO DE GIJÓN', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'INFO PRÁCTICA', { style: { size: '4xl', weight: 'black', upper: true, tracking: -3 } }),
                p('El recinto está dentro de la ciudad, así que no hace falta camping ni lanzadera.', { style: { size: 'lg', leading: 160 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de info', style: { padY: '2xl' } }),

          section('practical', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Cómo llegar', { style: { size: '2xl', weight: 'black', upper: true } }),
                  list([
                    'A pie desde el centro: doce minutos.',
                    'Tren: estación de Gijón-Sanz Crespo, a 15 minutos andando.',
                    'Bus urbano: líneas 1, 4 y 10, parada Puerto Deportivo.',
                    'Coche: aparcamiento disuasorio en Cimadevilla, sin plazas propias.',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Qué llevar', { style: { size: '2xl', weight: 'black', upper: true } }),
                  list([
                    'DNI o pasaporte: se comprueba en cada acceso.',
                    'Algo de abrigo. Es julio, pero es el Cantábrico de noche.',
                    'Vaso reutilizable propio, o se compra dentro por 2 €.',
                    'No se permiten sillas, sombrillas ni bebidas del exterior.',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Datos prácticos', style: { padY: 'xl' } }),

          section('sustainability', [
            container([
              stack([
                h(2, 'Vaso reutilizable y residuos', { style: { size: '2xl', weight: 'black', upper: true } }),
                p('No hay vasos de un solo uso en todo el recinto. El vaso cuesta 2 € la primera vez y se rellena todo el festival; al final puedes devolverlo o quedártelo. En 2025 salieron 340 kilos de residuos frente a los 2.100 de 2019, cuando todavía usábamos plástico desechable.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Sostenibilidad', style: { bg: '#141414', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'evento',
    industry: ['festival', 'música', 'cultura', 'eventos'],
    styleTags: ['oscuro', 'brutalista', 'tipografico'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'contadores'],
    description: 'Festival de música con el cartel dentro del hero, programa por día en pestañas, entradas con condiciones de devolución e información práctica. Para eventos con fecha donde la venta anticipada lo es todo.',
    shortDescription: 'Festival con cartel, programa y abonos.',
    colorMode: 'dark',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    featured: true,
    isNew: true,
    themePresetId: 'brutalist',
  },
);

// ── 2. Nodo ─────────────────────────────────────────────────────────────────
//
// Congreso profesional. Se vende a un comité que aprueba el gasto, así que hay
// argumentario, programa por vías y precios por tramo con factura.

const nodo = defineTemplate(
  {
    id: 'nodo-congreso',
    name: 'Nodo',
    templateId: 'bento',
    theme: {
      primary: '#1e40af', secondary: '#0d9488', background: '#f6f8fb', text: '#0f172a',
      font: 'Inter', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.02, radius: 10, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Nodo 2026 · Congreso de ingeniería de datos', description: 'Dos días de charlas y talleres sobre datos en producción. Bilbao, octubre.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      banner: section('banner', [
        container([
          row([
            p('Entrada anticipada hasta el 30 de abril · 290 €', { style: { size: 'sm', weight: 'medium' } }),
            link('Inscribirse', to('inscripcion'), { style: { size: 'sm', weight: 'semibold' } }),
          ], { justify: 'center', align: 'center', gap: 'sm', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Aviso', style: { bg: 'primary', color: 'on-primary', padY: 'xs' } }),

      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Nodo 2026', { style: { size: 'xl', weight: 'bold' } }),
              badge('INGENIERÍA DE DATOS · BILBAO · 8-9 OCTUBRE', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { gap: 'none' }),
            row([
              link('Programa', to('programa')),
              link('Ponentes', to('ponentes')),
              link('Convencer al jefe', to('argumentario')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Inscribirse', to('inscripcion'), 'primary')]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', shadow: 'soft' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Nodo 2026'),
              p('8 y 9 de octubre\nPalacio Euskalduna, Bilbao', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
            stack([
              badge('CONGRESO', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Programa completo', to('programa')),
              link('Ponentes', to('ponentes')),
              link('Inscripción', to('inscripcion')),
            ], { gap: 'xs' }),
            stack([
              badge('EMPRESAS', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Argumentario para tu jefe', to('argumentario')),
              p('Facturas y grupos:\nadmin@nodoconf.dev', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Nodo · Organizado por la comunidad, sin ánimo de lucro', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#e6ecf6', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué es el congreso y para quién.',
        home: true,
        sections: ({ section, container, stack, row, stat, grid, card, h, p, badge, actions, button, quote, to }) => [
          // Rótulo, titular y las cifras del congreso en la misma pantalla: es lo
          // que se copia y pega en el correo pidiendo permiso para ir.
          section('hero', [
            container([
              badge('8 Y 9 DE OCTUBRE · PALACIO EUSKALDUNA, BILBAO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'Dos días sobre lo que se rompe cuando los datos llegan a producción', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
              p('Sin charlas comerciales. Ningún patrocinador tiene hueco en el programa y los ponentes cuentan lo que les salió mal, que es lo que de verdad sirve.', { style: { size: 'lg', leading: 165, width: 'content' } }),
              actions([
                button('Ver programa', to('programa'), 'primary'),
                button('Inscribirse · 290 €', to('inscripcion'), 'secondary'),
              ]),
              row([
                stat('24', 'charlas'),
                stat('6', 'talleres'),
                stat('2', 'vías paralelas'),
                stat('420', 'asistentes máximo'),
              ], { justify: 'between', wrap: true, style: { marginY: 'xl' } }),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('audience', [
            container([
              h(2, 'Para quién es', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('SÍ', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Ingeniería de datos y plataforma', { role: 'title' }),
                  p('Gente que mantiene canalizaciones en producción y sabe lo que es que fallen un domingo.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('SÍ', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Analítica y ciencia de datos aplicada', { role: 'title' }),
                  p('Quien pone modelos a funcionar de verdad, no quien los entrena en un cuaderno.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('NO TANTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Perfiles de negocio o dirección', { role: 'title' }),
                  p('El nivel técnico es alto y no hay vía introductoria. Lo decimos para que nadie pague 290 € y se aburra.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Público', style: { padY: '2xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Sin charlas comerciales, en serio', { style: { size: '2xl', weight: 'bold' } }),
                p('Los patrocinadores tienen mesa en el hall y nada más. Ni una charla, ni un logotipo en la pantalla del ponente, ni una mención obligatoria. El programa lo elige un comité de siete personas mediante revisión ciega, y cuatro de ellas no trabajan en ninguna empresa patrocinadora.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Independencia', style: { bg: '#e6ecf6', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Es la única conferencia a la que voy donde la charla más útil fue la de alguien contando una migración que salió mal.', 'Asistente en 2025', { style: { size: 'xl', italic: true, leading: 160, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'programa',
        title: 'Programa',
        slug: '/programa',
        purpose: 'Charlas y talleres por vía.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('DOS VÍAS PARALELAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Programa', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('Todas las charlas se graban y se publican en abierto un mes después.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del programa', style: { padY: '2xl' } }),

          section('tracks', [
            container([
              tabs([
                tab('Vía A · Plataforma', [
                  card([
                    badge('JUE 9:30 · 40 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Migrar 400 canalizaciones sin parar producción', { role: 'title' }),
                    p('Cómo se hizo, qué se rompió y las tres cosas que haríamos distinto.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('JUE 11:00 · 40 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'El coste real de la calidad de datos', { role: 'title' }),
                    p('Poner número a lo que cuesta un dato malo, con un caso de dieciocho meses.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('VIE 10:00 · 40 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Contratos de datos que la gente cumple', { role: 'title' }),
                    p('Por qué fracasan casi todos y qué hace distinto a los que no.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
                tab('Vía B · Aplicación', [
                  card([
                    badge('JUE 9:30 · 40 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Modelos en producción durante cuatro años', { role: 'title' }),
                    p('Qué se degrada, qué se vigila y cuándo hay que reentrenar de verdad.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('VIE 11:30 · 40 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Cuando el modelo no era el problema', { role: 'title' }),
                    p('Tres proyectos donde la solución acabó siendo una consulta SQL.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
                tab('Talleres', [
                  card([
                    badge('JUE 15:00 · 3 H · 30 PLAZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Depurar una canalización rota en directo', { role: 'title' }),
                    p('Con portátil. Se trabaja sobre un repositorio preparado con fallos reales.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('VIE 15:00 · 3 H · 30 PLAZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                    h(3, 'Diseñar un almacén desde cero', { role: 'title' }),
                    p('Sobre papel y en grupos. El taller que mejor se valoró en 2025.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Vías', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'ponentes',
        title: 'Ponentes',
        slug: '/ponentes',
        purpose: 'Quién habla y de qué.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('SELECCIÓN CIEGA · 240 PROPUESTAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Ponentes', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('El comité elige sin ver el nombre ni la empresa. Se decide por el resumen.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de ponentes', style: { padY: '2xl' } }),

          section('speakers', [
            container([
              collection('grid', [
                card([
                  badge('VÍA A · PLATAFORMA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Idoia Lekue', { role: 'title' }),
                  p('Doce años en plataforma de datos. Habla de la migración de 400 canalizaciones.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['plataforma'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('VÍA A · PLATAFORMA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Tomás Arregui', { role: 'title' }),
                  p('Ingeniero de datos en logística. Trae números sobre el coste de la mala calidad.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['plataforma'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('VÍA B · APLICACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Rocío Ferrán', { role: 'title' }),
                  p('Mantiene modelos en producción desde 2019 en el sector asegurador.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['aplicacion'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('VÍA B · APLICACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Nacho Peral', { role: 'title' }),
                  p('Consultor. Su charla es sobre tres proyectos donde no hacía falta un modelo.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['aplicacion'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('TALLER', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Sara Mendizábal', { role: 'title' }),
                  p('Da el taller de depuración en directo. Lleva cuatro ediciones haciéndolo.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['taller'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('TALLER', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Pablo Ibarrola', { role: 'title' }),
                  p('Taller de diseño de almacén. El mejor valorado de la edición anterior.', { role: 'body', style: { size: 'sm', leading: 165 } }),
                ], { categories: ['taller'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'plataforma', label: 'Plataforma' },
                    { id: 'aplicacion', label: 'Aplicación' },
                    { id: 'taller', label: 'Talleres' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Quién habla', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'argumentario',
        title: 'Convencer al jefe',
        slug: '/convencer-al-jefe',
        purpose: 'Argumentario para pedir el gasto.',
        sections: ({ section, container, stack, h, p, badge, list, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('COPIA Y PEGA', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Para pedir que te lo paguen', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Sabemos que el 70 % de los asistentes viene con presupuesto de empresa y que pedirlo da pereza. Esto es lo que necesitas.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del argumentario', style: { padY: '2xl' } }),

          section('costs', [
            container([
              stack([
                h(2, 'El coste completo', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Entrada anticipada: 290 € hasta el 30 de abril (350 € después).',
                  'Dos noches de hotel en Bilbao: entre 180 € y 260 €.',
                  'Desplazamiento: variable, hay tren directo desde Madrid y Barcelona.',
                  'Comidas incluidas los dos días, cena de networking incluida el jueves.',
                  'Total aproximado desde Madrid: unos 700 € por persona.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Costes', style: { padY: 'xl' } }),

          section('arguments', [
            container([
              h(2, 'Qué responder a las tres objeciones habituales', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('«No hay presupuesto de formación»', [p('Esto no es formación genérica: son dos días con gente que mantiene en producción exactamente los mismos sistemas que nosotros. Traigo notas y hago una sesión interna de una hora al volver, que ya son cuatro personas formadas por el precio de una.', { style: { leading: 175 } })]),
                accordionItem('«Puedes ver las charlas grabadas»', [p('Las charlas se publican, sí, y por eso el valor real está en los pasillos y en los talleres, que no se graban. La mitad de las soluciones que he aplicado en los últimos dos años salieron de una conversación en un café con alguien que ya había pasado por lo mismo.', { style: { leading: 175 } })]),
                accordionItem('«Son dos días fuera»', [p('Son jueves y viernes, y el equipo está cubierto. A cambio, vuelvo con contactos en empresas que han resuelto el problema de la ingesta que llevamos arrastrando desde enero.', { style: { leading: 175 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Objeciones', style: { bg: '#e6ecf6', padY: 'xl' } }),
        ],
      },
      {
        key: 'inscripcion',
        title: 'Inscripción',
        slug: '/inscripcion',
        purpose: 'Precios por tramo y alta.',
        sections: ({ section, container, stack, grid, card, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('420 PLAZAS · SIN AMPLIACIÓN', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Inscripción', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -3 } }),
                p('El aforo no se amplía nunca. En 2025 se agotó a mediados de septiembre.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de inscripción', style: { padY: '2xl' } }),

          section('prices', [
            container([
              grid([
                card([
                  badge('290 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Anticipada', { role: 'title' }),
                  p('Hasta el 30 de abril. Incluye talleres, comidas y cena del jueves.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'primary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'md' } }),
                card([
                  badge('350 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'General', { role: 'title' }),
                  p('Desde el 1 de mayo y hasta agotar plazas.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('120 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Estudiantes y sin empleo', { role: 'title' }),
                  p('Cuarenta plazas reservadas. Basta con decirlo, no pedimos justificante.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'md', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Tramos de precio', style: { padY: 'xl' } }),

          section('signup', [
            container([
              stack([
                h(2, 'Reservar plaza', { style: { size: '2xl', weight: 'bold' } }),
                p('Si necesitas factura a nombre de empresa o inscribir a un grupo, dilo aquí y lo gestionamos por correo.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'empresa', label: 'Empresa y datos de facturación, si aplica', kind: 'text' },
                  { name: 'talleres', label: 'Qué talleres te interesan y necesidades de accesibilidad', kind: 'textarea' },
                ], 'Reservar plaza'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Alta', style: { bg: '#e6ecf6', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'evento',
    industry: ['congreso', 'conferencia', 'tecnología', 'formación'],
    styleTags: ['geometrico', 'luminoso', 'minimal'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Congreso profesional con programa por vías, ponentes filtrables y una página de argumentario para que el asistente consiga que se lo paguen. Para eventos que se venden a quien no decide el gasto.',
    shortDescription: 'Congreso con programa y argumentario.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    themePresetId: 'bento',
  },
);

// ── 3. Masía Olivar ─────────────────────────────────────────────────────────
//
// Finca para bodas. Se visita antes de contratar, así que todo empuja a la
// visita: hero con la finca, espacios, precios por temporada y agenda.

const masiaOlivar = defineTemplate(
  {
    id: 'masia-olivar',
    name: 'Masía Olivar',
    templateId: 'clay',
    theme: {
      primary: '#7d6b4f', secondary: '#9a7b52', background: '#faf7f2', text: '#33291d',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Manrope',
      scale: 1.08, radius: 22, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Masía Olivar · Finca para bodas', description: 'Masía del siglo XVIII para bodas de hasta 160 invitados, en el Penedés.' },
    shell: ({ section, container, row, stack, h, p, link, button, to }) => ({
      // Cabecera centrada y serena: una finca se elige por cómo se siente.
      header: section('header', [
        container([
          stack([
            h(2, 'Masía Olivar', { style: { size: '2xl', weight: 'regular', align: 'center', tracking: -1 } }),
            row([
              link('La finca', to('finca')),
              link('Precios', to('precios')),
              link('Visitas', to('visitas')),
              button('Pedir fecha', to('visitas'), 'primary'),
            ], { gap: 'lg', justify: 'center', align: 'center', wrap: true, name: 'Navegación' }),
          ], { gap: 'sm', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      footer: section('footer', [
        container([
          stack([
            h(3, 'Masía Olivar', { style: { size: '2xl', weight: 'regular', align: 'center' } }),
            p('Camí de l’Olivar s/n · 08770 Sant Sadurní d’Anoia\nbodas@masiaolivar.com · +34 938 000 000', { style: { size: 'sm', align: 'center', leading: 175 } }),
            row([
              link('La finca y sus espacios', to('finca')),
              link('Precios por temporada', to('precios')),
              link('Reservar una visita', to('visitas')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('© 2026 Masía Olivar · Una sola boda al día, siempre', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#efe8dd', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La finca y la promesa de exclusividad.',
        home: true,
        sections: ({ section, container, stack, row, stat, grid, card, h, p, badge, actions, button, quote, to }) => [
          // La promesa ocupa la página entera y las cifras de la finca van
          // debajo en fila: quien busca sitio para una boda compara aforo,
          // hectáreas y habitaciones antes que cualquier adjetivo.
          section('hero', [
            container([
              badge('MASÍA DEL SIGLO XVIII · PENEDÉS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'Una sola boda al día, y la finca entera es vuestra', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
              p('No compartiréis jardín, ni aparcamiento, ni personal con otra celebración. Es la razón de que sólo hagamos cuarenta bodas al año y de que se reserve con doce o catorce meses de antelación.', { style: { size: 'lg', leading: 180, width: 'content' } }),
              actions([
                button('Reservar una visita', to('visitas'), 'primary'),
                button('Ver precios', to('precios'), 'secondary'),
              ]),
              row([
                stat('160', 'invitados como máximo'),
                stat('7 ha', 'de viñedo'),
                stat('8', 'habitaciones incluidas'),
                stat('40', 'bodas al año'),
              ], { justify: 'between', wrap: true, style: { marginY: 'xl' } }),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('spaces', [
            container([
              h(2, 'Cuatro espacios', { style: { size: '3xl', weight: 'regular', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('CEREMONIA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'El olivar', { role: 'title' }),
                  p('Cuarenta olivos centenarios y sombra natural a partir de las seis de la tarde.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('APERITIVO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'La era', { role: 'title' }),
                  p('Empedrado del XVIII con vistas al viñedo. Cabe de pie todo el aforo.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('BANQUETE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'El celler', { role: 'title' }),
                  p('Antigua bodega con bóveda de ladrillo. Climatizada, para 160 sentados.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('FIESTA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'El patio', { role: 'title' }),
                  p('Cerrado y aislado acústicamente. Música hasta las tres, con licencia.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Espacios', style: { padY: '2xl' } }),

          section('honest', [
            container([
              stack([
                h(2, 'Lo que conviene saber antes de venir', { style: { size: '2xl', weight: 'regular' } }),
                p('Estamos a cuarenta minutos de Barcelona por autopista y no hay transporte público que llegue hasta aquí: casi todo el mundo contrata autocares. El camino de acceso son ochocientos metros sin asfaltar, transitables con cualquier coche pero incómodos con tacones. Y la licencia de música termina a las tres de la mañana sin excepción, porque hay casas a seiscientos metros.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Advertencias', style: { bg: '#efe8dd', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Visitamos nueve fincas. Fue la única donde nos dijeron lo que no podíamos hacer antes de decirnos el precio.', 'Marta y Gerard · septiembre de 2025', { style: { size: 'xl', italic: true, leading: 175, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'finca',
        title: 'La finca',
        slug: '/la-finca',
        purpose: 'Los espacios en detalle y su capacidad.',
        sections: ({ section, container, stack, collection, card, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('SIETE HECTÁREAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'La finca', { style: { size: '4xl', weight: 'regular', tracking: -2 } }),
                p('Una masía de 1782 restaurada en 2016, rodeada de viñedo en producción.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de la finca', style: { padY: '2xl' } }),

          section('detail', [
            container([
              collection('list', [
                card([
                  badge('CEREMONIA · HASTA 160', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'El olivar', { role: 'title', style: { size: 'xl' } }),
                  p('Cuarenta olivos de más de doscientos años. Sombra natural desde las seis. Sillas incluidas y punto de luz para música en directo.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['exterior'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('APERITIVO · HASTA 160 DE PIE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'La era', { role: 'title', style: { size: 'xl' } }),
                  p('Empedrado original con vistas al valle. Toldos disponibles y calefactores en invierno.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['exterior'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('BANQUETE · HASTA 160 SENTADOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'El celler', { role: 'title', style: { size: 'xl' } }),
                  p('Bóveda de ladrillo de doce metros, climatizada. Cocina profesional anexa para el catering.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['interior'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('ALOJAMIENTO · 16 PERSONAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Las habitaciones', { role: 'title', style: { size: 'xl' } }),
                  p('Ocho dobles en la masía, incluidas en todos los paquetes para la noche de la boda.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['interior'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos los espacios',
                  categories: [
                    { id: 'exterior', label: 'Exterior' },
                    { id: 'interior', label: 'Interior' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Espacios en detalle', style: { padY: 'xl' } }),

          section('included', [
            container([
              stack([
                h(2, 'Qué incluye siempre el alquiler', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Uso exclusivo de toda la finca desde las 11:00 hasta las 4:00.',
                  'Mobiliario de ceremonia, aperitivo y banquete.',
                  'Las ocho habitaciones la noche de la boda.',
                  'Personal de finca y coordinación del día.',
                  'Aparcamiento para 80 coches y zona de autocares.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Incluido', style: { bg: '#efe8dd', padY: '2xl' } }),
        ],
      },
      {
        key: 'precios',
        title: 'Precios',
        slug: '/precios',
        purpose: 'Tarifas por temporada y condiciones.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('SÓLO ALQUILER DE FINCA', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Precios', { style: { size: '4xl', weight: 'regular', align: 'center', tracking: -2 } }),
                p('El catering va aparte y lo eliges tú de una lista de cinco. No cobramos comisión por ello, que es lo que hace que muchas fincas parezcan más baratas de lo que son.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precios', style: { padY: '2xl' } }),

          section('rates', [
            container([
              grid([
                card([
                  badge('9.800 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Temporada alta', { role: 'title' }),
                  p('De mayo a septiembre, sábados. Es cuando se reserva el 70 % del año.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('7.400 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Temporada media', { role: 'title' }),
                  p('Abril y octubre, y viernes o domingos de temporada alta.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('5.600 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Temporada baja', { role: 'title' }),
                  p('De noviembre a marzo. El celler está climatizado y funciona muy bien en invierno.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Tarifas', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'Condiciones', { style: { size: '2xl', weight: 'regular', marginY: 'md' } }),
              accordion([
                accordionItem('¿Qué catering puedo traer?', [p('Uno de los cinco de nuestra lista, todos con cocina probada en la finca. No cobramos comisión a ninguno y sus presupuestos los negociáis directamente vosotros.', { style: { leading: 180 } })]),
                accordionItem('¿Cómo se reserva la fecha?', [p('Con el 30 % a la firma. El resto, treinta días antes. La fecha no se bloquea sin señal, ni siquiera unos días.', { style: { leading: 180 } })]),
                accordionItem('¿Y si llueve?', [p('El celler tiene aforo para los 160 sentados, así que la boda entera cabe dentro. Se decide a las 12:00 del mismo día y no cuesta nada.', { style: { leading: 180 } })]),
                accordionItem('¿Hay límite de horario?', [p('La música termina a las 3:00 y la finca se desaloja a las 4:00. Es licencia municipal y no se puede ampliar.', { style: { leading: 180 } })]),
              ], { multiple: true, firstOpen: true, icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { bg: '#efe8dd', padY: 'xl' } }),
        ],
      },
      {
        key: 'visitas',
        title: 'Visitas',
        slug: '/visitas',
        purpose: 'Agendar una visita y consultar fechas.',
        sections: ({ section, container, stack, columns, column, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('VISITAS CON CITA · SÁBADOS POR LA MAÑANA', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Venid a verla', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -2 } }),
                p('Una hora recorriendo la finca con nosotros, sin prisa y sin compromiso. Es la única forma de saber si es vuestro sitio.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de visitas', style: { padY: '2xl' } }),

          section('booking', [
            container([
              columns('60-40', [
                column([
                  h(2, 'Pedir visita', { style: { size: '2xl', weight: 'regular' } }),
                  p('Contestamos en 48 horas con la disponibilidad de fechas de vuestro año.', {}),
                  form([
                    { name: 'nombres', label: 'Vuestros nombres', kind: 'text', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                    { name: 'fecha', label: 'Fecha aproximada de boda y número de invitados', kind: 'textarea', required: true },
                  ], 'Pedir visita'),
                ], { gap: 'md' }),
                column([
                  h(2, 'Disponibilidad', { style: { size: '2xl', weight: 'regular' } }),
                  list([
                    '2026: quedan 4 sábados, todos de temporada baja.',
                    '2027: agenda abierta desde enero.',
                    'Viernes y domingos con más disponibilidad.',
                    'Se reservan cuarenta bodas al año como máximo.',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Visita y agenda', style: { bg: '#efe8dd', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'evento',
    industry: ['bodas', 'finca', 'celebraciones', 'hostelería'],
    styleTags: ['calido', 'organico', 'editorial'],
    interactionTags: ['filtros', 'acordeon', 'formulario'],
    description: 'Finca de bodas con espacios detallados por capacidad, precios por temporada, condiciones sin letra pequeña y agenda de visitas. Para negocios que se contratan después de una visita presencial.',
    shortDescription: 'Finca de bodas con precios y visitas.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    themePresetId: 'clay',
  },
);

// ── 4. Abierta ──────────────────────────────────────────────────────────────
//
// Feria de diseño y edición independiente. Tiene dos públicos —quien visita y
// quien expone— y una convocatoria con plazo, que es lo que manda la estructura.

const abierta = defineTemplate(
  {
    id: 'abierta-feria',
    name: 'Abierta',
    templateId: 'liquid',
    theme: {
      primary: '#be123c', secondary: '#0f766e', background: '#fffbf7', text: '#1c1917',
      font: 'Manrope', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.06, radius: 18, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'soft', border: 'hairline',
    },
    seo: { title: 'Abierta 2026 · Feria de edición independiente', description: 'Dos días de edición independiente, fanzine y obra gráfica en Zaragoza.' },
    shell: ({ section, container, row, stack, columns, column, h, p, badge, link, button, to }) => ({
      // Marca a la izquierda con la edición pegada, y a la derecha los dos
      // caminos: visitar o exponer. Son públicos distintos y compiten por el
      // mismo espacio de cabecera.
      header: section('header', [
        container([
          row([
            row([
              h(2, 'Abierta', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
              badge('9ª EDICIÓN · 16-17 MAYO', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
            ], { gap: 'sm', align: 'center', name: 'Marca' }),
            row([
              link('Visitar', to('visitar')),
              link('Expositores', to('expositores')),
              button('Convocatoria', to('convocatoria'), 'primary'),
            ], { gap: 'md', align: 'center', wrap: true, name: 'Navegación' }),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', border: 'hairline' } }),

      // Pie a dos columnas por público, con el plazo de convocatoria destacado.
      footer: section('footer', [
        container([
          columns('50-50', [
            column([
              badge('VISITANTES', { style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
              h(3, 'Entrada libre', { style: { size: 'xl' } }),
              p('16 y 17 de mayo · 11:00 a 20:00\nAntigua Azucarera, Zaragoza', { style: { size: 'sm', leading: 175 } }),
              link('Cómo llegar y programa', to('visitar')),
            ], { gap: 'xs' }),
            column([
              badge('EXPOSITORES', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
              h(3, 'Convocatoria abierta hasta el 28 de febrero', { style: { size: 'xl' } }),
              p('90 mesas · 120 € la mesa doble\nSelección por comité', { style: { size: 'sm', leading: 175 } }),
              link('Bases y solicitud', to('convocatoria')),
            ], { gap: 'xs' }),
          ], { mobile: 'stack' }),
          p('Abierta · Organiza Asociación Cultural Papel Roto · hola@feriaabierta.org · © 2026', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#fbeae2', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué es la feria y sus dos públicos.',
        home: true,
        sections: ({ section, container, stack, grid, card, h, p, badge, actions, button, row, stat, quote, to }) => [
          // Rótulo, titular, texto y las tres claves en rejilla: la feria se
          // entiende por qué hay dentro, no por un eslogan.
          section('hero', [
            container([
              badge('9ª EDICIÓN · 16 Y 17 DE MAYO · ZARAGOZA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
              h(1, 'Noventa mesas de edición independiente', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
              p('Fanzine, obra gráfica, autoedición y pequeñas editoriales. Dos días, entrada libre y una nave de mil metros donde se puede hablar con quien ha hecho cada cosa que hay sobre la mesa.', { style: { size: 'lg', leading: 175, width: 'content' } }),
              actions([
                button('Ver expositores', to('expositores'), 'primary'),
                button('Quiero una mesa', to('convocatoria'), 'secondary'),
              ]),
              grid([
                card([
                  h(3, 'Entrada libre', { role: 'title' }),
                  p('Los dos días, sin invitación ni registro previo. Nunca ha costado entrar y nunca costará.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, 'Mesa a 120 €', { role: 'title' }),
                  p('Precio único, sin comisión sobre ventas. Lo que vendas es tuyo entero.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, 'Selección por comité', { role: 'title' }),
                  p('Cinco personas ajenas a la organización eligen las noventa mesas entre unas trescientas solicitudes.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md', style: { marginY: 'xl' } }),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('90', 'mesas'),
                stat('9', 'ediciones'),
                stat('4.200', 'visitantes en 2025'),
                stat('0 €', 'de entrada'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('why', [
            container([
              stack([
                h(2, 'Por qué el comité es ajeno', { style: { size: '2xl', weight: 'bold' } }),
                p('Quien organiza una feria acaba invitando a sus amigos, aunque no quiera. Por eso desde la cuarta edición la selección la hacen cinco personas que no forman parte de la organización, que cambian cada dos años y que ven las solicitudes sin el nombre del expositor. Se nota en que cada año hay gente que nadie conocía.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Selección', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Es la única feria donde he vendido lo suficiente para pagarme el viaje, la mesa y aún volver con dinero.', 'Expositora en 2024 y 2025', { style: { size: 'xl', italic: true, leading: 175, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: '#fbeae2', padY: '2xl' } }),
        ],
      },
      {
        key: 'visitar',
        title: 'Visitar',
        slug: '/visitar',
        purpose: 'Horarios, programa y cómo llegar.',
        sections: ({ section, container, columns, column, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('ENTRADA LIBRE · 11:00 A 20:00', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Visitar la feria', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Antigua Azucarera de Zaragoza, nave 2. Se puede entrar y salir todas las veces que quieras.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de visita', style: { padY: '2xl' } }),

          section('programme', [
            container([
              timeline([
                milestone('Apertura de puertas', [p('Los dos días. La primera hora es la más tranquila para hablar con la gente.', { style: { leading: 175 } })], { eyebrow: 'SÁB Y DOM · 11:00' }),
                milestone('Charla: autoedición y distribución', [p('Con tres editoras independientes contando números reales de sus tiradas.', { style: { leading: 175 } })], { eyebrow: 'SÁBADO · 13:00' }),
                milestone('Taller de risografía', [p('Plazas limitadas, se apunta uno en la mesa de información al llegar.', { style: { leading: 175 } })], { eyebrow: 'SÁBADO · 17:00' }),
                milestone('Mesa redonda: precio y trabajo', [p('Cuánto cuesta hacer un fanzine y cuánto se cobra por él.', { style: { leading: 175 } })], { eyebrow: 'DOMINGO · 12:30' }),
                milestone('Cierre', [p('Los expositores suelen bajar precios la última hora del domingo.', { style: { leading: 175 } })], { eyebrow: 'DOMINGO · 20:00' }),
              ], { variant: 'horizontal' }),
            ], { width: 'wide' }),
          ], { name: 'Programa', style: { padY: 'xl' } }),

          section('access', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Cómo llegar', { style: { size: '2xl', weight: 'bold' } }),
                  list([
                    'Tranvía: línea 1, parada Academia General Militar.',
                    'Autobús: líneas 42 y 44.',
                    'A pie desde el centro: veinticinco minutos por la ribera.',
                    'Aparcamiento gratuito en el recinto.',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Accesibilidad', { style: { size: '2xl', weight: 'bold' } }),
                  list([
                    'Nave sin escalones y con aseos adaptados.',
                    'Pasillos de metro y medio entre mesas.',
                    'Interpretación en lengua de signos en las dos charlas.',
                    'Espacio de descanso con sillas y sin música.',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Acceso', style: { bg: '#fbeae2', padY: '2xl' } }),
        ],
      },
      {
        key: 'expositores',
        title: 'Expositores',
        slug: '/expositores',
        purpose: 'Quién estará en cada edición.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('90 MESAS SELECCIONADAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Quién estará', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('La lista completa se publica en abril. Estos son algunos de los confirmados.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de expositores', style: { padY: '2xl' } }),

          section('list', [
            container([
              collection('grid', [
                card([
                  badge('FANZINE · BILBAO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Prensa Torcida', { role: 'title' }),
                  p('Fanzine de crónica local, doce números publicados a mano.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['fanzine'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('FANZINE · MADRID', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Cuaderno Roto', { role: 'title' }),
                  p('Autoedición sobre barrio y memoria. Tiradas de cien ejemplares.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['fanzine'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('GRÁFICA · VALENCIA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Taller Serigrafía Nueve', { role: 'title' }),
                  p('Obra gráfica original y carteles impresos a mano, cuatro tintas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['grafica'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('GRÁFICA · PORTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Risoteca', { role: 'title' }),
                  p('Risografía a dos y tres tintas. Vienen desde 2021 todos los años.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['grafica'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('EDITORIAL · BARCELONA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Ediciones Contraluz', { role: 'title' }),
                  p('Ensayo breve y poesía. Catálogo de veintidós títulos.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['editorial'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('EDITORIAL · ZARAGOZA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Papel Roto', { role: 'title' }),
                  p('La editorial que organiza la feria. Cómic y libro ilustrado.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['editorial'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'fanzine', label: 'Fanzine' },
                    { id: 'grafica', label: 'Obra gráfica' },
                    { id: 'editorial', label: 'Editoriales' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Confirmados', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'convocatoria',
        title: 'Convocatoria',
        slug: '/convocatoria',
        purpose: 'Bases, plazos y solicitud de mesa.',
        sections: ({ section, container, stack, h, p, badge, list, accordion, accordionItem, form }) => [
          section('hero', [
            container([
              stack([
                badge('PLAZO HASTA EL 28 DE FEBRERO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Pedir una mesa', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Noventa mesas y unas trescientas solicitudes cada año. La selección la hace un comité ajeno a la organización y sin ver nombres.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de convocatoria', style: { padY: '2xl' } }),

          section('bases', [
            container([
              stack([
                h(2, 'Bases', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Mesa doble de 180 × 80 cm: 120 €, con dos sillas y punto de luz.',
                  'Se paga sólo si te seleccionan, nunca al solicitar.',
                  'Sin comisión sobre ventas: lo que vendas es íntegramente tuyo.',
                  'Obra propia o editada por ti. No se admite reventa de terceros.',
                  'Diez mesas reservadas a quien nunca ha expuesto en Abierta.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Bases', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Dudas de la convocatoria', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Cuándo se resuelve?', [p('El 20 de marzo, por correo, tanto si es sí como si es no. No publicamos lista de rechazados.', { style: { leading: 180 } })]),
                accordionItem('¿Puedo compartir mesa?', [p('Sí, hasta dos proyectos por mesa. Se solicita conjuntamente y se indica en el formulario.', { style: { leading: 180 } })]),
                accordionItem('¿Hay ayuda para el desplazamiento?', [p('Hay seis becas de 200 € para proyectos que vengan de fuera de Aragón. Se piden en el mismo formulario y las decide el mismo comité.', { style: { leading: 180 } })]),
                accordionItem('¿Y si me seleccionan y no puedo ir?', [p('Avísanos antes del 15 de abril y se devuelve el importe entero. Después, la mesa pasa a lista de espera y no se devuelve.', { style: { leading: 180 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas', style: { bg: '#fbeae2', padY: 'xl' } }),

          section('apply', [
            container([
              stack([
                h(2, 'Solicitud', { style: { size: '2xl', weight: 'bold' } }),
                p('El comité valora sobre todo el proyecto editorial, no el número de seguidores.', {}),
                form([
                  { name: 'proyecto', label: 'Nombre del proyecto o editorial', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'descripcion', label: 'Qué haces, qué llevarías a la mesa y desde dónde vienes', kind: 'textarea', required: true },
                  { name: 'beca', label: 'Si solicitas beca de desplazamiento, cuéntanoslo aquí', kind: 'textarea' },
                ], 'Enviar solicitud'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Solicitud', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'evento',
    industry: ['feria', 'edición independiente', 'cultura', 'diseño'],
    styleTags: ['calido', 'geometrico', 'luminoso'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Feria cultural con dos recorridos —visitar y exponer—, convocatoria con bases y plazo, y programa por horas. Para eventos con convocatoria abierta que necesitan atender a públicos con intereses distintos.',
    shortDescription: 'Feria con convocatoria y programa.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'immersive',
    isNew: true,
    themePresetId: 'bento',
  },
);

export const EVENTO_TEMPLATES: readonly TemplateManifest[] = [
  sonora, nodo, masiaOlivar, abierta,
];
