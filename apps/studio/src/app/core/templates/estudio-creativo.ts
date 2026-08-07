import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Estudios creativos.
 *
 * Un estudio no vende un producto sino criterio, y eso se demuestra enseñando
 * cómo se trabaja, no sólo qué salió. De ahí que las cuatro plantillas dediquen
 * una página entera al método y que ninguna abra con una rejilla de logotipos:
 * el escaparate de clientes es lo que hace que todos los estudios parezcan el
 * mismo.
 */

// ── 1. Forma Estudio ────────────────────────────────────────────────────────
//
// Diseño gráfico y marca. Hero sin envoltorio: el titular ocupa la página.
// Casos con resultado medible, método en pestañas y tarifas abiertas.

const formaEstudio = defineTemplate(
  {
    id: 'forma-estudio',
    name: 'Forma Estudio',
    templateId: 'brutal',
    theme: {
      primary: '#101010', secondary: '#ff4d2e', background: '#f2f2ef', text: '#101010',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.14, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'compact', containerWidth: 'wide', surface: 'flat', border: 'thick',
    },
    seo: { title: 'Forma Estudio · Identidad y diseño', description: 'Estudio de identidad para marcas que ya tienen algo que decir.' },
    shell: ({ section, container, row, stack, h, p, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            h(2, 'FORMA', { style: { size: '2xl', weight: 'black', tracking: -1 } }),
            row([
              link('Casos', to('casos')),
              link('Método', to('metodo')),
              link('Tarifas', to('tarifas')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Escribir', to('tarifas'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'md', border: 'thick' } }),

      // Pie de una sola línea horizontal y un bloque de contacto grande.
      footer: section('footer', [
        container([
          stack([
            h(3, 'hola@formaestudio.com', { style: { size: '3xl', weight: 'black', tracking: -2 } }),
            p('Calle Bailén 12, Bilbao · +34 944 000 000', { style: { size: 'sm', upper: true, tracking: 4 } }),
            row([
              link('Casos', to('casos')),
              link('Método', to('metodo')),
              link('Tarifas', to('tarifas')),
              link('Instagram', to('casos')),
            ], { gap: 'lg', wrap: true }),
          ], { gap: 'md' }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: 'primary', color: 'on-primary', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La postura del estudio y los casos.',
        home: true,
        sections: ({ section, container, h, p, badge, actions, button, stack, row, grid, card, stat, collection, to }) => [
          // Hero sin pila envolvente: el titular es la página entera.
          section('hero', [
            container([
              badge('ESTUDIO DE IDENTIDAD · BILBAO', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
              h(1, 'Una marca no es un logotipo. Es una decisión repetida mil veces.', { style: { size: '4xl', weight: 'black', leading: 92, tracking: -4 } }),
              p('Trabajamos con empresas que ya funcionan y necesitan parecerlo. Nada de rebranding para tapar un problema de producto.', { style: { size: 'lg', leading: 155, width: 'content' } }),
              actions([
                button('Ver casos', to('casos'), 'primary'),
                button('Cuánto cuesta', to('tarifas'), 'secondary'),
              ]),
            ], { width: 'wide', gap: 'lg' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('11', 'años de estudio'),
                stat('64', 'identidades entregadas'),
                stat('3', 'personas fijas'),
                stat('0', 'concursos sin pagar'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'secondary', color: 'on-primary', padY: 'xl' } }),

          section('work', [
            container([
              h(2, 'CASOS', { style: { size: '3xl', weight: 'black', tracking: -2, marginY: 'lg' } }),
              collection('featured', [
                card([
                  badge('IDENTIDAD · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Naviera Uribe', { role: 'title', style: { size: '2xl', weight: 'black' } }),
                  p('Una naviera de carga de ochenta años que quería dejar de parecer una empresa de los noventa sin perder a los clientes de siempre. Rehicimos identidad, señalética de flota y toda la documentación operativa. El primer año subieron un 22 % las solicitudes por web.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'xl', border: 'thick' } }),
                card([
                  badge('MARCA · 2024', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Panadería Sagardi', { role: 'title', style: { weight: 'bold' } }),
                  p('De un obrador a cuatro tiendas sin que ninguna pareciera una franquicia.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('EDITORIAL · 2024', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Museo de la Ría', { role: 'title', style: { weight: 'bold' } }),
                  p('Sistema tipográfico para exposiciones que cambia cada seis meses.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
              ], { featuredCount: 1 }),
            ], { width: 'wide' }),
          ], { name: 'Casos destacados', style: { padY: '2xl' } }),

          section('stance', [
            container([
              grid([
                card([
                  h(3, 'No hacemos concursos', { role: 'title', style: { weight: 'bold' } }),
                  p('Trabajar gratis para ganar un cliente es trabajar gratis. Si hay que enseñar algo, se cobra la fase.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  h(3, 'Un proyecto por trimestre', { role: 'title', style: { weight: 'bold' } }),
                  p('Somos tres. Coger cinco a la vez sólo serviría para entregar cinco cosas mediocres.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  h(3, 'Precio en la web', { role: 'title', style: { weight: 'bold' } }),
                  p('Está en la página de tarifas. Si no encaja, mejor saberlo en el minuto uno.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Postura', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'casos',
        title: 'Casos',
        slug: '/casos',
        purpose: 'Proyectos con contexto y resultado.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('SELECCIÓN', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Qué se pedía, qué hicimos y qué cambió', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de casos', style: { padY: '2xl' } }),

          section('cases', [
            container([
              collection('list', [
                card([
                  badge('NAVIERA · IDENTIDAD COMPLETA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Naviera Uribe', { role: 'title', style: { size: 'xl', weight: 'black' } }),
                  p('Pedían modernizar sin perder autoridad. Rehicimos marca, señalética de flota y documentación. Solicitudes por web +22 % el primer año.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['identidad'], style: { padY: 'lg', border: 'solid' } }),
                card([
                  badge('ALIMENTACIÓN · MARCA Y ENVASE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Panadería Sagardi', { role: 'title', style: { size: 'xl', weight: 'black' } }),
                  p('Cuatro tiendas que no debían parecer una cadena. Sistema flexible por barrio con un mismo alfabeto. Ticket medio +14 %.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['identidad'], style: { padY: 'lg', border: 'solid' } }),
                card([
                  badge('CULTURA · SISTEMA EDITORIAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Museo de la Ría', { role: 'title', style: { size: 'xl', weight: 'black' } }),
                  p('Un sistema tipográfico que el equipo interno puede recomponer cada exposición sin llamarnos. Ese era el encargo real.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['editorial'], style: { padY: 'lg', border: 'solid' } }),
                card([
                  badge('INDUSTRIA · CATÁLOGO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Ferretería Zubia', { role: 'title', style: { size: 'xl', weight: 'black' } }),
                  p('Catálogo de 900 referencias que antes era un PDF ilegible. Ahora se consulta desde el almacén con el móvil.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['editorial'], style: { padY: 'lg', border: 'solid' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  categories: [
                    { id: 'identidad', label: 'Identidad' },
                    { id: 'editorial', label: 'Editorial' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Todos los casos', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'metodo',
        title: 'Método',
        slug: '/metodo',
        purpose: 'Cómo se trabaja en cada fase.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO FASES · DOCE SEMANAS', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'El método no es un misterio', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
                p('Lo contamos entero porque lo difícil no es el proceso, es ejecutarlo bien.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada del método', style: { padY: '2xl' } }),

          section('phases', [
            container([
              tabs([
                tab('01 · Entender', [
                  card([
                    badge('SEMANAS 1-3', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Entrevistas y auditoría', { role: 'title', style: { weight: 'bold' } }),
                    p('Hablamos con dirección, con ventas y con tres clientes tuyos. Revisamos todo lo que ya existe. Sale un documento de diagnóstico que a veces basta para no seguir.', { role: 'body', style: { leading: 160 } }),
                  ], { style: { padY: 'lg', border: 'solid' } }),
                ]),
                tab('02 · Decidir', [
                  card([
                    badge('SEMANAS 4-5', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Territorio y plataforma', { role: 'title', style: { weight: 'bold' } }),
                    p('Dos territorios posibles, con sus consecuencias. Se elige uno y se firma. Aquí es donde se decide todo lo demás.', { role: 'body', style: { leading: 160 } }),
                  ], { style: { padY: 'lg', border: 'solid' } }),
                ]),
                tab('03 · Diseñar', [
                  card([
                    badge('SEMANAS 6-10', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Sistema completo', { role: 'title', style: { weight: 'bold' } }),
                    p('Marca, tipografía, color, rejilla y aplicaciones reales. No enseñamos mockups: enseñamos las piezas que vas a usar el lunes.', { role: 'body', style: { leading: 160 } }),
                  ], { style: { padY: 'lg', border: 'solid' } }),
                ]),
                tab('04 · Entregar', [
                  card([
                    badge('SEMANAS 11-12', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Manual y traspaso', { role: 'title', style: { weight: 'bold' } }),
                    p('Archivos abiertos, manual corto y una sesión con tu equipo. Si necesitas el manual de doscientas páginas, no somos tu estudio.', { role: 'body', style: { leading: 160 } }),
                  ], { style: { padY: 'lg', border: 'solid' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Fases', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'tarifas',
        title: 'Tarifas',
        slug: '/tarifas',
        purpose: 'Precios públicos y cómo empezar.',
        sections: ({ section, container, stack, grid, card, h, p, badge, form, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('PRECIOS PÚBLICOS', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Lo que cuesta, sin llamar', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
                p('Son rangos reales de los últimos dos años. El presupuesto final se cierra por escrito antes de empezar.', { style: { size: 'lg', leading: 155 } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de tarifas', style: { padY: '2xl' } }),

          section('pricing', [
            container([
              grid([
                card([
                  badge('DESDE 4.500 €', { role: 'eyebrow', style: { size: 'lg', weight: 'black', color: 'secondary' } }),
                  h(3, 'Diagnóstico', { role: 'title', style: { weight: 'bold' } }),
                  p('Sólo la fase de entender. Tres semanas y un documento con lo que hay que arreglar. Se descuenta si sigues.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'thick' } }),
                card([
                  badge('12.000 — 22.000 €', { role: 'eyebrow', style: { size: 'lg', weight: 'black', color: 'secondary' } }),
                  h(3, 'Identidad completa', { role: 'title', style: { weight: 'bold' } }),
                  p('Las cuatro fases. Doce semanas. Es el noventa por ciento de lo que hacemos.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'thick', bg: 'secondary', color: 'on-primary' } }),
                card([
                  badge('1.800 €/MES', { role: 'eyebrow', style: { size: 'lg', weight: 'black', color: 'secondary' } }),
                  h(3, 'Acompañamiento', { role: 'title', style: { weight: 'bold' } }),
                  p('Después de la entrega, para equipos que necesitan mano de obra de diseño con criterio.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'thick' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Planes', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'CONDICIONES', { style: { size: '2xl', weight: 'black', tracking: -1, marginY: 'md' } }),
              accordion([
                accordionItem('¿Cómo se paga?', [p('Cuarenta por ciento al firmar, treinta al cerrar territorio y treinta a la entrega.', { style: { leading: 160 } })]),
                accordionItem('¿Y si no me gusta nada?', [p('Después de la fase de diagnóstico puedes parar y te llevas el documento. Después de cerrar territorio, no: ahí ya está decidido lo que importa.', { style: { leading: 160 } })]),
                accordionItem('¿Trabajáis fuera de Bilbao?', [p('Sí, casi la mitad. Las entrevistas iniciales las hacemos presenciales aunque haya que viajar; el resto por vídeo.', { style: { leading: 160 } })]),
              ], { icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { padY: 'xl' } }),

          section('contact', [
            container([
              stack([
                h(2, 'Cuéntanos qué tienes', { style: { size: '2xl', weight: 'black', tracking: -1 } }),
                p('Respondemos en dos días laborables con una primera valoración de encaje.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'proyecto', label: 'Qué necesitas y para cuándo', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Contacto', style: { bg: 'primary', color: 'on-primary', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'estudio-creativo',
    industry: ['diseño gráfico', 'identidad', 'branding', 'estudio'],
    styleTags: ['brutalista', 'tipografico', 'geometrico'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Estudio de identidad con casos medidos, método por fases en pestañas y tarifas públicas. Para estudios que prefieren filtrar clientes en la web antes que en la primera reunión.',
    shortDescription: 'Estudio de identidad con tarifas públicas.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    featured: true,
    themePresetId: 'brutalist',
  },
);

// ── 2. Grano Fotografía ─────────────────────────────────────────────────────
//
// Estudio de fotografía. La página es el porfolio, así que el hero es mínimo y
// el peso lo lleva la serie. Dos secciones de contenedor en el hero, servicios
// por tipo de encargo y una página de precios por sesión.

const granoFotografia = defineTemplate(
  {
    id: 'grano-fotografia',
    name: 'Grano Fotografía',
    templateId: 'minimal',
    theme: {
      primary: '#2b2b2b', secondary: '#b08d57', background: '#ffffff', text: '#1a1a1a',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Inter',
      scale: 0.98, radius: 2, buttonStyle: 'square', shadow: 'none',
      spacing: 'airy', containerWidth: 'full', surface: 'flat', border: 'none',
    },
    seo: { title: 'Grano · Fotografía de producto y retrato', description: 'Estudio de fotografía en Sevilla: producto, retrato y documental.' },
    shell: ({ section, container, row, stack, h, p, link, social, to }) => ({
      header: section('header', [
        container([
          row([
            h(2, 'grano', { style: { size: 'xl', weight: 'medium', tracking: -1 } }),
            row([
              link('Series', to('series')),
              link('Encargos', to('encargos')),
              link('Estudio', to('estudio')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'md' } }),

      // Pie a dos alturas: contacto grande y una fila fina de enlaces.
      footer: section('footer', [
        container([
          stack([
            h(3, 'Trabajamos por encargo en toda Andalucía', { style: { size: 'xl', weight: 'regular', leading: 140 } }),
            p('estudio@granofoto.es · +34 954 000 000\nCalle Feria 45, Sevilla', { style: { size: 'sm', leading: 170 } }),
            social([
              { network: 'instagram', href: 'https://instagram.com' },
              { network: 'behance', href: 'https://behance.net' },
            ]),
          ], { gap: 'sm' }),
          p('© 2026 Grano Fotografía', { style: { size: 'xs', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#f4f4f2', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Las series y el tipo de encargo.',
        home: true,
        sections: ({ section, container, stack, row, collection, card, grid, h, p, badge, button, actions, quote, to }) => [
          // Hero de dos contenedores: el enunciado arriba, la serie inmediatamente
          // después. En un estudio de fotografía, la portada es el trabajo.
          section('hero', [
            container([
              badge('ESTUDIO EN SEVILLA · DESDE 2015', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'Fotografía que aguanta el zoom', { style: { size: '4xl', weight: 'regular', leading: 100, tracking: -3 } }),
            ], { width: 'wide', gap: 'sm' }),
            container([
              row([
                p('Producto, retrato corporativo y documental de empresa. Trabajamos con luz continua y sin retoque agresivo: lo que se ve es lo que había.', { style: { size: 'lg', leading: 165, width: 'content' } }),
                actions([
                  button('Ver series', to('series'), 'primary'),
                  button('Pedir presupuesto', to('encargos'), 'secondary'),
                ]),
              ], { justify: 'between', align: 'end', wrap: true }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('series', [
            container([
              collection('horizontal', [
                card([
                  badge('PRODUCTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Cerámica de Triana', { role: 'title', style: { size: 'xl' } }),
                  p('Cuarenta piezas para catálogo, fondo neutro y luz lateral dura. Tres días de estudio.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('RETRATO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Bufete Alameda', { role: 'title', style: { size: 'xl' } }),
                  p('Veintidós retratos en su propia oficina, en una jornada, sin montar plató.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('DOCUMENTAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Astillero de Coria', { role: 'title', style: { size: 'xl' } }),
                  p('Seis meses siguiendo la construcción de un barco de madera.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
              ]),
            ], { width: 'wide' }),
          ], { name: 'Series recientes', style: { padY: 'xl' } }),

          section('approach', [
            container([
              grid([
                card([
                  h(3, 'Luz continua', { role: 'title' }),
                  p('Se ve el resultado mientras se dispara. Nadie espera a revelar para saber si funciona.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg' } }),
                card([
                  h(3, 'Retoque corto', { role: 'title' }),
                  p('Limpieza y color, nada más. Si hace falta reconstruir una foto, es que hay que repetirla.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg' } }),
                card([
                  h(3, 'Entrega en diez días', { role: 'title' }),
                  p('Selección en 48 horas y archivos finales en diez días laborables. Siempre.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'lg' }),
            ], { width: 'contained' }),
          ], { name: 'Cómo trabajamos', style: { bg: '#f4f4f2', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Nos entregaron cuarenta fotos de producto que llevamos usando dos años en web, catálogo y ferias. No hemos tenido que repetir ninguna.', 'Marta Cid · Cerámica de Triana', { style: { size: 'xl', italic: true, leading: 150 } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'series',
        title: 'Series',
        slug: '/series',
        purpose: 'El trabajo agrupado por tipo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                h(1, 'Series', { style: { size: '4xl', weight: 'regular', tracking: -3 } }),
                p('Cada serie indica qué se pedía, cuántas fotos salieron y cuánto duró.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de series', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('grid', [
                card([
                  badge('PRODUCTO · 40 FOTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Cerámica de Triana', { role: 'title' }),
                  p('Catálogo completo de temporada sobre fondo neutro.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['producto'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('PRODUCTO · 26 FOTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Conservas Barbate', { role: 'title' }),
                  p('Bodegón con producto abierto para packaging y redes.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['producto'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('RETRATO · 22 FOTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Bufete Alameda', { role: 'title' }),
                  p('Retrato corporativo en oficina, sin plató y en una jornada.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['retrato'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('RETRATO · 14 FOTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Cooperativa Los Molares', { role: 'title' }),
                  p('Catorce agricultores fotografiados en su propia parcela.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['retrato'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('DOCUMENTAL · 6 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Astillero de Coria', { role: 'title' }),
                  p('Seguimiento de la construcción de un barco de madera.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['documental'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('DOCUMENTAL · 3 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Mercado de la Encarnación', { role: 'title' }),
                  p('El día a día de doce puestos antes de la reforma.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['documental'], hover: 'lift', style: { padY: 'lg', border: 'hairline' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todas',
                  categories: [
                    { id: 'producto', label: 'Producto' },
                    { id: 'retrato', label: 'Retrato' },
                    { id: 'documental', label: 'Documental' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Archivo', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'encargos',
        title: 'Encargos',
        slug: '/encargos',
        purpose: 'Tipos de sesión, precios y presupuesto.',
        sections: ({ section, container, stack, columns, column, grid, card, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('PRESUPUESTO EN 48 HORAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Qué cuesta una sesión', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 100, tracking: -3 } }),
                p('Los precios son por jornada e incluyen estudio, equipo, edición y cesión de derechos para uso comercial.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de encargos', style: { padY: '2xl' } }),

          section('rates', [
            container([
              grid([
                card([
                  badge('650 € / JORNADA', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Producto en estudio', { role: 'title' }),
                  p('Hasta 25 referencias por jornada sobre fondo neutro o con atrezo sencillo.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('850 € / JORNADA', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Retrato en tu oficina', { role: 'title' }),
                  p('Hasta 25 personas. Montamos y desmontamos sin cortar la actividad.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('A MEDIDA', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Documental de empresa', { role: 'title' }),
                  p('Proyectos largos, de un mes en adelante. Se presupuesta por fases.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Tarifas por sesión', style: { padY: 'xl' } }),

          section('request', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Pedir presupuesto', { style: { size: '2xl', weight: 'regular' } }),
                  form([
                    { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'encargo', label: 'Qué hay que fotografiar y cuándo', kind: 'textarea', required: true },
                  ], 'Pedir presupuesto'),
                ], { gap: 'md' }),
                column([
                  h(2, 'Qué incluye siempre', { style: { size: '2xl', weight: 'regular' } }),
                  list([
                    'Estudio, equipo de luz y asistente.',
                    'Selección editada en 48 horas.',
                    'Archivos finales en diez días laborables.',
                    'Cesión de derechos para uso comercial indefinido.',
                    'Repetición sin coste si algo sale mal por nuestra parte.',
                  ], { style: { leading: 190 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Presupuesto', style: { bg: '#f4f4f2', padY: '2xl' } }),
        ],
      },
      {
        key: 'estudio',
        title: 'Estudio',
        slug: '/estudio',
        purpose: 'El espacio, el equipo y el alquiler.',
        sections: ({ section, container, columns, column, stack, row, h, p, badge, list, stat }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('CALLE FERIA 45 · SEVILLA', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                  h(1, 'Ciento veinte metros y seis de altura', { style: { size: '4xl', weight: 'regular', leading: 100, tracking: -3 } }),
                  p('Un antiguo almacén con luz natural por el norte durante todo el día. Se puede alquilar por jornadas si quieres traer a tu propio fotógrafo.', { style: { size: 'lg', leading: 165 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    'Ciclorama de 6 × 4 m',
                    'Luz continua LED y flash',
                    'Mesa de producto motorizada',
                    'Camerino y cocina',
                  ], { style: { leading: 195 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada del estudio', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('120', 'metros cuadrados'),
                stat('6', 'metros de altura'),
                stat('280 €', 'alquiler por jornada'),
                stat('11', 'años en el barrio'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras del estudio', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('team', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Lucía Peña', { style: { size: '2xl', weight: 'regular' } }),
                  p('Producto y bodegón. Viene de la industria conservera y sabe cómo se fotografía algo que hay que abrir para que se entienda.', { style: { leading: 165 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Diego Salas', { style: { size: '2xl', weight: 'regular' } }),
                  p('Retrato y documental. Doce años de prensa antes de montar el estudio, que se notan en la velocidad para trabajar con gente que no quiere ser fotografiada.', { style: { leading: 165 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Quiénes somos', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'estudio-creativo',
    industry: ['fotografía', 'producto', 'retrato', 'estudio'],
    styleTags: ['minimal', 'fotografico', 'editorial'],
    interactionTags: ['filtros', 'galeria', 'formulario', 'contadores'],
    description: 'Estudio de fotografía con archivo filtrable por tipo de encargo, tarifas por jornada y una página del espacio en alquiler. Para estudios que venden jornadas y necesitan cualificar antes de la llamada.',
    shortDescription: 'Estudio de fotografía con tarifas por jornada.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    themePresetId: 'minimal',
  },
);

// ── 3. Pulso Motion ─────────────────────────────────────────────────────────
//
// Estudio de animación y motion. Hero con cifras integradas y demo. Servicios
// en acordeón por formato de entrega, y una página de proceso con línea
// temporal horizontal.

const pulsoMotion = defineTemplate(
  {
    id: 'pulso-motion',
    name: 'Pulso Motion',
    templateId: 'glass',
    theme: {
      primary: '#5b3df5', secondary: '#22d3ee', background: '#0b0a14', text: '#e8e6f5',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.06, radius: 18, buttonStyle: 'pill', shadow: 'strong',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'glass', border: 'hairline',
    },
    seo: { title: 'Pulso · Estudio de motion y animación', description: 'Motion graphics y animación para producto, campaña y evento.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            row([
              h(2, 'Pulso', { style: { size: 'xl', weight: 'bold' } }),
              badge('MOTION', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
            ], { gap: 'sm', align: 'center', name: 'Marca' }),
            row([
              link('Trabajo', to('trabajo')),
              link('Servicios', to('servicios')),
              link('Proceso', to('proceso')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Empezar proyecto', to('servicios'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'md', border: 'hairline' } }),

      // Pie en tres columnas con una nota de disponibilidad arriba.
      footer: section('footer', [
        container([
          badge('AGENDA ABIERTA PARA EL PRIMER TRIMESTRE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
          row([
            stack([
              h(3, 'Pulso Motion'),
              p('Estudio de animación\nMadrid y remoto', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              link('Trabajo reciente', to('trabajo')),
              link('Qué hacemos', to('servicios')),
              link('Cómo trabajamos', to('proceso')),
            ], { gap: 'xs' }),
            stack([
              p('hola@pulsomotion.tv', { style: { size: 'sm' } }),
              p('+34 910 000 000', { style: { size: 'sm' } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true, style: { marginY: 'lg' } }),
          p('© 2026 Pulso Motion', { style: { size: 'xs' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#07060d', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué hace el estudio y para quién.',
        home: true,
        sections: ({ section, container, stack, row, grid, card, h, p, badge, button, actions, stat, to }) => [
          // Hero con las cifras dentro: en motion, el argumento es la capacidad
          // de entrega, y ponerla debajo la desconectaba de la promesa.
          section('hero', [
            container([
              stack([
                badge('ANIMACIÓN Y MOTION GRAPHICS', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Explicar en cuarenta segundos lo que un texto tarda tres páginas', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Hacemos piezas de producto, campaña y evento. Guion, diseño y animación en el mismo sitio, para que nadie tenga que coordinar a tres proveedores.', { style: { size: 'lg', leading: 165 } }),
                actions([
                  button('Ver trabajo', to('trabajo'), 'primary'),
                  button('Pedir presupuesto', to('servicios'), 'ghost'),
                ]),
              ], { gap: 'md' }),
              row([
                stat('120+', 'piezas entregadas'),
                stat('6', 'semanas de media'),
                stat('4', 'animadores en plantilla'),
              ], { justify: 'between', wrap: true, style: { marginY: 'xl' } }),
            ], { width: 'wide' }),
          ], { style: { gradient: { from: '#0b0a14', to: '#1b1440', angle: 145 }, padY: '2xl' } }),

          section('formats', [
            container([
              h(2, 'Tres formatos que sabemos hacer bien', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('30-60 SEGUNDOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Explicativo de producto', { role: 'title' }),
                  p('Para enseñar cómo funciona algo que en captura de pantalla no se entiende.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('15-20 SEGUNDOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Pieza de campaña', { role: 'title' }),
                  p('Versiones para vertical, cuadrado y horizontal desde el mismo guion.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('LOOP', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Escenografía de evento', { role: 'title' }),
                  p('Fondos para pantalla grande y transiciones entre ponencias.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Formatos', style: { padY: '2xl' } }),

          section('why', [
            container([
              stack([
                h(2, 'Por qué el guion va primero', { style: { size: '2xl', weight: 'bold' } }),
                p('La mayoría de las piezas que no funcionan están bien animadas y mal escritas. Por eso la primera semana no se toca el ordenador de diseño: se escribe, se lee en voz alta y se cronometra. Si el guion no aguanta leído, la animación no lo va a salvar.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'El guion primero', style: { bg: '#141227', padY: '2xl' } }),
        ],
      },
      {
        key: 'trabajo',
        title: 'Trabajo',
        slug: '/trabajo',
        purpose: 'Piezas recientes con su encargo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('ÚLTIMOS DOCE MESES', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Piezas y para qué servían', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de trabajo', style: { padY: '2xl' } }),

          section('reel', [
            container([
              collection('grid', [
                card([
                  badge('PRODUCTO · 48 S', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Onda Banca · App de ahorro', { role: 'title' }),
                  p('Explicar la regla de redondeo sin usar una sola cifra en pantalla.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['producto'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('PRODUCTO · 62 S', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Tarima · Software de obra', { role: 'title' }),
                  p('Cinco flujos distintos condensados en una sola pieza para ferias.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['producto'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('CAMPAÑA · 6 PIEZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Fundación Ribera', { role: 'title' }),
                  p('Seis cortes verticales de quince segundos sobre el mismo guion base.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['campana'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('CAMPAÑA · 3 PIEZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Mercado Central', { role: 'title' }),
                  p('Anuncio de reapertura para exterior y redes.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['campana'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('EVENTO · LOOP 12 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Congreso Nodo 26', { role: 'title' }),
                  p('Escenografía de pantalla de 24 metros y transiciones entre charlas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['evento'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('EVENTO · LOOP 8 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Premios Barra', { role: 'title' }),
                  p('Cortinillas de categoría y animación de ganadores en directo.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['evento'], style: { bg: '#141227', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todo',
                  categories: [
                    { id: 'producto', label: 'Producto' },
                    { id: 'campana', label: 'Campaña' },
                    { id: 'evento', label: 'Evento' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Piezas', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'servicios',
        title: 'Servicios',
        slug: '/servicios',
        purpose: 'Qué se contrata y qué cuesta.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 4.000 €', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Qué se contrata exactamente', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Todos los formatos incluyen guion, diseño, animación, música con licencia y dos rondas de cambios.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de servicios', style: { padY: '2xl' } }),

          section('catalog', [
            container([
              accordion([
                accordionItem('Explicativo de producto · desde 6.500 €', [
                  p('Pieza de 30 a 60 segundos con guion propio, diseño de sistema y animación. Seis semanas de principio a fin. Incluye versión subtitulada y corte de 15 segundos para redes.', { style: { leading: 170 } }),
                ]),
                accordionItem('Pack de campaña · desde 8.000 €', [
                  p('De tres a seis piezas cortas a partir de un guion común, adaptadas a vertical, cuadrado y horizontal. Ocho semanas. Es lo que mejor rinde por euro invertido.', { style: { leading: 170 } }),
                ]),
                accordionItem('Escenografía de evento · desde 4.000 €', [
                  p('Loops de fondo, cortinillas y plantillas para que tu equipo componga en directo. Se entrega con dos semanas de margen antes del evento.', { style: { leading: 170 } }),
                ]),
                accordionItem('Retainer mensual · 5.500 €/mes', [
                  p('Para equipos de marketing que necesitan piezas constantes. Incluye cuatro piezas cortas al mes y prioridad de agenda. Mínimo tres meses.', { style: { leading: 170 } }),
                ]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Catálogo de servicios', style: { padY: 'xl' } }),

          section('brief', [
            container([
              stack([
                h(2, 'Contar el proyecto', { style: { size: '2xl', weight: 'bold' } }),
                p('Con la fecha de entrega y el presupuesto aproximado podemos decirte en dos días si encaja.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'brief', label: 'Qué pieza necesitas, para cuándo y con qué presupuesto', kind: 'textarea', required: true },
                ], 'Enviar brief'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Brief', style: { bg: '#141227', padY: '2xl' } }),
        ],
      },
      {
        key: 'proceso',
        title: 'Proceso',
        slug: '/proceso',
        purpose: 'Las seis semanas, semana a semana.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('SEIS SEMANAS TIPO', { style: { size: 'xs', upper: true, tracking: 10, color: 'secondary' } }),
                h(1, 'Dónde están los puntos de no retorno', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Los cambios cuestan poco en la semana dos y muchísimo en la cinco. Por eso el calendario dice exactamente cuándo hay que decidir cada cosa.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del proceso', style: { padY: '2xl' } }),

          section('weeks', [
            container([
              timeline([
                milestone('Guion y cronometraje', [p('Se escribe y se lee en voz alta con cronómetro. Cambiar aquí no cuesta nada.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 1' }),
                milestone('Guion gráfico', [p('Cada plano dibujado con su texto. Última oportunidad de mover la estructura.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 2' }),
                milestone('Diseño de fotogramas clave', [p('Tres o cuatro fotogramas acabados que fijan el aspecto de toda la pieza.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 3' }),
                milestone('Animación', [p('Aquí ya no se cambia el guion. Se anima lo aprobado.', { style: { leading: 165 } })], { eyebrow: 'SEMANAS 4-5' }),
                milestone('Sonido y entrega', [p('Música, locución y masterizado. Se entregan todos los formatos a la vez.', { style: { leading: 165 } })], { eyebrow: 'SEMANA 6' }),
              ], { variant: 'horizontal' }),
            ], { width: 'wide' }),
          ], { name: 'Semana a semana', style: { padY: 'xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Reglas del juego', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Dos rondas de cambios incluidas por fase.',
                  'Una ronda extra se factura a 480 € y suma una semana.',
                  'El guion aprobado no se reabre después de la semana tres.',
                  'Los archivos de proyecto se entregan si se pide al firmar.',
                ], { style: { leading: 190, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reglas', style: { bg: '#141227', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'estudio-creativo',
    industry: ['animación', 'motion graphics', 'audiovisual', 'estudio'],
    styleTags: ['oscuro', 'geometrico', 'tipografico'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Estudio de motion con catálogo de servicios en acordeón, calendario de seis semanas con puntos de no retorno y reglas de cambios. Para estudios que necesitan gestionar expectativas antes de firmar.',
    shortDescription: 'Estudio de animación con proceso cerrado.',
    colorMode: 'dark',
    complexity: 'immersive',
    interactionLevel: 'immersive',
    isNew: true,
    themePresetId: 'glass',
  },
);

// ── 4. Cinta Sonido ─────────────────────────────────────────────────────────
//
// Estudio de grabación y postproducción de audio. Hero a dos columnas con la
// sala como argumento. Salas en pestañas, tarifas por bloque horario y una
// página de créditos discográficos.

const cintaSonido = defineTemplate(
  {
    id: 'cinta-sonido',
    name: 'Cinta Sonido',
    templateId: 'bento',
    theme: {
      primary: '#c2410c', secondary: '#0f766e', background: '#1c1917', text: '#e7e5e4',
      font: 'Manrope', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.02, radius: 12, buttonStyle: 'rounded', shadow: 'strong',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'raised', border: 'solid',
    },
    seo: { title: 'Cinta · Estudio de grabación', description: 'Dos salas, cinta analógica y mezcla en Zaragoza.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      // Cabecera con la disponibilidad al lado de la marca: en un estudio de
      // grabación, la primera pregunta siempre es si hay fechas libres.
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'CINTA', { style: { size: 'xl', weight: 'bold', tracking: 6 } }),
              badge('ESTUDIO DE GRABACIÓN · ZARAGOZA', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
            ], { gap: 'none' }),
            row([
              link('Salas', to('salas')),
              link('Tarifas', to('tarifas')),
              link('Créditos', to('creditos')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Consultar fechas', to('tarifas'), 'primary')]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: '#141210', padY: 'md' } }),

      // Pie apilado con la marca grande y dos filas de enlaces.
      footer: section('footer', [
        container([
          stack([
            h(3, 'Cinta Sonido', { style: { size: '2xl', weight: 'bold', tracking: 4 } }),
            p('Polígono Cogullada, nave 12 · 50014 Zaragoza\nreservas@cintasonido.es · +34 976 000 000', { style: { size: 'sm', leading: 170 } }),
            row([
              link('Las salas', to('salas')),
              link('Tarifas y bonos', to('tarifas')),
              link('Discos grabados', to('creditos')),
            ], { gap: 'lg', wrap: true }),
            p('© 2026 Cinta Sonido · Grabación, mezcla y masterización', { style: { size: 'xs' } }),
          ], { gap: 'md' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#141210', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué ofrece el estudio y a quién.',
        home: true,
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, button, actions, quote, list, to }) => [
          // Hero a dos columnas: la promesa y la ficha técnica de la sala.
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('DOS SALAS · CINTA Y DIGITAL', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'Una sala que suena antes de enchufar nada', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('La acústica se diseñó antes que la lista de micrófonos. Por eso una batería suena aquí sin tener que arreglarla luego en la mezcla.', { style: { size: 'lg', leading: 165 } }),
                  actions([
                    button('Ver las salas', to('salas'), 'primary'),
                    button('Consultar fechas', to('tarifas'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  list([
                    'Sala principal de 70 m²',
                    'Magnetófono de 2 pulgadas',
                    'Mesa analógica de 32 canales',
                    'Cabina de voz independiente',
                    'Piano de cola afinado',
                  ], { style: { leading: 200 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('services', [
            container([
              h(2, 'Tres cosas', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('GRABACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Directo o por pistas', { role: 'title' }),
                  p('Grupos completos en directo en la sala grande o grabación por capas con cabina.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('MEZCLA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Híbrida, no en caja', { role: 'title' }),
                  p('Suma analógica y compresión de válvulas. Se entrega con dos revisiones.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                card([
                  badge('MASTERIZACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Para vinilo también', { role: 'title' }),
                  p('Máster específico para corte de laca, no el mismo archivo del digital.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Servicios', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Grabamos el disco en cinco días en directo. La mitad de las tomas que salieron son primeras tomas, y eso es mérito de la sala.', 'Bruno Iriarte · Los Cauces', { style: { size: 'xl', italic: true, leading: 150 } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: 'secondary', color: 'on-primary', padY: '2xl' } }),
        ],
      },
      {
        key: 'salas',
        title: 'Salas',
        slug: '/salas',
        purpose: 'Ficha técnica de cada sala.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('FICHA TÉCNICA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Qué hay dentro de cada sala', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Sin listas interminables de microfonía: lo que de verdad cambia el resultado.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de salas', style: { padY: '2xl' } }),

          section('rooms', [
            container([
              tabs([
                tab('Sala A · Grabación', [
                  card([
                    badge('70 M² · TECHO A 5 M', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'La sala grande', { role: 'title' }),
                    p('Cabe un grupo entero tocando a la vez con separación real entre fuentes. Suelo de madera flotante y difusores de listón en tres paredes.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('EQUIPO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Mesa y grabador', { role: 'title' }),
                    p('Mesa analógica de 32 canales, magnetófono de 2 pulgadas y conversión digital de respaldo grabando siempre en paralelo.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
                tab('Sala B · Mezcla', [
                  card([
                    badge('28 M² · TRATADA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'El control', { role: 'title' }),
                    p('Simetría exacta y respuesta plana hasta 40 Hz. Tres juegos de monitores para comprobar la mezcla en contextos distintos.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                  card([
                    badge('PROCESO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Cadena analógica', { role: 'title' }),
                    p('Compresores de válvulas y ecualizadores pasivos en el bus principal. La suma se hace fuera del ordenador.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
                tab('Cabina de voz', [
                  card([
                    badge('6 M² · AISLADA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Locución y voz principal', { role: 'title' }),
                    p('Aislamiento de caja dentro de caja y visión directa al control. Se alquila suelta por horas para locución y doblaje.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#26221f', padY: 'lg', padX: 'lg', radius: 'md' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Las salas', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'tarifas',
        title: 'Tarifas',
        slug: '/tarifas',
        purpose: 'Bloques horarios, bonos y reserva.',
        sections: ({ section, container, stack, grid, card, h, p, badge, form, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('POR BLOQUES, NO POR HORAS SUELTAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Tarifas', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Montar y desmontar cuesta tiempo, así que el mínimo es media jornada. Sale más barato para todos.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de tarifas', style: { padY: '2xl' } }),

          section('rates', [
            container([
              grid([
                card([
                  badge('320 €', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Media jornada · 5 h', { role: 'title' }),
                  p('Sala A con técnico. Para maquetas y sesiones cortas.', { role: 'body' }),
                ], { style: { bg: '#26221f', padY: 'xl', padX: 'lg', radius: 'md' } }),
                card([
                  badge('540 €', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Jornada · 10 h', { role: 'title' }),
                  p('Sala A con técnico. Es el bloque que más se contrata.', { role: 'body' }),
                ], { style: { bg: 'primary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'md' } }),
                card([
                  badge('2.300 €', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Bono de cinco jornadas', { role: 'title' }),
                  p('Para grabar un disco entero. Se consumen en seis meses.', { role: 'body' }),
                ], { style: { bg: '#26221f', padY: 'xl', padX: 'lg', radius: 'md' } }),
                card([
                  badge('180 €', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Mezcla por tema', { role: 'title' }),
                  p('Incluye dos revisiones. La masterización va aparte a 60 € por tema.', { role: 'body' }),
                ], { style: { bg: '#26221f', padY: 'xl', padX: 'lg', radius: 'md' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Bloques y bonos', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'Antes de reservar', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Va incluido el técnico?', [p('Sí, en todos los bloques de sala. Si traes al tuyo, se descuentan 90 € por jornada.', { style: { leading: 165 } })]),
                accordionItem('¿Cómo se reserva?', [p('Con el 30 % por adelantado. Se puede cambiar la fecha una vez con quince días de aviso.', { style: { leading: 165 } })]),
                accordionItem('¿Grabáis en cinta siempre?', [p('No. La cinta es una opción que suma 140 € por jornada por el coste del material. Siempre se graba también en digital en paralelo.', { style: { leading: 165 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { padY: 'xl' } }),

          section('booking', [
            container([
              stack([
                h(2, 'Consultar fechas', { style: { size: '2xl', weight: 'bold' } }),
                p('Dinos qué quieres grabar y cuántos sois y te pasamos disponibilidad real.', {}),
                form([
                  { name: 'nombre', label: 'Nombre o banda', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'proyecto', label: 'Qué queréis grabar, cuántos sois y para cuándo', kind: 'textarea', required: true },
                ], 'Consultar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reserva', style: { bg: '#141210', padY: '2xl' } }),
        ],
      },
      {
        key: 'creditos',
        title: 'Créditos',
        slug: '/creditos',
        purpose: 'Discos grabados en el estudio.',
        sections: ({ section, container, stack, collection, card, h, p, badge, row, stat }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 2011', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Lo que ha salido de aquí', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Discos completos grabados, mezclados o masterizados en el estudio.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de créditos', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('180+', 'discos'),
                stat('15', 'años abiertos'),
                stat('2', 'salas'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('discography', [
            container([
              collection('list', [
                card([
                  badge('2025 · GRABACIÓN Y MEZCLA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Los Cauces · «Ribera baja»', { role: 'title' }),
                  p('Grabado en directo en cinco días. Nueve temas, mezcla híbrida y máster para vinilo.', { role: 'body' }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('2024 · MEZCLA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Marta Bea · «Doce cartas»', { role: 'title' }),
                  p('Grabado en casa de la artista y mezclado aquí. Voz y piano.', { role: 'body' }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('2024 · GRABACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Cuarteto Ebro · «Sesiones de invierno»', { role: 'title' }),
                  p('Cuarteto de cuerda en la sala grande, con dos micrófonos y nada más.', { role: 'body' }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('2023 · MASTERIZACIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Nudo · «Tercer piso»', { role: 'title' }),
                  p('Máster de vinilo y digital para un disco de rock grabado en Bilbao.', { role: 'body' }),
                ], { style: { padY: 'md', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Discografía', style: { padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'estudio-creativo',
    industry: ['música', 'grabación', 'audio', 'estudio'],
    styleTags: ['oscuro', 'calido', 'geometrico'],
    interactionTags: ['pestanas', 'acordeon', 'formulario', 'contadores'],
    description: 'Estudio de grabación con ficha técnica de salas en pestañas, tarifas por bloque horario y discografía. Para negocios que alquilan tiempo y espacio y necesitan explicar por qué el mínimo es media jornada.',
    shortDescription: 'Estudio de grabación con salas y tarifas.',
    colorMode: 'dark',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    themePresetId: 'dark',
  },
);

export const ESTUDIO_CREATIVO_TEMPLATES: readonly TemplateManifest[] = [
  formaEstudio, granoFotografia, pulsoMotion, cintaSonido,
];
