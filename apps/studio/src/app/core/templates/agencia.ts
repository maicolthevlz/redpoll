import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Agencias y consultoras.
 *
 * Todas venden horas de gente lista, así que la diferencia está en cómo lo
 * demuestran: una enseña números, otra enseña método, otra enseña cobertura
 * conseguida y otra enseña a las personas. Esa demostración es la que decide la
 * estructura de cada plantilla.
 */

// ── 1. Norte ────────────────────────────────────────────────────────────────
//
// Agencia de marketing de resultados. Todo el sitio gira sobre números:
// hero con la métrica, casos con antes y después, y precios por retainer.

const norte = defineTemplate(
  {
    id: 'norte-agencia',
    name: 'Norte',
    templateId: 'bento',
    theme: {
      primary: '#0369a1', secondary: '#f97316', background: '#f8fafc', text: '#0c1c2c',
      font: 'Inter', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.04, radius: 12, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Norte · Marketing de resultados', description: 'Agencia de adquisición para negocios que ya venden y quieren vender más.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            h(2, 'Norte', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
            row([
              link('Casos', to('casos')),
              link('Servicios', to('servicios')),
              link('Precios', to('precios')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Pedir auditoría', to('precios'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', shadow: 'soft' } }),

      // Pie con una cifra de cierre encima de las columnas.
      footer: section('footer', [
        container([
          h(3, '11,4 millones gestionados en 2025', { style: { size: '2xl', weight: 'bold', tracking: -1 } }),
          row([
            stack([
              p('Norte Marketing SL', { style: { size: 'sm', weight: 'semibold' } }),
              p('Gran Vía 40, Madrid\nhola@norte.marketing', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              link('Casos con números', to('casos')),
              link('Qué hacemos', to('servicios')),
              link('Precios', to('precios')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true, style: { marginY: 'lg' } }),
          p('© 2026 Norte · Partner certificado de Google y Meta', { style: { size: 'xs' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#0c1c2c', color: '#f8fafc', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La promesa medible y la prueba.',
        home: true,
        sections: ({ section, container, stack, row, grid, card, h, p, badge, button, actions, stat, quote, to }) => [
          // Hero con la cifra como titular: una agencia de resultados que abre con
          // adjetivos ya ha perdido el argumento.
          section('hero', [
            container([
              stack([
                badge('ADQUISICIÓN DE CLIENTES', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Bajamos el coste por cliente un 34 % de media en seis meses', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Trabajamos con negocios que ya facturan y tienen un producto que funciona. No hacemos marca ni comunidad: hacemos que entren clientes a un coste que te salga a cuenta.', { style: { size: 'lg', leading: 165 } }),
                actions([
                  button('Pedir auditoría gratuita', to('precios'), 'primary'),
                  button('Ver casos', to('casos'), 'secondary'),
                ]),
              ], { gap: 'md' }),
              row([
                stat('34 %', 'menos coste por cliente'),
                stat('11,4 M€', 'gestionados en 2025'),
                stat('26', 'clientes activos'),
                stat('4,2', 'años de permanencia media'),
              ], { justify: 'between', wrap: true, style: { marginY: 'xl' } }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('proof', [
            container([
              h(2, 'Tres casos con el antes y el después', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('ECOMMERCE · 8 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'De 42 € a 24 € por venta', { role: 'title' }),
                  p('Tienda de material deportivo. Reestructuramos campañas por margen real en vez de por facturación.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('SERVICIOS · 6 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'De 90 a 310 citas al mes', { role: 'title' }),
                  p('Clínica dental con cinco sedes. El cambio grande fue medir la llamada, no el formulario.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('SAAS · 12 MESES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'De 4 a 19 pruebas cualificadas al día', { role: 'title' }),
                  p('Software de gestión. Dejamos de optimizar registros y empezamos a optimizar demos hechas.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Prueba', style: { padY: '2xl' } }),

          section('fit', [
            container([
              stack([
                h(2, 'No trabajamos con todo el mundo', { style: { size: '2xl', weight: 'bold' } }),
                p('Para que esto funcione hace falta que ya vendas algo, que tengas margen suficiente para pagar publicidad y que alguien pueda atender lo que entre. Si falta cualquiera de las tres cosas, la publicidad sólo acelera el problema y te lo diremos en la auditoría en vez de cobrarte seis meses.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Encaje', style: { bg: '#e6edf5', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Nos dijeron que no en la primera reunión porque no teníamos margen. Volvimos un año después con los números arreglados y ahora llevan toda nuestra adquisición.', 'Iván Rueda · Director general en Bikeline', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'casos',
        title: 'Casos',
        slug: '/casos',
        purpose: 'Resultados por sector.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CON NÚMEROS VERIFICABLES', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Casos', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('Todos los clientes citados han dado permiso para publicar sus cifras.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de casos', style: { padY: '2xl' } }),

          section('cases', [
            container([
              collection('list', [
                card([
                  badge('ECOMMERCE · COSTE POR VENTA -43 %', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Bikeline · material deportivo', { role: 'title', style: { size: 'xl' } }),
                  p('Facturaban bien y perdían dinero en la mitad de los pedidos. Reestructuramos las campañas por margen de producto: bajó la facturación un 8 % y subió el beneficio un 61 %.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['ecommerce'], style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('ECOMMERCE · INGRESO POR VISITA +28 %', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Casa Nogal · menaje', { role: 'title', style: { size: 'xl' } }),
                  p('El problema no era el tráfico sino la ficha de producto. Ocho meses de pruebas sobre la ficha antes de tocar un euro de publicidad.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['ecommerce'], style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('SERVICIOS · CITAS x3,4', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Clínicas Aurora · dental', { role: 'title', style: { size: 'xl' } }),
                  p('Cinco sedes que competían entre sí por las mismas búsquedas. Separamos por zona y empezamos a medir la llamada, no el formulario.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['servicios'], style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
                card([
                  badge('SAAS · DEMOS x4,7', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Tarima · software de obra', { role: 'title', style: { size: 'xl' } }),
                  p('Optimizaban registros y el 80 % no llegaba a demo. Cambiamos el objetivo y el coste por cliente real bajó a la mitad.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['saas'], style: { padY: 'lg', padX: 'lg', border: 'hairline', radius: 'md' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos los sectores',
                  categories: [
                    { id: 'ecommerce', label: 'Ecommerce' },
                    { id: 'servicios', label: 'Servicios' },
                    { id: 'saas', label: 'Software' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Casos por sector', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'servicios',
        title: 'Servicios',
        slug: '/servicios',
        purpose: 'Qué se hace cada mes.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO FRENTES', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Qué hacemos cada mes', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Todos los clientes llevan los cuatro. Separarlos no funciona: la publicidad sin analítica es tirar dinero a ciegas.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de servicios', style: { padY: '2xl' } }),

          section('work', [
            container([
              tabs([
                tab('Publicidad', [
                  card([
                    badge('GOOGLE, META Y LINKEDIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Gestión de campañas', { role: 'title' }),
                    p('Estructura por margen, no por producto. Revisión semanal de pujas y presupuesto, y corte inmediato de lo que no rinde.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                ]),
                tab('Medición', [
                  card([
                    badge('LO PRIMERO QUE MONTAMOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Analítica y atribución', { role: 'title' }),
                    p('Medición del lado del servidor, llamadas telefónicas incluidas y conexión con tu CRM. Si no se puede medir el dinero de verdad, no empezamos.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                ]),
                tab('Conversión', [
                  card([
                    badge('DONDE ESTÁ EL DINERO BARATO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Páginas de destino y pruebas', { role: 'title' }),
                    p('Subir la conversión un punto suele costar menos que bajar el coste por clic un 20 %, y casi nadie lo trabaja.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                ]),
                tab('Informes', [
                  card([
                    badge('UNA REUNIÓN AL MES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                    h(3, 'Cuentas claras', { role: 'title' }),
                    p('Panel abierto todo el mes y una reunión de una hora para decidir el siguiente. Sin presentaciones de cuarenta páginas.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                ]),
              ], { defaultTab: 1 }),
            ], { width: 'contained' }),
          ], { name: 'Los cuatro frentes', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'precios',
        title: 'Precios',
        slug: '/precios',
        purpose: 'Cuotas, mínimos y auditoría.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem, form }) => [
          section('hero', [
            container([
              stack([
                badge('CUOTA FIJA, NO PORCENTAJE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Cobramos igual gastes lo que gastes', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Cobrar un porcentaje de la inversión premia gastar más, que es justo lo contrario de lo que te conviene.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precios', style: { padY: '2xl' } }),

          section('plans', [
            container([
              grid([
                card([
                  badge('1.900 €/MES', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Un canal', { role: 'title' }),
                  p('Para inversiones de hasta 15.000 € al mes. Incluye medición y una página de destino.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'md', shadow: 'soft' } }),
                card([
                  badge('3.400 €/MES', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Multicanal', { role: 'title' }),
                  p('Hasta 60.000 € al mes de inversión, con pruebas de conversión continuas.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'primary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'md', shadow: 'strong' } }),
                card([
                  badge('DESDE 6.000 €/MES', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'secondary' } }),
                  h(3, 'Equipo dedicado', { role: 'title' }),
                  p('Dos personas asignadas en exclusiva. Para inversiones por encima de 60.000 €.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'md', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Cuotas', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'Condiciones', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Hay permanencia?', [p('Tres meses al principio, que es lo que tarda en verse si funciona. Después, mes a mes con treinta días de aviso.', { style: { leading: 165 } })]),
                accordionItem('¿Quién es dueño de las cuentas?', [p('Tú, siempre. Las cuentas de publicidad y analítica se crean a tu nombre y si te vas te las quedas con todo el histórico.', { style: { leading: 165 } })]),
                accordionItem('¿Qué es la auditoría gratuita?', [p('Dos semanas revisando lo que ya tienes y un informe con qué está mal y cuánto puede mejorar. Sin compromiso y sin que te llamemos después si no quieres.', { style: { leading: 165 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { padY: 'xl' } }),

          section('audit', [
            container([
              stack([
                h(2, 'Pedir la auditoría', { style: { size: '2xl', weight: 'bold' } }),
                p('Necesitamos acceso de lectura a tus cuentas. En dos semanas tienes el informe.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo de trabajo', kind: 'email', required: true },
                  { name: 'inversion', label: 'Qué inviertes al mes y en qué canales', kind: 'textarea', required: true },
                ], 'Pedir auditoría'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Auditoría', style: { bg: '#e6edf5', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'agencia',
    industry: ['marketing', 'publicidad', 'adquisición', 'agencia'],
    styleTags: ['geometrico', 'luminoso', 'minimal'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Agencia de resultados construida sobre cifras: casos con antes y después, cuota fija en vez de porcentaje y una sección que descarta a los clientes que no encajan. Para agencias que compiten por rendimiento.',
    shortDescription: 'Agencia de resultados con casos medidos.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    featured: true,
    themePresetId: 'bento',
  },
);

// ── 2. Vértice ──────────────────────────────────────────────────────────────
//
// Consultoría de estrategia. Vende criterio, así que el sitio se apoya en
// publicaciones y en un método explicado. Hero editorial sin acciones.

const vertice = defineTemplate(
  {
    id: 'vertice-consultoria',
    name: 'Vértice',
    templateId: 'minimal',
    theme: {
      primary: '#1e3a5f', secondary: '#8c6d3f', background: '#fbfaf8', text: '#1a1a1a',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Inter',
      scale: 1.06, radius: 4, buttonStyle: 'square', shadow: 'none',
      spacing: 'airy', containerWidth: 'contained', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Vértice · Consultoría de estrategia', description: 'Consultoría independiente para decisiones de cartera y crecimiento.' },
    shell: ({ section, container, row, stack, h, p, link, to }) => ({
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Vértice', { style: { size: 'xl', weight: 'regular', tracking: -1 } }),
              p('Consultoría independiente', { style: { size: 'xs', upper: true, tracking: 5 } }),
            ], { gap: 'none' }),
            row([
              link('Práctica', to('practica')),
              link('Publicaciones', to('publicaciones')),
              link('Equipo', to('equipo')),
              link('Contacto', to('contacto')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline' } }),

      // Pie en tres columnas sobrias, sin llamada a la acción.
      footer: section('footer', [
        container([
          row([
            stack([
              p('Vértice Consultores', { style: { size: 'sm', weight: 'semibold' } }),
              p('Paseo de Gracia 55\n08007 Barcelona', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              link('Áreas de práctica', to('practica')),
              link('Publicaciones', to('publicaciones')),
              link('Equipo', to('equipo')),
            ], { gap: 'xs' }),
            stack([
              p('contacto@vertice.consulting', { style: { size: 'sm' } }),
              p('+34 932 000 000', { style: { size: 'sm' } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Vértice Consultores SLP · Sin vínculos con proveedores de tecnología', { style: { size: 'xs', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#f0eeea', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La postura y las áreas de práctica.',
        home: true,
        sections: ({ section, container, stack, columns, column, h, p, badge, list, quote, collection, card }) => [
          // Hero editorial de una sola declaración larga: es lo que compra un
          // consejo de administración, no un botón de «pide una demo».
          section('hero', [
            container([
              badge('DESDE 2009 · INDEPENDIENTE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'Consultoría que no vende lo que después implementa', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
              p('No tenemos división de tecnología ni acuerdos con proveedores. Cuando recomendamos algo, nadie de esta casa cobra por ejecutarlo, y esa es la única forma de que la recomendación signifique algo.', { style: { size: 'lg', leading: 180, width: 'content' } }),
            ], { width: 'contained', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('practice', [
            container([
              columns('40-60', [
                column([
                  h(2, 'Tres áreas', { style: { size: '3xl', weight: 'regular', tracking: -2 } }),
                ]),
                column([
                  list([
                    'Estrategia de cartera: qué negocios sostener, cuáles vender y cuáles cerrar.',
                    'Crecimiento: dónde está el margen que no se está capturando.',
                    'Organización: cómo se decide y quién decide, que suele ser el problema real.',
                  ], { style: { leading: 200, size: 'lg' } }),
                ]),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Áreas de práctica', style: { padY: '2xl' } }),

          section('writing', [
            container([
              h(2, 'Publicado recientemente', { style: { size: '2xl', weight: 'regular', marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('MARZO 2026 · 24 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'El coste de no decidir', { role: 'title', style: { size: 'xl' } }),
                  p('Análisis de 140 procesos de desinversión en el mercado español y de qué pasó con los que se aplazaron.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('NOVIEMBRE 2025 · 18 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Comités que no deciden', { role: 'title', style: { size: 'xl' } }),
                  p('Por qué las empresas medianas acumulan órganos de gobierno y qué pasa cuando se eliminan.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Publicaciones recientes', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Nos recomendaron cerrar la línea que más facturaba. Tardamos un año en hacerles caso y nos costó ese año.', 'Consejera delegada · grupo industrial, 400 empleados', { style: { size: 'xl', italic: true, leading: 165 } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: '#f0eeea', padY: '2xl' } }),
        ],
      },
      {
        key: 'practica',
        title: 'Práctica',
        slug: '/practica',
        purpose: 'Cómo se estructura un encargo.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('ENCARGOS DE OCHO A DIECISÉIS SEMANAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Cómo trabajamos un encargo', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Equipos de tres personas como máximo. No ponemos a un socio a vender y a becarios a trabajar.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de práctica', style: { padY: '2xl' } }),

          section('phases', [
            container([
              timeline([
                milestone('Encuadre', [p('Dos semanas para acordar qué pregunta hay que responder. La mitad de los encargos cambian de pregunta aquí.', { style: { leading: 175 } })], { eyebrow: 'SEMANAS 1-2' }),
                milestone('Análisis', [p('Datos internos, entrevistas y mercado. Es la parte larga y la que no se puede comprimir.', { style: { leading: 175 } })], { eyebrow: 'SEMANAS 3-9' }),
                milestone('Contraste', [p('Presentamos hallazgos incómodos antes de la conclusión, para que nadie los vea por primera vez en el consejo.', { style: { leading: 175 } })], { eyebrow: 'SEMANA 10' }),
                milestone('Recomendación', [p('Documento corto con la decisión recomendada, sus alternativas y qué habría que ver para cambiar de opinión.', { style: { leading: 175 } })], { eyebrow: 'SEMANAS 11-12' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Fases', style: { padY: 'xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Reglas de la casa', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'No aceptamos dos clientes que compitan en el mismo mercado a la vez.',
                  'No cobramos por resultados: sesga el análisis desde el primer día.',
                  'El equipo que vende es el que trabaja.',
                  'Si la respuesta es «no hagáis nada», se entrega igual y se cobra igual.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reglas', style: { bg: '#f0eeea', padY: '2xl' } }),
        ],
      },
      {
        key: 'publicaciones',
        title: 'Publicaciones',
        slug: '/publicaciones',
        purpose: 'Los informes publicados.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                h(1, 'Publicaciones', { style: { size: '4xl', weight: 'regular', tracking: -2 } }),
                p('Publicamos dos informes al año con datos propios. Son gratuitos y no piden correo.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de publicaciones', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('list', [
                card([
                  badge('ESTRATEGIA · 2026', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'El coste de no decidir', { role: 'title', style: { size: 'xl' } }),
                  p('Ciento cuarenta procesos de desinversión analizados. Los que se aplazaron más de dos años perdieron de media un 34 % de valor.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['estrategia'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('ORGANIZACIÓN · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Comités que no deciden', { role: 'title', style: { size: 'xl' } }),
                  p('Empresas de 200 a 1.000 empleados acumulan de media once órganos de gobierno. Qué pasó en las que eliminaron la mitad.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['organizacion'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('CRECIMIENTO · 2025', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'El margen escondido en el catálogo', { role: 'title', style: { size: 'xl' } }),
                  p('En el 70 % de las empresas analizadas, menos de la quinta parte de las referencias aportaba todo el beneficio.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['crecimiento'], style: { padY: 'lg', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todas',
                  categories: [
                    { id: 'estrategia', label: 'Estrategia' },
                    { id: 'crecimiento', label: 'Crecimiento' },
                    { id: 'organizacion', label: 'Organización' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Informes', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'equipo',
        title: 'Equipo',
        slug: '/equipo',
        purpose: 'Quiénes firman los encargos.',
        sections: ({ section, container, columns, column, stack, row, stat, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CATORCE PERSONAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Pequeños a propósito', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Podríamos ser el triple aceptando encargos que no sabemos hacer. Preferimos rechazarlos y recomendar a quien sí.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de equipo', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('14', 'personas'),
                stat('17', 'años'),
                stat('3', 'socios'),
                stat('0', 'acuerdos con proveedores'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('partners', [
            container([
              columns('33-33-33', [
                column([
                  h(2, 'Elena Vidal', { style: { size: 'xl', weight: 'regular' } }),
                  p('Cartera y desinversión. Veinte años en banca de inversión antes de fundar la casa.', { style: { leading: 175, size: 'sm' } }),
                ], { gap: 'xs' }),
                column([
                  h(2, 'Ramón Puig', { style: { size: 'xl', weight: 'regular' } }),
                  p('Crecimiento y precios. Viene de dirección general en distribución alimentaria.', { style: { leading: 175, size: 'sm' } }),
                ], { gap: 'xs' }),
                column([
                  h(2, 'Aitor Lasa', { style: { size: 'xl', weight: 'regular' } }),
                  p('Organización y gobierno. Doce años en consultoría internacional y dos libros publicados.', { style: { leading: 175, size: 'sm' } }),
                ], { gap: 'xs' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Socios', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'contacto',
        title: 'Contacto',
        slug: '/contacto',
        purpose: 'Cómo plantear un encargo.',
        sections: ({ section, container, stack, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('PRIMERA CONVERSACIÓN SIN COSTE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Plantear un encargo', { style: { size: '4xl', weight: 'regular', align: 'center', tracking: -2 } }),
                p('Una hora para entender si la pregunta que traes es la correcta. A veces la conclusión es que no hace falta encargo.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de contacto', style: { padY: '2xl' } }),

          section('form', [
            container([
              stack([
                form([
                  { name: 'nombre', label: 'Nombre y cargo', kind: 'text', required: true },
                  { name: 'empresa', label: 'Empresa y sector', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'asunto', label: 'Qué decisión tenéis pendiente', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Formulario', style: { bg: '#f0eeea', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'agencia',
    industry: ['consultoría', 'estrategia', 'gobierno corporativo', 'servicios profesionales'],
    styleTags: ['editorial', 'minimal', 'tipografico'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Consultoría de estrategia que vende criterio: publicaciones propias con datos, fases de encargo y reglas de independencia declaradas. Para firmas donde la credibilidad importa más que la conversión.',
    shortDescription: 'Consultoría independiente con publicaciones.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    themePresetId: 'editorial',
  },
);

// ── 3. Ruido ────────────────────────────────────────────────────────────────
//
// Agencia de comunicación y relaciones públicas. Vende cobertura conseguida, y
// el sitio lo demuestra con titulares reales y cifras de repercusión.

const ruido = defineTemplate(
  {
    id: 'ruido-comunicacion',
    name: 'Ruido',
    templateId: 'maximal',
    theme: {
      primary: '#dc2626', secondary: '#1e293b', background: '#fffdf7', text: '#171717',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.1, radius: 8, buttonStyle: 'rounded', shadow: 'strong',
      spacing: 'compact', containerWidth: 'wide', surface: 'flat', border: 'solid',
    },
    seo: { title: 'Ruido · Comunicación y prensa', description: 'Agencia de comunicación para marcas que tienen algo que contar.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      banner: section('banner', [
        container([
          p('Buscamos redactor senior · Incorporación en abril', { style: { size: 'sm', weight: 'medium', align: 'center' } }),
        ], { width: 'wide' }),
      ], { name: 'Aviso', style: { bg: 'secondary', color: 'on-primary', padY: 'xs' } }),

      // Cabecera compacta con la marca dentro de un badge: es una agencia que
      // vende titulares, y su propia cabecera se comporta como uno.
      header: section('header', [
        container([
          row([
            row([
              badge('RUIDO', { style: { size: 'lg', weight: 'black', tracking: 4, bg: 'primary', color: 'on-primary', padX: 'sm', padY: 'xs' } }),
              p('Comunicación', { style: { size: 'sm', upper: true, tracking: 4 } }),
            ], { gap: 'sm', align: 'center', name: 'Marca' }),
            row([
              link('Cobertura', to('cobertura')),
              link('Servicios', to('servicios')),
              link('Equipo', to('equipo')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Hablar', to('equipo'), 'primary')]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'sm', border: 'solid' } }),

      // El pie cierra con un titular, que es exactamente lo que vende la casa.
      footer: section('footer', [
        container([
          h(3, '¿Tienes algo que sea noticia?', { style: { size: '3xl', weight: 'black', tracking: -2 } }),
          p('prensa@ruido.agency · +34 915 000 000 · Madrid y Valencia', { style: { size: 'lg' } }),
          row([
            link('Cobertura conseguida', to('cobertura')),
            link('Qué hacemos', to('servicios')),
            link('Quiénes somos', to('equipo')),
          ], { gap: 'lg', wrap: true }),
          p('© 2026 Ruido Comunicación', { style: { size: 'xs' } }),
        ], { width: 'wide', gap: 'md' }),
      ], { name: 'Pie', style: { bg: 'secondary', color: 'on-primary', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La promesa y la cobertura conseguida.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, button, actions, row, stat, to }) => [
          // Hero con titulares reales dentro: en comunicación, la prueba es la
          // portada conseguida y ponerla abajo la convierte en decoración.
          section('hero', [
            container([
              stack([
                badge('AGENCIA DE COMUNICACIÓN', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Si no hay noticia, no hay nota de prensa', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
                p('La mayoría de las notas de prensa no las lee nadie porque no cuentan nada. Trabajamos al revés: primero buscamos qué de lo que haces es noticia y luego llamamos.', { style: { size: 'lg', leading: 165 } }),
                actions([
                  button('Ver cobertura', to('cobertura'), 'primary'),
                  button('Qué hacemos', to('servicios'), 'secondary'),
                ]),
              ], { gap: 'md' }),
              collection('horizontal', [
                card([
                  badge('EL PAÍS · NEGOCIOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Portada de suplemento para un cliente de agroalimentación', { role: 'title', style: { size: 'lg' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('CADENA SER · HOY POR HOY', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Entrevista de doce minutos en horario de máxima audiencia', { role: 'title', style: { size: 'lg' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('EXPANSIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Doble página sobre relevo generacional en la empresa familiar', { role: 'title', style: { size: 'lg' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
              ], { style: { marginY: 'xl' } }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('340', 'impactos en 2025'),
                stat('19', 'clientes'),
                stat('7', 'periodistas en plantilla'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('method', [
            container([
              stack([
                h(2, 'Por qué contratamos periodistas y no comerciales', { style: { size: '3xl', weight: 'black', tracking: -2 } }),
                p('Las siete personas del equipo han trabajado en una redacción. Saben qué hora es mala para llamar, qué tema no va a entrar nunca y cómo se escribe algo que un redactor pueda publicar casi tal cual. Eso no se aprende en un máster de comunicación corporativa.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Método', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'cobertura',
        title: 'Cobertura',
        slug: '/cobertura',
        purpose: 'Impactos conseguidos por medio.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('2025 · 340 IMPACTOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Cobertura conseguida', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
                p('Sin publirreportajes ni contenido pagado. Todo lo que sale aquí lo decidió un redactor.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de cobertura', style: { padY: '2xl' } }),

          section('clips', [
            container([
              collection('grid', [
                card([
                  badge('PRENSA · EL PAÍS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Portada de suplemento', { role: 'title' }),
                  p('Un cliente de agroalimentación y el debate sobre precios en origen.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['prensa'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('PRENSA · EXPANSIÓN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Doble página en economía', { role: 'title' }),
                  p('Relevo generacional en empresa familiar, con datos propios del cliente.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['prensa'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('RADIO · CADENA SER', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Entrevista en Hoy por Hoy', { role: 'title' }),
                  p('Doce minutos en horario de máxima audiencia.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['radio'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('RADIO · ONDA CERO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Tertulia económica semanal', { role: 'title' }),
                  p('Un cliente convertido en colaborador habitual del programa.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['radio'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('TV · TVE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Reportaje en informativo', { role: 'title' }),
                  p('Tres minutos en el telediario de las nueve sobre sequía.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['tv'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
                card([
                  badge('TV · LA SEXTA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Pieza en programa de tarde', { role: 'title' }),
                  p('Sobre precios de alimentación, con portavoz preparado por nosotros.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['tv'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todos los medios',
                  categories: [
                    { id: 'prensa', label: 'Prensa' },
                    { id: 'radio', label: 'Radio' },
                    { id: 'tv', label: 'Televisión' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Impactos', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'servicios',
        title: 'Servicios',
        slug: '/servicios',
        purpose: 'Qué se contrata y a qué precio.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CUOTA MENSUAL O PROYECTO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Servicios', { style: { size: '4xl', weight: 'black', align: 'center', tracking: -3 } }),
                p('La relación con prensa es de fondo: en menos de seis meses no hay resultados que valgan.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de servicios', style: { padY: '2xl' } }),

          section('offer', [
            container([
              accordion([
                accordionItem('Gabinete de prensa · desde 2.800 €/mes', [
                  p('Relación continua con medios, notas cuando hay algo que contar, gestión de peticiones y preparación de portavoces. Mínimo seis meses porque antes no se ve nada.', { style: { leading: 175 } }),
                ]),
                accordionItem('Lanzamiento · desde 9.000 €', [
                  p('Campaña puntual de tres meses para un producto, un informe o una apertura. Incluye estrategia, materiales y la ronda de llamadas.', { style: { leading: 175 } }),
                ]),
                accordionItem('Preparación de portavoces · 2.400 €', [
                  p('Dos sesiones con cámara y simulacro de entrevista hostil. Es lo que más agradece la gente después.', { style: { leading: 175 } }),
                ]),
                accordionItem('Gestión de crisis · a medida', [
                  p('Disponibilidad 24 horas durante el episodio. Sólo para clientes con los que ya trabajamos: entrar en una crisis sin conocer la casa no funciona.', { style: { leading: 175 } }),
                ]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Catálogo', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'equipo',
        title: 'Equipo',
        slug: '/equipo',
        purpose: 'Quiénes llaman a los medios.',
        sections: ({ section, container, columns, column, stack, h, p, badge, form, list }) => [
          section('hero', [
            container([
              columns('50-50', [
                column([
                  badge('SIETE PERIODISTAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'Todos hemos estado al otro lado del teléfono', { style: { size: '4xl', weight: 'black', leading: 95, tracking: -3 } }),
                  p('Entre los siete sumamos sesenta años de redacción en prensa, radio y televisión.', { style: { size: 'lg', leading: 165 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    'Dos vienen de prensa económica',
                    'Dos de radio generalista',
                    'Uno de informativos de televisión',
                    'Dos de agencias de noticias',
                  ], { style: { leading: 195 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de equipo', style: { padY: '2xl' } }),

          section('contact', [
            container([
              stack([
                h(2, 'Hablar con nosotros', { style: { size: '2xl', weight: 'black', tracking: -1 } }),
                p('Cuéntanos qué quieres contar y te decimos si tiene recorrido en medios. Gratis y sin rodeos.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'asunto', label: 'Qué quieres contar y por qué crees que es noticia', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Contacto', style: { bg: '#f5eee2', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'agencia',
    industry: ['comunicación', 'relaciones públicas', 'prensa', 'agencia'],
    styleTags: ['brutalista', 'tipografico', 'calido'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Agencia de comunicación que demuestra con cobertura real: impactos filtrables por medio, servicios con precio y equipo de periodistas. Para agencias cuyo argumento es lo que ya han conseguido publicar.',
    shortDescription: 'Agencia de prensa con cobertura demostrada.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    isNew: true,
    themePresetId: 'bold',
  },
);

// ── 4. Enlace ───────────────────────────────────────────────────────────────
//
// Agencia de selección de personal. Tiene dos públicos opuestos —empresas y
// candidatos— y toda la estructura del sitio existe para separarlos sin
// esconder a ninguno.

const enlace = defineTemplate(
  {
    id: 'enlace-talento',
    name: 'Enlace',
    templateId: 'glass',
    theme: {
      primary: '#4338ca', secondary: '#14b8a6', background: '#f7f7fd', text: '#1e1b3a',
      font: 'Manrope', headingFont: 'Manrope', bodyFont: 'Inter',
      scale: 1, radius: 20, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'glass', border: 'hairline',
    },
    seo: { title: 'Enlace · Selección de perfiles técnicos', description: 'Selección especializada en perfiles de ingeniería y datos.' },
    shell: ({ section, container, row, stack, columns, column, h, p, badge, link, button, actions, to }) => ({
      // Dos accesos en la cabecera porque hay dos públicos con intereses
      // opuestos: quien contrata y quien busca. Un solo menú obligaba a uno de
      // los dos a leer lo que no le sirve.
      header: section('header', [
        container([
          stack([
            row([
              h(2, 'Enlace', { style: { size: 'xl', weight: 'bold' } }),
              row([
                link('Para empresas', to('empresas')),
                link('Para candidatos', to('candidatos')),
              ], { gap: 'md', align: 'center', name: 'Accesos' }),
            ], { justify: 'between', align: 'center' }),
            row([
              link('Ofertas abiertas', to('ofertas')),
              link('Cómo trabajamos', to('empresas')),
              badge('14 PROCESOS ABIERTOS', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { gap: 'md', align: 'center', wrap: true, name: 'Navegación' }),
          ], { gap: 'sm' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', border: 'hairline' } }),

      // El pie repite la bifurcación de la portada en dos columnas: quien llega
      // hasta abajo sigue siendo empresa o candidato, y mezclarlo aquí obligaría
      // otra vez a leer lo que no le toca.
      footer: section('footer', [
        container([
          columns('50-50', [
            column([
              badge('EMPRESAS', { style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
              h(3, 'Necesito contratar'),
              link('Cómo trabajamos', to('empresas')),
              link('Honorarios y garantía', to('empresas')),
            ], { gap: 'xs' }),
            column([
              badge('CANDIDATOS', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
              h(3, 'Estoy buscando'),
              link('Ofertas abiertas', to('ofertas')),
              link('Cómo tratamos tus datos', to('candidatos')),
            ], { gap: 'xs' }),
          ], { mobile: 'stack' }),
          p('Enlace Talento · Bilbao y remoto · © 2026 · Nunca enviamos tu currículum sin permiso', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#e9e8f8', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Separar los dos públicos desde el principio.',
        home: true,
        sections: ({ section, container, stack, grid, card, h, p, badge, button, row, stat, quote, to }) => [
          // El hero bifurca: dos tarjetas grandes, una por público. Cualquier otra
          // cosa obliga a la mitad de las visitas a leer lo que no les toca.
          section('hero', [
            container([
              stack([
                badge('SELECCIÓN DE PERFILES TÉCNICOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, '¿Contratas o te contratan?', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -2 } }),
              ], { gap: 'sm', align: 'center' }),
              grid([
                card([
                  badge('CONTRATO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(2, 'Necesito cubrir una vacante', { role: 'title', style: { size: '2xl', weight: 'bold' } }),
                  p('Trabajamos perfiles de ingeniería, datos e infraestructura. Presentamos entre tres y cinco candidatos por proceso, nunca veinte currículums sin filtrar.', { role: 'body', style: { leading: 170 } }),
                  button('Cómo trabajamos', to('empresas'), 'primary'),
                ], { hover: 'lift', style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('BUSCO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                  h(2, 'Estoy buscando trabajo', { role: 'title', style: { size: '2xl', weight: 'bold' } }),
                  p('Catorce procesos abiertos con el salario publicado siempre. No mandamos tu currículum a ningún sitio sin decírtelo antes.', { role: 'body', style: { leading: 170 } }),
                  button('Ver ofertas', to('ofertas'), 'secondary'),
                ], { hover: 'lift', style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 2 }, gap: 'lg', style: { marginY: 'xl' } }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('38', 'días de media por proceso'),
                stat('91 %', 'siguen en la empresa al año'),
                stat('100 %', 'ofertas con salario público'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Tres cosas que no hacemos', { style: { size: '2xl', weight: 'bold' } }),
                p('No publicamos ofertas sin salario, porque hacer perder el tiempo a alguien durante cuatro entrevistas para acabar en una cifra imposible es una falta de respeto. No mandamos currículums sin permiso explícito. Y no presentamos a nadie a una empresa cuyo equipo no hayamos conocido en persona.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reglas', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Es la primera vez que un reclutador me dice el salario en el primer mensaje. Sólo por eso contesté.', 'Candidata colocada en 2025', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: '#e9e8f8', padY: '2xl' } }),
        ],
      },
      {
        key: 'empresas',
        title: 'Para empresas',
        slug: '/empresas',
        purpose: 'Método, honorarios y garantía.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, accordion, accordionItem, form }) => [
          section('hero', [
            container([
              stack([
                badge('38 DÍAS DE MEDIA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Tres candidatos buenos, no veinte currículums', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Nuestro trabajo es filtrar, no reenviar. Si te mandamos cinco personas es porque las cinco podrían hacer el trabajo.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de empresas', style: { padY: '2xl' } }),

          section('process', [
            container([
              timeline([
                milestone('Conocemos al equipo', [p('Un día en vuestra oficina hablando con quien va a trabajar con la persona. Sin esto no aceptamos el encargo.', { style: { leading: 170 } })], { eyebrow: 'SEMANA 1' }),
                milestone('Búsqueda activa', [p('No publicamos y esperamos: buscamos y escribimos uno a uno, con el salario en el primer mensaje.', { style: { leading: 170 } })], { eyebrow: 'SEMANAS 2-4' }),
                milestone('Entrevista técnica nuestra', [p('Antes de presentaros a nadie. Es lo que permite mandar tres en vez de treinta.', { style: { leading: 170 } })], { eyebrow: 'SEMANAS 3-5' }),
                milestone('Presentación y acompañamiento', [p('Os pasamos el informe de cada candidato y acompañamos hasta la firma y la incorporación.', { style: { leading: 170 } })], { eyebrow: 'SEMANAS 5-6' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'Proceso', style: { padY: 'xl' } }),

          section('fees', [
            container([
              h(2, 'Honorarios y garantía', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Cuánto cuesta?', [p('El 18 % del salario bruto anual del primer año, facturado a la incorporación. Sin anticipo y sin exclusividad obligatoria.', { style: { leading: 170 } })]),
                accordionItem('¿Qué garantía hay?', [p('Si la persona se va o no supera el periodo de prueba en los primeros seis meses, repetimos el proceso sin coste. Ha pasado dos veces en cuatro años.', { style: { leading: 170 } })]),
                accordionItem('¿Y si no encontráis a nadie?', [p('No se factura nada. Es el riesgo que asumimos y es la razón de que rechacemos encargos con condiciones fuera de mercado.', { style: { leading: 170 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Honorarios', style: { bg: '#e9e8f8', padY: 'xl' } }),

          section('brief', [
            container([
              stack([
                h(2, 'Contarnos la vacante', { style: { size: '2xl', weight: 'bold' } }),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo de trabajo', kind: 'email', required: true },
                  { name: 'vacante', label: 'Qué perfil buscáis, con qué salario y para cuándo', kind: 'textarea', required: true },
                ], 'Enviar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Formulario de empresa', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'ofertas',
        title: 'Ofertas',
        slug: '/ofertas',
        purpose: 'Procesos abiertos con salario.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('14 PROCESOS ABIERTOS · SALARIO SIEMPRE VISIBLE', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Ofertas', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Todas indican salario, modalidad y si el equipo trabaja en remoto de verdad.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de ofertas', style: { padY: '2xl' } }),

          section('jobs', [
            container([
              collection('list', [
                card([
                  badge('58-72 K€ · REMOTO · BACKEND', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Ingeniera de backend sénior · fintech', { role: 'title', style: { size: 'xl' } }),
                  p('Go y PostgreSQL. Equipo de nueve personas, remoto desde 2020 y con reuniones sólo dos días a la semana.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['ingenieria'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('45-58 K€ · HÍBRIDO BILBAO · FRONTEND', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Desarrollador frontend · salud digital', { role: 'title', style: { size: 'xl' } }),
                  p('TypeScript y accesibilidad de verdad: el producto lo usan profesionales sanitarios a diario.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['ingenieria'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('62-80 K€ · REMOTO · DATOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Ingeniera de datos · logística', { role: 'title', style: { size: 'xl' } }),
                  p('Montar la plataforma de datos desde cero. Hay presupuesto y no hay legado.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['datos'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('70-90 K€ · HÍBRIDO MADRID · INFRA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'SRE sénior · comercio electrónico', { role: 'title', style: { size: 'xl' } }),
                  p('Guardias pagadas aparte y una por mes como máximo. Lo preguntamos porque siempre se pregunta.', { role: 'body', style: { leading: 165 } }),
                ], { categories: ['infra'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todas',
                  search: true,
                  categories: [
                    { id: 'ingenieria', label: 'Ingeniería' },
                    { id: 'datos', label: 'Datos' },
                    { id: 'infra', label: 'Infraestructura' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Procesos abiertos', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'candidatos',
        title: 'Para candidatos',
        slug: '/candidatos',
        purpose: 'Qué hacemos con tus datos y tu tiempo.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('TU CURRÍCULUM NO SE MUEVE SIN TU PERMISO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Cómo te vamos a tratar', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -2 } }),
                p('Escrito aquí para que puedas reclamárnoslo si no lo cumplimos.', { style: { align: 'center', size: 'lg', leading: 170 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de candidatos', style: { padY: '2xl' } }),

          section('promises', [
            container([
              stack([
                h(2, 'Nuestro compromiso', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'El salario va en el primer mensaje, siempre.',
                  'No mandamos tu currículum a nadie sin pedirte permiso para esa empresa concreta.',
                  'Si te descartan, te decimos por qué de verdad, no «hemos seguido con otro perfil».',
                  'Contestamos aunque la respuesta sea que no. En una semana como mucho.',
                  'No te llamamos para vacantes que no encajan sólo para llenar el proceso.',
                ], { style: { leading: 195, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Compromiso', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Dudas', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Me cobráis algo?', [p('Nunca. Nos paga la empresa que contrata. Cualquiera que te pida dinero por buscarte trabajo te está estafando.', { style: { leading: 170 } })]),
                accordionItem('¿Cuánto guardáis mis datos?', [p('Dos años, y te avisamos antes de que caduque para que decidas. Puedes pedir que los borremos en cualquier momento y se hace el mismo día.', { style: { leading: 170 } })]),
                accordionItem('¿Y si mi empresa actual se entera?', [p('No puede: no publicamos perfiles ni compartimos nada sin permiso explícito para una empresa concreta.', { style: { leading: 170 } })]),
              ], { icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas de candidatos', style: { bg: '#e9e8f8', padY: 'xl' } }),

          section('apply', [
            container([
              stack([
                h(2, 'Dejarnos tu perfil', { style: { size: '2xl', weight: 'bold' } }),
                p('Aunque ahora no busques. Te escribimos sólo cuando salga algo que encaje de verdad.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'perfil', label: 'A qué te dedicas y qué buscarías', kind: 'textarea', required: true },
                ], 'Enviar perfil'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Candidatura', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'agencia',
    industry: ['recursos humanos', 'selección', 'talento', 'reclutamiento'],
    styleTags: ['luminoso', 'geometrico', 'minimal'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Agencia de selección con dos recorridos separados desde el hero —empresa y candidato—, ofertas con salario visible y compromisos por escrito. Para negocios con dos públicos de intereses opuestos.',
    shortDescription: 'Selección técnica con doble recorrido.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    themePresetId: 'glass',
  },
);

export const AGENCIA_TEMPLATES: readonly TemplateManifest[] = [
  norte, vertice, ruido, enlace,
];
