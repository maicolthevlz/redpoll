import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Portafolios personales.
 *
 * Un portafolio no es una galería: una galería enseña resultados y un
 * portafolio explica decisiones. Las cuatro plantillas se diferencian por lo
 * que su oficio tiene que demostrar —obra construida, encargo ilustrado,
 * decisión de producto y firma escrita— y ninguna se apoya en una rejilla de
 * miniaturas sin texto.
 */

// ── 1. Ferrán Arquitectura ──────────────────────────────────────────────────
//
// Arquitecta. La obra manda: hero con una sola frase y ficha técnica, obras en
// colección destacada y una página de método de encargo.

const ferranArquitectura = defineTemplate(
  {
    id: 'ferran-arquitectura',
    name: 'Ferrán Arquitectura',
    templateId: 'minimal',
    theme: {
      primary: '#3f3f46', secondary: '#a16207', background: '#fafaf9', text: '#1c1917',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Inter',
      scale: 1.06, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'airy', containerWidth: 'wide', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Ferrán Arquitectura · Obra y rehabilitación', description: 'Estudio de arquitectura en Girona: vivienda, rehabilitación y equipamiento.' },
    shell: ({ section, container, row, stack, h, p, link, to }) => ({
      // Cabecera con el nombre y el oficio en dos líneas y la navegación debajo,
      // alineada a la izquierda: es una firma, no una marca comercial.
      header: section('header', [
        container([
          stack([
            h(2, 'Ferrán', { style: { size: '2xl', weight: 'medium', tracking: -1 } }),
            p('Arquitectura · Girona', { style: { size: 'sm', upper: true, tracking: 6 } }),
            row([
              link('Obra', to('obra')),
              link('Método', to('metodo')),
              link('Estudio', to('estudio')),
            ], { gap: 'lg', name: 'Navegación' }),
          ], { gap: 'xs' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              p('Ferrán Arquitectura SLP', { style: { size: 'sm', weight: 'semibold' } }),
              p('Carrer de la Força 8\n17004 Girona', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              p('estudi@ferranarq.com', { style: { size: 'sm' } }),
              p('+34 972 000 000', { style: { size: 'sm' } }),
            ], { gap: 'xs' }),
            stack([
              link('Obra construida', to('obra')),
              link('Cómo trabajamos', to('metodo')),
              link('Sobre el estudio', to('estudio')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 · Colegiada nº 42.118 COAC', { style: { size: 'xs', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#eeedeb', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La postura del estudio y la obra reciente.',
        home: true,
        sections: ({ section, container, h, p, badge, collection, card, stack, row, stat, columns, column, to, actions, button }) => [
          // Hero de una sola frase larga, sin envoltorio ni acciones: el estudio
          // se presenta por lo que piensa, no por un botón.
          section('hero', [
            container([
              badge('OBRA NUEVA · REHABILITACIÓN · EQUIPAMIENTO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'Construir poco y que dure mucho', { style: { size: '4xl', weight: 'medium', leading: 100, tracking: -3 } }),
              p('Trabajamos sobre lo que ya existe siempre que se puede. Rehabilitar una casa de pueblo cuesta menos energía que levantarla otra vez, y casi siempre da un edificio mejor.', { style: { size: 'lg', leading: 170, width: 'content' } }),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('work', [
            container([
              h(2, 'Obra reciente', { style: { size: '3xl', weight: 'medium', tracking: -2, marginY: 'lg' } }),
              collection('featured', [
                card([
                  badge('REHABILITACIÓN · 2025 · 240 M²', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Casa entre medianeras en Besalú', { role: 'title', style: { size: '2xl' } }),
                  p('Una casa de piedra del siglo XVIII con patio interior tapiado. Se recuperó el patio, se abrió un lucernario sobre la escalera y se sustituyó todo el forjado de planta primera. La piedra vista se dejó donde estaba sana y se enfoscó donde no, sin fingir que todo el muro era original.', { role: 'body', style: { leading: 170 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'xl', border: 'hairline' } }),
                card([
                  badge('OBRA NUEVA · 2024 · 180 M²', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Vivienda unifamiliar en Llagostera', { role: 'title' }),
                  p('Estructura de madera contralaminada y fachada ventilada de mortero.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('EQUIPAMIENTO · 2024 · 520 M²', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Centro cívico en Salt', { role: 'title' }),
                  p('Reforma de una nave textil para uso público, con concurso ganado en 2022.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], { featuredCount: 1 }),
            ], { width: 'wide' }),
          ], { name: 'Obra reciente', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('34', 'obras construidas'),
                stat('18', 'años de estudio'),
                stat('72 %', 'sobre edificio existente'),
                stat('4', 'personas'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('approach', [
            container([
              columns('40-60', [
                column([
                  h(2, 'Lo que se ve y lo que no', { style: { size: '2xl', weight: 'medium', tracking: -1 } }),
                ]),
                column([
                  p('La mitad del presupuesto de una obra se va en cosas que nadie fotografía: aislamiento, carpinterías, instalaciones y ventilación. Cuando hay que recortar, recortamos en acabados antes que en eso, porque el acabado se cambia dentro de quince años y el aislamiento no.', { style: { size: 'lg', leading: 175 } }),
                  actions([button('Cómo trabajamos', to('metodo'), 'secondary')]),
                ], { gap: 'md' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Enfoque', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'obra',
        title: 'Obra',
        slug: '/obra',
        purpose: 'Todos los proyectos, por tipo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                h(1, 'Obra construida', { style: { size: '4xl', weight: 'medium', tracking: -3 } }),
                p('Cada ficha indica año, superficie y presupuesto de ejecución.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de obra', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('list', [
                card([
                  badge('REHABILITACIÓN · 2025 · 240 M² · 385.000 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Casa entre medianeras en Besalú', { role: 'title', style: { size: 'xl' } }),
                  p('Recuperación de patio interior y sustitución de forjado. Piedra vista donde estaba sana.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['rehabilitacion'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('REHABILITACIÓN · 2023 · 95 M² · 148.000 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Piso en el Barri Vell', { role: 'title', style: { size: 'xl' } }),
                  p('Se tiraron todos los tabiques y se dejó una sola pieza con dos cajas de madera dentro.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['rehabilitacion'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('OBRA NUEVA · 2024 · 180 M² · 310.000 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Vivienda unifamiliar en Llagostera', { role: 'title', style: { size: 'xl' } }),
                  p('Madera contralaminada vista en interior y fachada ventilada de mortero.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['nueva'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('OBRA NUEVA · 2021 · 210 M² · 340.000 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Dos casas pareadas en Cassà', { role: 'title', style: { size: 'xl' } }),
                  p('Un mismo tipo repetido y girado para que ninguna mire a la otra.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['nueva'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('EQUIPAMIENTO · 2024 · 520 M² · 720.000 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Centro cívico en Salt', { role: 'title', style: { size: 'xl' } }),
                  p('Nave textil convertida en equipamiento público. Concurso ganado en 2022.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['equipamiento'], style: { padY: 'lg', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Toda la obra',
                  categories: [
                    { id: 'rehabilitacion', label: 'Rehabilitación' },
                    { id: 'nueva', label: 'Obra nueva' },
                    { id: 'equipamiento', label: 'Equipamiento' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Archivo de obra', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'metodo',
        title: 'Método',
        slug: '/metodo',
        purpose: 'Fases del encargo y honorarios.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('DEL ENCARGO A LA LLAVE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Qué pasa y cuándo se paga', { style: { size: '4xl', weight: 'medium', leading: 100, tracking: -3 } }),
                p('Los honorarios se calculan sobre el presupuesto de ejecución material y se facturan por fases.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del método', style: { padY: '2xl' } }),

          section('phases', [
            container([
              timeline([
                milestone('Encargo y levantamiento', [p('Visita, mediciones y estudio de qué permite el planeamiento. De aquí sale si el proyecto es viable.', { style: { leading: 170 } })], { eyebrow: 'FASE 0' }),
                milestone('Anteproyecto', [p('La idea con plantas, secciones y una estimación de coste con margen del 15 %. Aquí se decide todo lo importante.', { style: { leading: 170 } })], { eyebrow: 'FASE 1' }),
                milestone('Proyecto básico y licencia', [p('Documentación para el ayuntamiento. Los plazos de licencia no dependen de nosotros y suelen ser de tres a seis meses.', { style: { leading: 170 } })], { eyebrow: 'FASE 2' }),
                milestone('Proyecto de ejecución', [p('Todos los detalles constructivos y las mediciones para pedir presupuesto a constructores.', { style: { leading: 170 } })], { eyebrow: 'FASE 3' }),
                milestone('Dirección de obra', [p('Visitas semanales, certificaciones mensuales y final de obra. Es la fase más larga y la que más se subestima.', { style: { leading: 170 } })], { eyebrow: 'FASE 4' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Fases', style: { padY: 'xl' } }),

          section('fees', [
            container([
              stack([
                h(2, 'Honorarios', { style: { size: '2xl', weight: 'medium' } }),
                list([
                  'Entre el 9 % y el 12 % del presupuesto de ejecución material.',
                  'La fase 0 se factura aparte y se descuenta si el encargo sigue.',
                  'Dirección de obra incluida siempre: no dirigimos obras de otros ni dejamos que otros dirijan las nuestras.',
                  'Los visados, tasas y estudios geotécnicos van aparte y se pagan a su emisor.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Honorarios', style: { bg: '#eeedeb', padY: '2xl' } }),
        ],
      },
      {
        key: 'estudio',
        title: 'Estudio',
        slug: '/estudio',
        purpose: 'Quién está detrás y contacto.',
        sections: ({ section, container, columns, column, stack, h, p, badge, form, quote }) => [
          section('hero', [
            container([
              columns('50-50', [
                column([
                  badge('DESDE 2008', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                  h(1, 'Cuatro personas y ninguna intención de ser más', { style: { size: '4xl', weight: 'medium', leading: 100, tracking: -3 } }),
                  p('Cogemos entre tres y cinco encargos al año. Es lo que permite que quien firma el proyecto sea quien va a la obra todas las semanas.', { style: { size: 'lg', leading: 170 } }),
                ], { gap: 'md' }),
                column([
                  quote('Vino a la obra cada martes durante catorce meses. No conozco a nadie que haya tenido eso con su arquitecto.', 'Josep Vila · casa en Besalú', { style: { italic: true, size: 'lg', leading: 155 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada del estudio', style: { padY: '2xl' } }),

          section('contact', [
            container([
              stack([
                h(2, 'Contar un proyecto', { style: { size: '2xl', weight: 'medium' } }),
                p('Contestamos en una semana. Si el encargo no encaja con la agenda, lo decimos y recomendamos a alguien.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel' },
                  { name: 'proyecto', label: 'Dónde está, qué es y en qué momento estáis', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Contacto', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'portafolio',
    industry: ['arquitectura', 'rehabilitación', 'construcción', 'estudio'],
    styleTags: ['minimal', 'editorial', 'geometrico'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Portafolio de arquitectura con obra filtrable por tipo, ficha técnica con superficie y presupuesto, y fases de encargo con honorarios públicos. Para profesionales que venden un proceso largo y caro.',
    shortDescription: 'Portafolio de arquitectura con obra y método.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    themePresetId: 'minimal',
  },
);

// ── 2. Nube Ilustración ─────────────────────────────────────────────────────
//
// Ilustradora editorial. Hero con la firma enorme y el trabajo inmediatamente
// después. Encargos por tipo de cliente y tarifas por uso y territorio.

const nubeIlustracion = defineTemplate(
  {
    id: 'nube-ilustracion',
    name: 'Nube Ilustración',
    templateId: 'clay',
    theme: {
      primary: '#db2777', secondary: '#facc15', background: '#fffbf5', text: '#3b1230',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.1, radius: 30, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Nube · Ilustración editorial', description: 'Ilustración para prensa, libro y campaña. Encargos desde Lisboa.' },
    shell: ({ section, container, row, stack, h, p, link, social, button, actions, to }) => ({
      // Cabecera partida: firma a la izquierda y disponibilidad a la derecha, que
      // es lo primero que pregunta una dirección de arte.
      header: section('header', [
        container([
          row([
            h(2, 'nube', { style: { size: '2xl', weight: 'bold', tracking: -2 } }),
            row([
              link('Trabajo', to('trabajo')),
              link('Encargos', to('encargos')),
              link('Sobre mí', to('sobre-mi')),
            ], { gap: 'md', align: 'center', name: 'Navegación' }),
            actions([button('Agenda: marzo', to('encargos'), 'secondary')]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      // Pie grande y cálido con una sola llamada.
      footer: section('footer', [
        container([
          stack([
            h(3, '¿Tienes un encargo?', { style: { size: '3xl', weight: 'bold', align: 'center', tracking: -2 } }),
            p('hola@nubeilustracion.com', { style: { size: 'xl', align: 'center', weight: 'semibold' } }),
            social([
              { network: 'instagram', href: 'https://instagram.com' },
              { network: 'behance', href: 'https://behance.net' },
            ], { style: { align: 'center' } }),
            p('Lisboa · Trabajo para toda Europa · © 2026', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: 'primary', color: 'on-primary', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La firma y el trabajo reciente.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, grid, quote }) => [
          // Hero de firma: nombre grandísimo, una línea de qué hace y el trabajo
          // pegado debajo. Sin botones, porque el trabajo es el botón.
          section('hero', [
            container([
              stack([
                h(1, 'Ilustro ideas difíciles', { style: { size: '4xl', weight: 'bold', leading: 95, tracking: -4 } }),
                p('Trabajo con prensa, editoriales y agencias cuando el texto habla de algo abstracto —una crisis, una ley, una emoción— y hace falta una imagen que lo sostenga sin explicarlo dos veces.', { style: { size: 'lg', leading: 175 } }),
                badge('AGENDA ABIERTA DESDE MARZO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
              ], { gap: 'md' }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('recent', [
            container([
              collection('horizontal', [
                card([
                  badge('PRENSA · EL PAÍS SEMANAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Serie sobre vivienda', { role: 'title' }),
                  p('Seis ilustraciones a página completa para un especial sobre alquiler.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('LIBRO · EDICIONES ALBA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Cubierta y guardas', { role: 'title' }),
                  p('Novela de 400 páginas con una imagen que tenía que funcionar en miniatura.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('CAMPAÑA · FUNDACIÓN MAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Cartelería de calle', { role: 'title' }),
                  p('Tres carteles para marquesina que debían leerse a diez metros.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Trabajo reciente', style: { padY: 'xl' } }),

          section('how', [
            container([
              grid([
                card([
                  badge('01', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Me mandas el texto', { role: 'title' }),
                  p('Y el formato, la fecha y dónde se va a publicar. Con eso hago presupuesto.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', radius: 'lg' } }),
                card([
                  badge('02', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Tres bocetos', { role: 'title' }),
                  p('Distintos entre sí de verdad, no el mismo con tres colores. Eliges uno.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', radius: 'lg' } }),
                card([
                  badge('03', { role: 'eyebrow', style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(3, 'Arte final', { role: 'title' }),
                  p('Con una ronda de cambios incluida. En el formato y perfil que necesite imprenta.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'lg', radius: 'lg' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'lg' }),
            ], { width: 'contained' }),
          ], { name: 'Cómo trabajo', style: { bg: '#fdf0e3', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Le mandamos un reportaje sobre política monetaria y devolvió tres bocetos que lo entendían mejor que la redacción.', 'Ana Sedano · dirección de arte', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'narrow' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'trabajo',
        title: 'Trabajo',
        slug: '/trabajo',
        purpose: 'El archivo por tipo de encargo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('ARCHIVO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Trabajo publicado', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('Con el encargo original y qué había que resolver en cada caso.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de trabajo', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('grid', [
                card([
                  badge('PRENSA · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Especial vivienda', { role: 'title' }),
                  p('Seis piezas sobre el alquiler en ciudades medianas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['prensa'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('PRENSA · 2024', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Columna semanal', { role: 'title' }),
                  p('Cuarenta ilustraciones en un año, con 24 horas de plazo cada una.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['prensa'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('LIBRO · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Cubierta para Alba', { role: 'title' }),
                  p('Una novela larga resuelta con un solo objeto en la portada.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['libro'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('LIBRO · 2023', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Álbum infantil', { role: 'title' }),
                  p('Treinta y dos páginas sobre el miedo a la oscuridad.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['libro'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('CAMPAÑA · 2024', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Fundación Mar', { role: 'title' }),
                  p('Cartelería de calle sobre residuos en el litoral.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['campana'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('CAMPAÑA · 2023', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Festival de Cine de Gijón', { role: 'title' }),
                  p('Imagen de edición aplicada a cartel, programa y redes.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['campana'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todo',
                  categories: [
                    { id: 'prensa', label: 'Prensa' },
                    { id: 'libro', label: 'Libro' },
                    { id: 'campana', label: 'Campaña' },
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
        purpose: 'Tarifas por uso y cómo pedir.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('TARIFAS POR USO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'El precio depende de dónde se publica', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('No cobro por horas ni por complejidad: cobro por el uso, el territorio y el tiempo de cesión, que es lo que de verdad cambia el valor de una imagen.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de encargos', style: { padY: '2xl' } }),

          section('rates', [
            container([
              accordion([
                accordionItem('Prensa · desde 320 €', [
                  p('Una ilustración interior para publicación nacional, cesión de un año y uso en papel y web del propio medio. Las portadas van desde 750 €.', { style: { leading: 175 } }),
                ]),
                accordionItem('Libro · desde 900 €', [
                  p('Cubierta con cesión de cinco años para una edición. Los álbumes ilustrados se presupuestan por proyecto y suelen ir por anticipo más porcentaje.', { style: { leading: 175 } }),
                ]),
                accordionItem('Campaña · desde 1.800 €', [
                  p('Uso publicitario, que es el más caro porque es el que más rinde. El precio depende del territorio, la duración y si hay exterior.', { style: { leading: 175 } }),
                ]),
                accordionItem('¿Qué incluye siempre?', [
                  p('Tres bocetos distintos, una ronda de cambios sobre el elegido y los archivos en el formato que pida imprenta. La cesión se firma por escrito antes de empezar.', { style: { leading: 175 } }),
                ]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Tarifas', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              stack([
                h(2, 'Condiciones', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'El 50 % se factura al aprobar el boceto.',
                  'Los derechos son cesión, no venta: la autoría no se transfiere.',
                  'Si el encargo se cancela después del boceto, se factura el 50 %.',
                  'Urgencias de menos de 72 horas llevan un 30 % de recargo.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Condiciones', style: { bg: '#fdf0e3', padY: '2xl' } }),

          section('brief', [
            container([
              stack([
                h(2, 'Pedir presupuesto', { style: { size: '2xl', weight: 'bold' } }),
                p('Con el texto, el formato y la fecha puedo darte precio el mismo día.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y medio o editorial', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'encargo', label: 'Qué necesitas, dónde se publica y para cuándo', kind: 'textarea', required: true },
                ], 'Pedir presupuesto'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Presupuesto', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'sobre-mi',
        title: 'Sobre mí',
        slug: '/sobre-mi',
        purpose: 'Biografía, premios y técnica.',
        sections: ({ section, container, columns, column, stack, h, p, badge, list, timeline, milestone }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('LISBOA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'Estudié pintura y acabé en prensa', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                  p('Llevo doce años ilustrando para medios. Empecé haciendo columnas semanales con plazos de un día, que es la mejor escuela que hay para aprender a decidir rápido.', { style: { size: 'lg', leading: 175 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    'Gouache y lápiz de color',
                    'Digital para arte final',
                    'Serigrafía en obra propia',
                  ], { style: { leading: 195 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada personal', style: { padY: '2xl' } }),

          section('awards', [
            container([
              timeline([
                milestone('Premio Nacional de Ilustración · finalista', [p('Por la serie sobre vivienda publicada en prensa.', { style: { leading: 165 } })], { eyebrow: '2025' }),
                milestone('Selección Society of Illustrators', [p('Dos piezas de la sección editorial.', { style: { leading: 165 } })], { eyebrow: '2024' }),
                milestone('Beca de creación de la Fundación Botín', [p('Para un proyecto de serigrafía sobre paisaje industrial.', { style: { leading: 165 } })], { eyebrow: '2021' }),
              ], { variant: 'milestones' }),
            ], { width: 'contained' }),
          ], { name: 'Premios', style: { bg: '#fdf0e3', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'portafolio',
    industry: ['ilustración', 'editorial', 'prensa', 'freelance'],
    styleTags: ['calido', 'organico', 'tipografico'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Portafolio de ilustración con archivo por tipo de encargo, tarifas explicadas por uso y territorio, y condiciones de cesión. Para autónomos creativos que necesitan cerrar el precio antes de la primera llamada.',
    shortDescription: 'Portafolio de ilustración con tarifas por uso.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    isNew: true,
    themePresetId: 'clay',
  },
);

// ── 3. Sara Bosch, producto ─────────────────────────────────────────────────
//
// Diseñadora de producto digital. Los casos son el argumento y llevan proceso,
// decisión y resultado. Hero con las tres cosas que busca un contratante.

const saraBosch = defineTemplate(
  {
    id: 'sara-bosch-producto',
    name: 'Sara Bosch',
    templateId: 'bento',
    theme: {
      primary: '#0f172a', secondary: '#6366f1', background: '#ffffff', text: '#0f172a',
      font: 'Inter', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1, radius: 10, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Sara Bosch · Diseño de producto digital', description: 'Diseñadora de producto: investigación, decisión y medición.' },
    shell: ({ section, container, row, stack, h, p, badge, link, to }) => ({
      // Cabecera con el estado de disponibilidad como parte de la marca.
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Sara Bosch', { style: { size: 'xl', weight: 'bold' } }),
              badge('DISEÑO DE PRODUCTO · DISPONIBLE EN ABRIL', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { gap: 'none' }),
            row([
              link('Casos', to('casos')),
              link('Cómo trabajo', to('proceso')),
              link('Contacto', to('contacto')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline' } }),

      // Pie en dos columnas con enlaces de perfil profesional.
      footer: section('footer', [
        container([
          row([
            stack([
              p('Sara Bosch', { style: { weight: 'bold' } }),
              p('Diseño de producto digital\nBarcelona · remoto', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              link('Casos', to('casos')),
              link('Cómo trabajo', to('proceso')),
              link('sara@sarabosch.design', to('contacto')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Sara Bosch', { style: { size: 'xs', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#f1f5f9', padY: 'xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué hace, para quién y con qué resultado.',
        home: true,
        sections: ({ section, container, stack, columns, column, collection, card, h, p, badge, list, actions, button, to }) => [
          // Hero a dos columnas donde la segunda no es una imagen sino la lista de
          // en qué momento contratar: es lo que decide un encargo de producto.
          section('hero', [
            container([
              badge('OCHO AÑOS EN EQUIPOS · TRES POR CUENTA PROPIA', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
              columns('60-40', [
                column([
                  h(1, 'Diseño de producto con decisiones que se pueden defender', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Trabajo con equipos que ya tienen producto y usuarios, y que necesitan decidir qué construir sin discutirlo tres meses. Ocho años en equipos de dentro, tres por cuenta propia.', { style: { size: 'lg', leading: 165 } }),
                  actions([
                    button('Ver casos', to('casos'), 'primary'),
                    button('Cómo trabajo', to('proceso'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  badge('CUÁNDO LLAMARME', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  list([
                    'Hay que rediseñar algo que ya usa gente',
                    'El equipo no se pone de acuerdo en qué priorizar',
                    'Falta alguien de diseño durante tres meses',
                  ], { style: { leading: 185 } }),
                ], { gap: 'sm' }),
              ], { align: 'start', mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('cases', [
            container([
              h(2, 'Tres casos con número', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('BANCA · 2025 · 5 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Alta de cliente en 4 minutos en vez de 19', { role: 'title', style: { size: 'xl' } }),
                  p('El registro tenía 23 campos repartidos en 7 pantallas. Investigamos dónde se caía la gente, quitamos 11 campos pidiéndolos más tarde y reordenamos el resto. El abandono bajó del 61 % al 22 %.', { role: 'body', style: { leading: 165 } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('LOGÍSTICA · 2024 · 3 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Un panel que el almacén usa de verdad', { role: 'title', style: { size: 'xl' } }),
                  p('El equipo de almacén seguía usando papel porque la herramienta pedía quince clics por pedido. Pasé dos semanas en el almacén antes de dibujar nada. Ahora el papel desapareció.', { role: 'body', style: { leading: 165 } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('EDUCACIÓN · 2024 · 4 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'De doce planes a tres', { role: 'title', style: { size: 'xl' } }),
                  p('La página de precios tenía doce combinaciones. Entrevisté a treinta clientes y descubrimos que sólo se compraban tres. Las conversiones subieron un 34 % al quitar las otras nueve.', { role: 'body', style: { leading: 165 } }),
                ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Casos con número', style: { padY: '2xl' } }),

          section('honesty', [
            container([
              stack([
                h(2, 'Lo que no hago', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Identidad de marca ni logotipos: hay gente que lo hace mucho mejor.',
                  'Maquetar la web comercial. Diseño producto, no páginas de venta.',
                  'Entregar pantallas bonitas sin haber hablado con un usuario.',
                ], { style: { leading: 195, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Lo que no hago', style: { bg: '#f1f5f9', padY: '2xl' } }),
        ],
      },
      {
        key: 'casos',
        title: 'Casos',
        slug: '/casos',
        purpose: 'Los proyectos en detalle.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('PROBLEMA · DECISIÓN · RESULTADO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Casos completos', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Con lo que salió mal también, porque es lo que enseña de verdad cómo trabajo.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de casos', style: { padY: '2xl' } }),

          section('detail', [
            container([
              tabs([
                tab('Alta de cliente', [
                  card([
                    badge('EL PROBLEMA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Seis de cada diez abandonaban', { role: 'title' }),
                    p('El registro pedía 23 campos en 7 pantallas, muchos de ellos por requisitos legales que en realidad podían pedirse después de abrir la cuenta.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                  card([
                    badge('LA DECISIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Pedir tarde lo que se puede pedir tarde', { role: 'title' }),
                    p('Con legal delante, revisamos campo por campo cuál era obligatorio en el alta y cuál antes de la primera operación. Once se movieron.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                  card([
                    badge('EL RESULTADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Del 61 % al 22 % de abandono', { role: 'title' }),
                    p('Medido a noventa días. Lo que no funcionó: el primer prototipo usaba verificación por vídeo y se descartó por coste.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                ]),
                tab('Panel de almacén', [
                  card([
                    badge('EL PROBLEMA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'La herramienta existía y nadie la usaba', { role: 'title' }),
                    p('Quince clics por pedido y una pantalla pensada para un ratón, en un sitio donde se trabaja con guantes y un lector de códigos.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                  card([
                    badge('LA DECISIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Dos semanas en el almacén antes de dibujar', { role: 'title' }),
                    p('Se rediseñó para el lector de códigos como entrada principal y con áreas táctiles grandes. El ratón pasó a ser secundario.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                ]),
                tab('Precios', [
                  card([
                    badge('EL PROBLEMA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Doce planes, ninguna decisión', { role: 'title' }),
                    p('Cada comercial explicaba la tabla de precios de una forma distinta, lo que ya era señal suficiente.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                  card([
                    badge('EL RESULTADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, '34 % más de conversión', { role: 'title' }),
                    p('Con tres planes. La objeción interna era perder a los clientes de los planes raros: se fueron dos de trescientos.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Casos en detalle', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'proceso',
        title: 'Cómo trabajo',
        slug: '/como-trabajo',
        purpose: 'Modalidades de contratación y método.',
        sections: ({ section, container, stack, grid, card, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('TRES FORMAS DE TRABAJAR', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Cómo se me contrata', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Siempre por proyecto cerrado o por bloques de semanas. No trabajo por horas sueltas.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de proceso', style: { padY: '2xl' } }),

          section('modes', [
            container([
              grid([
                card([
                  badge('2 SEMANAS · 4.800 €', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Diagnóstico', { role: 'title' }),
                  p('Entrevistas, análisis de datos y un informe con qué arreglar primero y por qué.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('3-5 MESES · A MEDIDA', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Proyecto completo', { role: 'title' }),
                  p('De la investigación a la entrega, trabajando dentro del equipo como una más.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'secondary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'md' } }),
                card([
                  badge('6.000 €/MES', { role: 'eyebrow', style: { weight: 'bold', color: 'secondary' } }),
                  h(3, 'Refuerzo temporal', { role: 'title' }),
                  p('Para bajas, picos o mientras buscáis a alguien fijo. Mínimo dos meses.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline', radius: 'md' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Modalidades', style: { padY: 'xl' } }),

          section('principles', [
            container([
              stack([
                h(2, 'Cuatro reglas que no negocio', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Hablo con usuarios reales antes de dibujar nada, siempre.',
                  'Trabajo en vuestras herramientas, no en las mías.',
                  'Dejo documentado por qué se tomó cada decisión, no sólo el resultado.',
                  'Si los datos dicen que me equivoqué, se cambia y se cuenta.',
                ], { style: { leading: 195, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reglas', style: { bg: '#f1f5f9', padY: '2xl' } }),
        ],
      },
      {
        key: 'contacto',
        title: 'Contacto',
        slug: '/contacto',
        purpose: 'Disponibilidad y formulario.',
        sections: ({ section, container, stack, h, p, badge, form, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('AGENDA: ABRIL', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Hablemos', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Contesto en dos días laborables. Si no encajo, digo con quién hablar.', { style: { align: 'center', size: 'lg' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de contacto', style: { padY: '2xl' } }),

          section('form', [
            container([
              stack([
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'proyecto', label: 'Qué necesitáis, cuándo y con qué presupuesto', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Formulario', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Antes de escribir', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Trabajas en remoto?', [p('Sí, con una semana presencial al principio del proyecto siempre que se pueda. Esa semana vale por dos meses de videollamadas.', { style: { leading: 165 } })]),
                accordionItem('¿Aceptas proyectos pequeños?', [p('Sí, el diagnóstico de dos semanas está pensado exactamente para eso.', { style: { leading: 165 } })]),
                accordionItem('¿Puedes empezar mañana?', [p('Casi nunca. Suelo tener la agenda cerrada con dos meses de antelación.', { style: { leading: 165 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas', style: { bg: '#f1f5f9', padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'portafolio',
    industry: ['diseño de producto', 'ux', 'freelance', 'consultoría'],
    styleTags: ['minimal', 'geometrico', 'luminoso'],
    interactionTags: ['pestanas', 'acordeon', 'formulario'],
    description: 'Portafolio de diseño de producto con casos en formato problema-decisión-resultado, modalidades de contratación con precio y una sección de lo que no hace. Para perfiles que compiten por criterio y no por estética.',
    shortDescription: 'Portafolio de producto con casos medidos.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    themePresetId: 'bento',
  },
);

// ── 4. Marta Iriondo, periodista ────────────────────────────────────────────
//
// Periodista y escritora. La estructura es de archivo: piezas publicadas,
// libros y disponibilidad para encargos. Hero editorial con la firma y un
// extracto.

const martaIriondo = defineTemplate(
  {
    id: 'marta-iriondo-firma',
    name: 'Marta Iriondo',
    templateId: 'maximal',
    theme: {
      primary: '#7f1d1d', secondary: '#0f766e', background: '#fdfcf9', text: '#1f1a17',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Georgia',
      scale: 1.12, radius: 2, buttonStyle: 'square', shadow: 'none',
      spacing: 'airy', containerWidth: 'narrow', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Marta Iriondo · Periodismo y no ficción', description: 'Reportaje largo, investigación y libros de no ficción.' },
    shell: ({ section, container, row, stack, h, p, link, to }) => ({
      // Mancheta de periódico: el nombre, el descriptor y el filete de secciones
      // van sueltos en el contenedor, sin pila que los agrupe, para que el filete
      // llegue de margen a margen como en una cabecera impresa.
      header: section('header', [
        container([
          h(2, 'MARTA IRIONDO', { style: { size: '2xl', weight: 'regular', tracking: 8, align: 'center' } }),
          p('Periodismo de investigación y no ficción', { style: { size: 'xs', upper: true, tracking: 6, align: 'center' } }),
          row([
            link('Reportajes', to('reportajes')),
            link('Libros', to('libros')),
            link('Encargos', to('encargos')),
          ], { gap: 'lg', justify: 'center', name: 'Navegación', style: { border: 'hairline', padY: 'sm' } }),
        ], { width: 'contained', gap: 'sm' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline' } }),

      // Pie sobrio con una nota de derechos.
      footer: section('footer', [
        container([
          stack([
            p('marta@iriondo.press', { style: { size: 'lg', align: 'center' } }),
            row([
              link('Reportajes', to('reportajes')),
              link('Libros', to('libros')),
              link('Encargos y charlas', to('encargos')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('Los textos publicados pertenecen a sus medios. Reproducción sujeta a permiso. © 2026', { style: { size: 'xs', align: 'center', leading: 165 } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { padY: '2xl', border: 'hairline' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La firma, el tema y lo último publicado.',
        home: true,
        sections: ({ section, container, stack, h, p, badge, quote, collection, card, list }) => [
          // Hero editorial: entradilla larga y un extracto en cita. Sin acciones,
          // como una portada de suplemento.
          section('hero', [
            container([
              stack([
                badge('ÚLTIMO REPORTAJE · MARZO DE 2026', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Quince años contando cómo se reparte el agua', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Escribo sobre recursos naturales, administración pública y quién decide qué en los sitios donde nadie mira. He publicado en prensa nacional y en dos libros de no ficción.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
              quote('El expediente estaba público desde 2019. Nadie lo había abierto porque hacían falta cuatro días para entenderlo, y ningún medio paga cuatro días de lectura.', 'De «La concesión», marzo de 2026', { style: { size: 'xl', italic: true, leading: 165, marginY: 'xl' } }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('latest', [
            container([
              h(2, 'Publicado recientemente', { style: { size: '2xl', weight: 'regular', marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('EL PAÍS · MARZO 2026 · 8.400 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'La concesión', { role: 'title', style: { size: 'xl' } }),
                  p('Cómo una concesión de agua firmada en 1994 sigue determinando qué se cultiva en media provincia.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('CTXT · NOVIEMBRE 2025 · 6.100 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Los pozos que no existen', { role: 'title', style: { size: 'xl' } }),
                  p('Un año revisando registros para contar los pozos ilegales de una comarca. Salieron 1.100.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('LA MAREA · JUNIO 2025 · 4.800 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Quien firma los informes', { role: 'title', style: { size: 'xl' } }),
                  p('Los mismos tres peritos firmaron el 70 % de los informes ambientales de una autonomía en diez años.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Últimas piezas', style: { padY: '2xl' } }),

          section('method', [
            container([
              stack([
                h(2, 'Cómo trabajo', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Documento primero, entrevisto después. El papel no se pone nervioso.',
                  'Publico la metodología con cada pieza larga.',
                  'No firmo nada que no haya podido verificar dos veces.',
                  'Doy derecho a réplica antes de publicar, siempre.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Método', style: { bg: '#f4f1ea', padY: '2xl' } }),
        ],
      },
      {
        key: 'reportajes',
        title: 'Reportajes',
        slug: '/reportajes',
        purpose: 'El archivo de piezas publicadas.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                h(1, 'Archivo', { style: { size: '4xl', weight: 'regular', tracking: -2 } }),
                p('Ordenado por tema. Cada pieza indica medio, fecha y extensión.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del archivo', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('list', [
                card([
                  badge('AGUA · EL PAÍS · 2026', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'La concesión', { role: 'title', style: { size: 'xl' } }),
                  p('Una concesión de 1994 que sigue decidiendo qué se cultiva en media provincia.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['agua'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('AGUA · CTXT · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Los pozos que no existen', { role: 'title', style: { size: 'xl' } }),
                  p('Mil cien pozos sin registrar en una sola comarca, encontrados cruzando catastro y fotografía aérea.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['agua'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('ADMINISTRACIÓN · LA MAREA · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Quien firma los informes', { role: 'title', style: { size: 'xl' } }),
                  p('Tres peritos y el 70 % de los informes ambientales de una autonomía.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['administracion'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('ADMINISTRACIÓN · EL DIARIO · 2023', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Contratos menores', { role: 'title' }),
                  p('Ocho meses de contratos troceados para no pasar por concurso público.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['administracion'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('TERRITORIO · REVISTA 5W · 2022', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'La última cosecha', { role: 'title' }),
                  p('Un año siguiendo a tres familias que dejaron el campo.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['territorio'], style: { padY: 'lg', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos los temas',
                  search: true,
                  categories: [
                    { id: 'agua', label: 'Agua' },
                    { id: 'administracion', label: 'Administración' },
                    { id: 'territorio', label: 'Territorio' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Piezas publicadas', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'libros',
        title: 'Libros',
        slug: '/libros',
        purpose: 'Los dos libros publicados.',
        sections: ({ section, container, stack, columns, column, h, p, badge, quote }) => [
          section('hero', [
            container([
              stack([
                badge('DOS LIBROS DE NO FICCIÓN', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Libros', { style: { size: '4xl', weight: 'regular', tracking: -2 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de libros', style: { padY: '2xl' } }),

          section('books', [
            container([
              columns('50-50', [
                column([
                  badge('ANAGRAMA · 2024 · 320 PÁGINAS', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(2, 'El caudal', { style: { size: '2xl', weight: 'regular' } }),
                  p('Cuatro años de investigación sobre cómo se reparte el agua del Ebro y quién decide. Premio Rodolfo Walsh 2025.', { style: { leading: 175 } }),
                ], { gap: 'sm' }),
                column([
                  badge('LIBROS DEL K.O. · 2020 · 240 PÁGINAS', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(2, 'Nadie mira aquí', { style: { size: '2xl', weight: 'regular' } }),
                  p('Crónica de dos años en una comarca vaciada, contada a través de su ayuntamiento.', { style: { leading: 175 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Los libros', style: { padY: 'xl' } }),

          section('press', [
            container([
              quote('Iriondo hace lo que casi nadie puede permitirse: leer expedientes durante meses hasta que el expediente habla.', 'Reseña de «El caudal» en Babelia', { style: { size: 'xl', italic: true, leading: 165 } }),
            ], { width: 'contained' }),
          ], { name: 'Prensa', style: { bg: '#f4f1ea', padY: '2xl' } }),
        ],
      },
      {
        key: 'encargos',
        title: 'Encargos',
        slug: '/encargos',
        purpose: 'Disponibilidad, tarifas y charlas.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('ACEPTO ENCARGOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Trabajar juntos', { style: { size: '4xl', weight: 'regular', align: 'center', tracking: -2 } }),
                p('Reportaje por encargo, formación en periodismo de datos y charlas.', { style: { align: 'center', size: 'lg' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de encargos', style: { padY: '2xl' } }),

          section('offer', [
            container([
              accordion([
                accordionItem('Reportaje por encargo', [
                  p('A partir de 0,45 € por palabra para piezas de investigación, con un mínimo de 2.500 €. Los gastos de desplazamiento y de acceso a documentación van aparte y se acuerdan antes.', { style: { leading: 180 } }),
                ]),
                accordionItem('Formación', [
                  p('Talleres de periodismo de datos y acceso a información pública para redacciones. Dos días, hasta quince personas, 1.800 €.', { style: { leading: 180 } }),
                ]),
                accordionItem('Charlas y mesas redondas', [
                  p('Sobre agua, territorio y administración. 600 € más desplazamiento; gratis para centros educativos públicos y bibliotecas.', { style: { leading: 180 } }),
                ]),
                accordionItem('Lo que no acepto', [
                  p('Contenido patrocinado, informes para empresas del sector sobre el que investigo y cualquier encargo que exija ver el texto antes de publicarlo.', { style: { leading: 180 } }),
                ]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Qué ofrezco', style: { padY: 'xl' } }),

          section('contact', [
            container([
              stack([
                h(2, 'Escribir', { style: { size: '2xl', weight: 'regular' } }),
                form([
                  { name: 'nombre', label: 'Nombre y medio o institución', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'encargo', label: 'Qué encargo es, extensión y plazo', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Contacto', style: { bg: '#f4f1ea', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'portafolio',
    industry: ['periodismo', 'escritura', 'no ficción', 'investigación'],
    styleTags: ['editorial', 'tipografico', 'minimal'],
    interactionTags: ['filtros', 'acordeon', 'formulario'],
    description: 'Portafolio de firma periodística con archivo filtrable por tema, libros publicados y tarifas de encargo, incluida una lista de lo que no acepta. Para profesionales cuya credibilidad es el producto.',
    shortDescription: 'Portafolio periodístico con archivo por tema.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    themePresetId: 'editorial',
  },
);

export const PORTAFOLIO_TEMPLATES: readonly TemplateManifest[] = [
  ferranArquitectura, nubeIlustracion, saraBosch, martaIriondo,
];
