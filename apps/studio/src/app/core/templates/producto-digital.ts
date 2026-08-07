import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Producto digital.
 *
 * Es la categoría donde más se repite la misma página: hero, tres ventajas,
 * testimonios y precios. Aquí cada plantilla ataca una duda distinta del
 * comprador —¿me sirve?, ¿me cabe en el móvil?, ¿se integra con lo mío?,
 * ¿lo puedo montar sin equipo técnico?— y esa duda decide la estructura.
 */

// ── 1. Cauce ────────────────────────────────────────────────────────────────
//
// Analítica para equipos de producto. Hero con la promesa y las tres preguntas
// que responde, comparativa por plan y una página de integraciones filtrable.

const cauce = defineTemplate(
  {
    id: 'cauce-analytics',
    name: 'Cauce',
    templateId: 'bento',
    theme: {
      primary: '#1d4ed8', secondary: '#0ea5e9', background: '#f6f8fc', text: '#0f1b33',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Inter',
      scale: 1.04, radius: 14, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Cauce · Analítica de producto', description: 'Analítica de producto para equipos que deciden con datos y sin data warehouse.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      banner: section('banner', [
        container([
          row([
            p('Nueva versión: informes compartidos sin cuenta', { style: { size: 'sm', weight: 'medium' } }),
            link('Ver qué cambia', to('producto'), { style: { size: 'sm', weight: 'semibold' } }),
          ], { justify: 'center', align: 'center', gap: 'sm' }),
        ], { width: 'wide' }),
      ], { name: 'Aviso', style: { bg: 'primary', color: 'on-primary', padY: 'xs' } }),

      header: section('header', [
        container([
          row([
            h(2, 'Cauce', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
            row([
              link('Producto', to('producto')),
              link('Integraciones', to('integraciones')),
              link('Precios', to('precios')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([
              button('Entrar', to('precios'), 'ghost'),
              button('Probar gratis', to('precios'), 'primary'),
            ]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', border: 'hairline' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Cauce'),
              p('Analítica de producto para equipos pequeños.', { style: { size: 'sm', leading: 160 } }),
            ], { gap: 'xs' }),
            stack([
              badge('PRODUCTO', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Qué hace', to('producto')),
              link('Integraciones', to('integraciones')),
              link('Precios', to('precios')),
            ], { gap: 'xs' }),
            stack([
              badge('EMPRESA', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Sobre Cauce', to('producto')),
              link('Contacto de ventas', to('precios')),
            ], { gap: 'xs' }),
            stack([
              badge('LEGAL', { style: { size: 'xs', upper: true, tracking: 6 } }),
              p('Datos alojados en la UE\nCumplimiento RGPD', { style: { size: 'sm', leading: 160 } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Cauce Analytics S.L. · Valencia', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#e8eefa', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué resuelve el producto y para quién.',
        home: true,
        sections: ({ section, container, stack, grid, card, h, p, badge, button, actions, quote, row, stat, to }) => [
          // Hero con las tres preguntas debajo: en analítica, la objeción real
          // no es el precio, es «¿esto responde a lo que yo pregunto?».
          section('hero', [
            container([
              stack([
                badge('ANALÍTICA DE PRODUCTO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Saber qué hace la gente en tu producto sin montar un almacén de datos', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Se instala en una tarde, no necesita ingeniero de datos y responde a las preguntas que de verdad se hacen en una reunión de producto.', { style: { align: 'center', size: 'lg', leading: 165 } }),
                actions([
                  button('Probar catorce días', to('precios'), 'primary'),
                  button('Ver cómo funciona', to('producto'), 'secondary'),
                ], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
              grid([
                card([
                  h(3, '¿Dónde se atascan?', { role: 'title' }),
                  p('Embudos por versión, plataforma y plan, sin definir eventos nuevos cada vez.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, '¿Quién vuelve?', { role: 'title' }),
                  p('Retención por cohorte semanal desde el primer día, sin configurar nada.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  h(3, '¿Sirvió el cambio?', { role: 'title' }),
                  p('Comparación antes y después de cada despliegue, marcada automáticamente.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md', style: { marginY: 'xl' } }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('1 tarde', 'para tener datos'),
                stat('0', 'ingenieros de datos'),
                stat('UE', 'alojamiento de datos'),
                stat('740', 'equipos usándolo'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('audience', [
            container([
              stack([
                h(2, 'Para quién es, y para quién no', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
                p('Cauce está pensado para equipos de entre tres y cincuenta personas que ya tienen producto en producción y toman decisiones semanales. Si necesitas atribución publicitaria multicanal o modelos propios sobre datos en crudo, hay herramientas mejores y te lo decimos en la primera llamada.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Encaje', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Llevábamos año y medio pagando una herramienta que sólo sabía usar una persona. Con Cauce los informes los hace el equipo de soporte.', 'Nerea Olmo · Jefa de producto en Tarima', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: '#e8eefa', padY: '2xl' } }),
        ],
      },
      {
        key: 'producto',
        title: 'Producto',
        slug: '/producto',
        purpose: 'Las funciones, agrupadas por trabajo.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO BLOQUES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Lo que puedes hacer', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Agrupado por la pregunta que responde, no por el nombre interno de la función.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de producto', style: { padY: '2xl' } }),

          section('features', [
            container([
              tabs([
                tab('Embudos', [
                  card([
                    badge('SIN DEFINIR EVENTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Recorridos de conversión', { role: 'title' }),
                    p('Cauce registra todo desde el principio, así que puedes preguntar por un embudo del mes pasado aunque no lo hubieras planificado. Es la diferencia entre investigar y adivinar.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                ]),
                tab('Retención', [
                  card([
                    badge('COHORTES AUTOMÁTICAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Quién vuelve y cuándo deja de volver', { role: 'title' }),
                    p('Curvas de retención por semana de alta, plan y plataforma. Con alertas cuando una cohorte cae más de lo normal.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                ]),
                tab('Sesiones', [
                  card([
                    badge('CON CONSENTIMIENTO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Ver una sesión concreta', { role: 'title' }),
                    p('Cuando un número no explica nada, se mira la sesión. Los campos de formulario se ocultan siempre y el usuario puede negarse.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                ]),
                tab('Informes', [
                  card([
                    badge('NOVEDAD', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Compartir sin dar acceso', { role: 'title' }),
                    p('Un enlace que enseña el informe sin necesidad de cuenta. Caduca cuando tú digas y se puede revocar.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Funciones', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'integraciones',
        title: 'Integraciones',
        slug: '/integraciones',
        purpose: 'Con qué se conecta y cómo.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('TREINTA Y DOS CONECTORES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, '¿Se lleva bien con lo que ya usas?', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Los conectores oficiales se instalan desde el panel y no necesitan escribir código.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de integraciones', style: { padY: '2xl' } }),

          section('catalog', [
            container([
              collection('grid', [
                card([
                  badge('SDK · OFICIAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'JavaScript y TypeScript', { role: 'title' }),
                  p('Una línea en el HTML o un paquete de npm. Detecta rutas solo.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['sdk'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('SDK · OFICIAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'iOS y Android', { role: 'title' }),
                  p('Nativo y también para React Native y Flutter.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['sdk'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('DATOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'PostgreSQL y BigQuery', { role: 'title' }),
                  p('Exportación diaria de datos en crudo a tu propio almacén.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['datos'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('DATOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Webhooks y API REST', { role: 'title' }),
                  p('Para llevar eventos a donde quieras, con reintentos y firma.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['datos'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('AVISOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Slack y Teams', { role: 'title' }),
                  p('Alertas de caída de métrica en el canal del equipo.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['avisos'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('AVISOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Correo y PagerDuty', { role: 'title' }),
                  p('Para las métricas que no pueden esperar a mañana.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['avisos'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'sdk', label: 'SDK' },
                    { id: 'datos', label: 'Datos' },
                    { id: 'avisos', label: 'Avisos' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Conectores', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'precios',
        title: 'Precios',
        slug: '/precios',
        purpose: 'Planes, límites y prueba.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem, form, button, actions, to }) => [
          section('hero', [
            container([
              stack([
                badge('CATORCE DÍAS SIN TARJETA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Precios por eventos, no por asiento', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('Cobrar por usuario hace que los equipos compartan contraseñas y que los datos acaben en manos de una sola persona.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precios', style: { padY: '2xl' } }),

          section('plans', [
            container([
              grid([
                card([
                  badge('0 €', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Gratis', { role: 'title' }),
                  p('Hasta 20.000 eventos al mes y tres meses de histórico. Usuarios ilimitados.', { role: 'body', style: { leading: 160 } }),
                  button('Empezar', to('precios'), 'secondary'),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('89 €/MES', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Equipo', { role: 'title' }),
                  p('Un millón de eventos, histórico completo, sesiones e informes compartidos.', { role: 'body', style: { leading: 160 } }),
                  button('Probar catorce días', to('precios'), 'primary'),
                ], { style: { bg: 'primary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'strong' } }),
                card([
                  badge('A MEDIDA', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Empresa', { role: 'title' }),
                  p('Volumen alto, alojamiento dedicado en la UE, SSO y acuerdo de nivel de servicio.', { role: 'body', style: { leading: 160 } }),
                  button('Hablar con ventas', to('precios'), 'secondary'),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Planes', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Lo que suelen preguntar', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Qué cuenta como evento?', [p('Cada acción registrada: una vista de pantalla, un clic marcado o una llamada de la API. Las sesiones no cuentan aparte.', { style: { leading: 165 } })]),
                accordionItem('¿Qué pasa si me paso del límite?', [p('No se corta nada. Se avisa y el mes siguiente se ajusta el plan. Nunca se factura un exceso sin avisar antes.', { style: { leading: 165 } })]),
                accordionItem('¿Dónde están los datos?', [p('En Fráncfort, en infraestructura europea. No salen de la UE ni se comparten con terceros.', { style: { leading: 165 } })]),
                accordionItem('¿Se puede exportar todo si me voy?', [p('Sí, en cualquier momento y en formato abierto. Es tu información.', { style: { leading: 165 } })]),
              ], { multiple: true, firstOpen: true, icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas', style: { padY: 'xl' } }),

          section('sales', [
            container([
              stack([
                h(2, 'Hablar con ventas', { style: { size: '2xl', weight: 'bold' } }),
                p('Para volúmenes altos o si necesitas revisión de seguridad antes de firmar.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo de trabajo', kind: 'email', required: true },
                  { name: 'volumen', label: 'Volumen mensual aproximado y qué necesitas', kind: 'textarea', required: true },
                ], 'Contactar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Ventas', style: { bg: '#e8eefa', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'producto-digital',
    industry: ['software', 'saas', 'analítica', 'producto'],
    styleTags: ['geometrico', 'luminoso', 'minimal'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Producto de analítica con funciones agrupadas por pregunta, catálogo de integraciones filtrable y precios por consumo. Para software que necesita demostrar encaje antes que características.',
    shortDescription: 'SaaS de analítica con precios por consumo.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    featured: true,
    themePresetId: 'bento',
  },
);

// ── 2. Muelle ───────────────────────────────────────────────────────────────
//
// App móvil de gestión para autónomos. Hero a dos columnas con la pantalla del
// móvil como argumento, funciones en lista larga y descarga.

const muelle = defineTemplate(
  {
    id: 'muelle-app',
    name: 'Muelle',
    templateId: 'liquid',
    theme: {
      primary: '#0f766e', secondary: '#f59e0b', background: '#f0fdfa', text: '#0f2e2b',
      font: 'Manrope', headingFont: 'Manrope', bodyFont: 'Inter',
      scale: 1.02, radius: 24, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Muelle · Facturas y gastos para autónomos', description: 'La app para llevar facturas, gastos y trimestres desde el móvil.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            row([
              h(2, 'Muelle', { style: { size: 'xl', weight: 'bold' } }),
              badge('PARA AUTÓNOMOS', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
            ], { gap: 'sm', align: 'center', name: 'Marca' }),
            row([
              link('Funciones', to('funciones')),
              link('Precio', to('precio')),
              link('Ayuda', to('ayuda')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Descargar', to('precio'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md' } }),

      // Pie con la descarga repetida: en una app, el pie es la segunda
      // oportunidad de conversión y no un mapa del sitio.
      footer: section('footer', [
        container([
          stack([
            h(3, 'Tu gestoría te lo va a agradecer', { style: { size: '2xl', weight: 'bold', align: 'center' } }),
            row([
              button('Descargar para iPhone', to('precio'), 'primary'),
              button('Descargar para Android', to('precio'), 'secondary'),
            ], { gap: 'sm', justify: 'center', wrap: true, name: 'Descargas' }),
            row([
              link('Funciones', to('funciones')),
              link('Precio', to('precio')),
              link('Centro de ayuda', to('ayuda')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('© 2026 Muelle · Hecho en Gijón · hola@muelle.app', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#d9f2ee', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La promesa y la descarga.',
        home: true,
        sections: ({ section, container, columns, column, stack, row, grid, card, h, p, badge, button, actions, list, stat, quote, to }) => [
          // Hero a dos columnas: el argumento y la lista de lo que quita de encima.
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('FACTURAS · GASTOS · TRIMESTRES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'El papeleo, hecho desde la furgoneta', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Muelle es una app para autónomos que hacen facturas entre trabajo y trabajo. Foto del ticket, factura en treinta segundos y el trimestre listo sin abrir el ordenador.', { style: { size: 'lg', leading: 165 } }),
                  actions([
                    button('Descargar gratis', to('precio'), 'primary'),
                    button('Ver funciones', to('funciones'), 'ghost'),
                  ]),
                ], { gap: 'md' }),
                column([
                  list([
                    'Sin hojas de cálculo',
                    'Sin carpeta de tickets',
                    'Sin llamar a la gestoría',
                    'Sin ordenador',
                  ], { style: { leading: 200, size: 'lg' } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('30 s', 'por factura'),
                stat('34.000', 'autónomos'),
                stat('4,8', 'en la App Store'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('moments', [
            container([
              h(2, 'Tres momentos del mes', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('EL DÍA A DÍA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Foto y listo', { role: 'title' }),
                  p('Fotografías el ticket y Muelle lee el importe, el IVA y el proveedor. Si se equivoca, lo corriges tocando encima.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('AL COBRAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Factura y aviso', { role: 'title' }),
                  p('Se emite desde una plantilla y avisa sola cuando alguien lleva quince días sin pagar.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('CADA TRIMESTRE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Resumen para la gestoría', { role: 'title' }),
                  p('Un único archivo con todo cuadrado. Se envía por correo desde la propia app.', { role: 'body', style: { leading: 160 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Momentos', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Antes dedicaba un sábado entero a cada trimestre. Ahora le doy a un botón el día 1 y se acabó.', 'Sergio Lastra · electricista', { style: { size: 'xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'narrow' }),
          ], { name: 'Testimonio', style: { bg: '#d9f2ee', padY: '2xl' } }),
        ],
      },
      {
        key: 'funciones',
        title: 'Funciones',
        slug: '/funciones',
        purpose: 'Todo lo que hace la app.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('TODO LO QUE HACE', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Funciones', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Ordenadas por lo que estás intentando hacer, no por menús de la app.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de funciones', style: { padY: '2xl' } }),

          section('features', [
            container([
              collection('list', [
                card([
                  badge('FACTURAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Facturas en treinta segundos', { role: 'title' }),
                  p('Plantillas con tus datos, numeración automática y envío por correo o por WhatsApp desde la propia app.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['facturar'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('FACTURAR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Presupuestos que se convierten', { role: 'title' }),
                  p('Cuando el cliente acepta, el presupuesto pasa a factura sin volver a escribir nada.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['facturar'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('GASTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Lectura de tickets', { role: 'title' }),
                  p('Foto y listo. Reconoce importe, IVA, fecha y proveedor, y aprende de tus correcciones.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['gastos'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('GASTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Kilometraje', { role: 'title' }),
                  p('Registra los desplazamientos por trabajo y calcula el gasto deducible.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['gastos'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('IMPUESTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Resumen trimestral', { role: 'title' }),
                  p('IVA repercutido y soportado cuadrados, con el desglose que pide la gestoría.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['impuestos'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('IMPUESTOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Aviso de plazos', { role: 'title' }),
                  p('Te avisa una semana antes de cada presentación. Sin ser pesado.', { role: 'body', style: { leading: 160 } }),
                ], { categories: ['impuestos'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
              ], {
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todo',
                  categories: [
                    { id: 'facturar', label: 'Facturar' },
                    { id: 'gastos', label: 'Gastos' },
                    { id: 'impuestos', label: 'Impuestos' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Lista de funciones', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'precio',
        title: 'Precio',
        slug: '/precio',
        purpose: 'Cuánto cuesta y qué incluye.',
        sections: ({ section, container, stack, columns, column, h, p, badge, list, actions, button, to }) => [
          section('hero', [
            container([
              stack([
                badge('UN SOLO PRECIO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, '7,90 € al mes', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Sin plan gratuito con trampas ni funciones bloqueadas. Un mes de prueba y ya decides.', { style: { align: 'center', size: 'lg', leading: 165 } }),
                actions([button('Empezar el mes de prueba', to('precio'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precio', style: { padY: '2xl' } }),

          section('included', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Incluido siempre', { style: { size: '2xl', weight: 'bold' } }),
                  list([
                    'Facturas y presupuestos ilimitados',
                    'Lectura de tickets sin límite',
                    'Resumen trimestral y anual',
                    'Copia de seguridad en la nube',
                    'Soporte por correo en menos de un día',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Lo que no cobramos', { style: { size: '2xl', weight: 'bold' } }),
                  list([
                    'Por número de facturas',
                    'Por cliente añadido',
                    'Por exportar tus datos',
                    'Por darte de baja',
                  ], { style: { leading: 195 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Qué incluye', style: { bg: '#d9f2ee', padY: '2xl' } }),
        ],
      },
      {
        key: 'ayuda',
        title: 'Ayuda',
        slug: '/ayuda',
        purpose: 'Dudas frecuentes y contacto.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('RESPONDEMOS EN MENOS DE UN DÍA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Ayuda', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Escribe una persona, no un robot. Y si hay que llamarte, se llama.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de ayuda', style: { padY: '2xl' } }),

          section('faq', [
            container([
              accordion([
                accordionItem('¿Sirve si ya llevo años facturando?', [p('Sí. Puedes importar tus facturas anteriores en un archivo y la numeración continúa donde la dejaste.', { style: { leading: 165 } })]),
                accordionItem('¿Vale para sociedades?', [p('Está pensado para autónomos. Una sociedad pequeña puede usarlo, pero no llevamos contabilidad de partida doble.', { style: { leading: 165 } })]),
                accordionItem('¿Mi gestoría puede entrar?', [p('Sí, con un acceso de sólo lectura que no cuesta nada aparte.', { style: { leading: 165 } })]),
                accordionItem('¿Cumple con la ley antifraude?', [p('Sí. Las facturas se firman y se encadenan, y el registro de eventos es inalterable.', { style: { leading: 165 } })]),
                accordionItem('¿Y si me doy de baja?', [p('Te llevas todas tus facturas y gastos en un archivo estándar. No se borra nada durante seis meses.', { style: { leading: 165 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Preguntas', style: { padY: 'xl' } }),

          section('contact', [
            container([
              stack([
                h(2, 'Escribirnos', { style: { size: '2xl', weight: 'bold' } }),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'consulta', label: 'En qué podemos ayudarte', kind: 'textarea', required: true },
                ], 'Enviar consulta'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Contacto', style: { bg: '#d9f2ee', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'producto-digital',
    industry: ['app móvil', 'autónomos', 'facturación', 'fintech'],
    styleTags: ['luminoso', 'organico', 'minimal'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'App de facturación para autónomos con funciones ordenadas por tarea, precio único y centro de ayuda. Para productos de consumo donde la descarga es la única conversión que importa.',
    shortDescription: 'App de facturación con precio único.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    isNew: true,
    themePresetId: 'glass',
  },
);

// ── 3. Reja ─────────────────────────────────────────────────────────────────
//
// Infraestructura para desarrolladores. Hero sin envoltorio con la promesa
// técnica en crudo, documentación por lenguaje en pestañas y precios por uso.

const reja = defineTemplate(
  {
    id: 'reja-api',
    name: 'Reja',
    templateId: 'brutal',
    theme: {
      primary: '#22c55e', secondary: '#a3e635', background: '#0a0f0d', text: '#d9f2e4',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1, radius: 6, buttonStyle: 'square', shadow: 'none',
      spacing: 'compact', containerWidth: 'wide', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Reja · Colas y trabajos en segundo plano', description: 'Infraestructura de colas para equipos que no quieren mantener Redis.' },
    shell: ({ section, container, row, stack, h, p, link, button, actions, to }) => ({
      // Cabecera de una sola fila con todo dentro, incluida la acción: en una
      // herramienta técnica la barra se mira poco y conviene que ocupe poco.
      header: section('header', [
        container([
          row([
            h(2, 'reja', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
            row([
              link('Documentación', to('documentacion')),
              link('Precios', to('precios')),
              link('Estado', to('estado')),
              button('Crear cuenta', to('precios'), 'primary'),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'sm', border: 'hairline' } }),

      // Pie técnico: enlaces de servicio y estado, sin marketing.
      footer: section('footer', [
        container([
          row([
            stack([
              p('reja', { style: { size: 'lg', weight: 'bold' } }),
              p('Colas gestionadas · Madrid, ES', { style: { size: 'xs' } }),
            ], { gap: 'none' }),
            row([
              link('Docs', to('documentacion')),
              link('Precios', to('precios')),
              link('Estado del servicio', to('estado')),
              link('Cambios', to('estado')),
            ], { gap: 'lg', wrap: true }),
          ], { justify: 'between', align: 'center', wrap: true }),
          p('© 2026 Reja · SLA 99,95 % · soporte@reja.dev', { style: { size: 'xs', marginY: 'md' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#060a08', padY: 'xl', border: 'hairline' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué problema técnico resuelve.',
        home: true,
        sections: ({ section, container, h, p, badge, list, actions, button, grid, card, row, stat, stack, to }) => [
          // Hero en crudo: sin pila envolvente y con la lista técnica al lado del
          // titular. El comprador es quien va a integrarlo, no quien lo firma.
          section('hero', [
            container([
              badge('COLAS Y TRABAJOS EN SEGUNDO PLANO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
              h(1, 'Deja de mantener Redis para ejecutar cuatro trabajos', { style: { size: '4xl', weight: 'bold', leading: 95, tracking: -3 } }),
              p('Una API de colas con reintentos, prioridades y trabajos programados. Sin servidores, sin operaciones y con entrega garantizada al menos una vez.', { style: { size: 'lg', leading: 160, width: 'content' } }),
              list([
                'Latencia de encolado por debajo de 15 ms',
                'Reintentos con retroceso exponencial configurable',
                'Cola de mensajes fallidos incluida',
                'SDK oficial para seis lenguajes',
              ], { style: { leading: 185 } }),
              actions([
                button('Leer la documentación', to('documentacion'), 'primary'),
                button('Ver precios', to('precios'), 'secondary'),
              ]),
            ], { width: 'wide', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('15 ms', 'latencia de encolado'),
                stat('99,95 %', 'disponibilidad'),
                stat('6', 'SDK oficiales'),
                stat('0', 'servidores que mantener'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: '#0a0f0d', padY: 'xl' } }),

          section('problems', [
            container([
              h(2, 'Tres cosas que dejan de ser tu problema', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  h(3, 'La cola se llenó', { role: 'title' }),
                  p('Escala sola. No hay que dimensionar nada ni despertarse a las tres de la mañana.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  h(3, 'El trabajo falló y se perdió', { role: 'title' }),
                  p('Reintentos configurables y cola de fallidos donde queda todo lo que no salió.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  h(3, 'Nadie sabe qué está corriendo', { role: 'title' }),
                  p('Panel con cada trabajo, su estado, sus intentos y su traza de error.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Problemas', style: { padY: '2xl' } }),

          section('philosophy', [
            container([
              stack([
                h(2, 'Una sola cosa, bien hecha', { style: { size: '2xl', weight: 'bold' } }),
                p('Reja no es una plataforma. No hay base de datos, ni almacenamiento de archivos, ni funciones. Son colas, y la intención es que sigan siendo sólo colas dentro de cinco años. Si necesitas un proveedor que te lo dé todo, no somos nosotros y está bien.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Filosofía', style: { bg: '#111a15', padY: '2xl' } }),
        ],
      },
      {
        key: 'documentacion',
        title: 'Documentación',
        slug: '/documentacion',
        purpose: 'Cómo se integra, por lenguaje.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('EMPEZAR EN CINCO MINUTOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Documentación', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('Instalar, encolar el primer trabajo y consumirlo. En ese orden.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de docs', style: { padY: '2xl' } }),

          section('sdks', [
            container([
              tabs([
                tab('Node', [
                  card([
                    badge('npm i @reja/client', { role: 'eyebrow', style: { size: 'sm', weight: 'bold', color: 'primary' } }),
                    h(3, 'Encolar y consumir', { role: 'title' }),
                    p('Cliente con tipos incluidos. El consumidor se registra como una función y Reja se encarga de llamarla con reintentos.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                  card([
                    badge('COMPATIBILIDAD', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Node 20 en adelante', { role: 'title' }),
                    p('Funciona en servidores tradicionales, contenedores y funciones sin servidor.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
                tab('Python', [
                  card([
                    badge('pip install reja', { role: 'eyebrow', style: { size: 'sm', weight: 'bold', color: 'primary' } }),
                    h(3, 'Decoradores', { role: 'title' }),
                    p('Un decorador marca la función como consumidor. Compatible con asyncio y con código síncrono.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
                tab('Go', [
                  card([
                    badge('go get reja.dev/client', { role: 'eyebrow', style: { size: 'sm', weight: 'bold', color: 'primary' } }),
                    h(3, 'Sin dependencias', { role: 'title' }),
                    p('El cliente de Go no arrastra ninguna dependencia externa, a propósito.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
                tab('HTTP', [
                  card([
                    badge('API REST', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Sin SDK', { role: 'title' }),
                    p('Todo lo que hacen los SDK se puede hacer con peticiones HTTP firmadas. La documentación tiene ejemplos con curl.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: '#111a15', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'SDK por lenguaje', style: { padY: 'xl' } }),

          section('guarantees', [
            container([
              stack([
                h(2, 'Garantías de entrega', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Entrega al menos una vez: tu consumidor debe ser idempotente.',
                  'Orden garantizado dentro de una misma clave de partición.',
                  'Trabajos programados con precisión de un segundo.',
                  'Retención de siete días en la cola de fallidos.',
                ], { style: { leading: 190 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Garantías', style: { bg: '#111a15', padY: '2xl' } }),
        ],
      },
      {
        key: 'precios',
        title: 'Precios',
        slug: '/precios',
        purpose: 'Precio por trabajo ejecutado.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('POR TRABAJO EJECUTADO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Pagas lo que ejecutas', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -3 } }),
                p('Sin mínimos ni cuota fija. Si un mes no ejecutas nada, no pagas nada.', { style: { align: 'center', size: 'lg', leading: 160 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precios', style: { padY: '2xl' } }),

          section('tiers', [
            container([
              grid([
                card([
                  badge('GRATIS', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Primeros 100.000 al mes', { role: 'title' }),
                  p('Suficiente para desarrollo y para proyectos pequeños en producción.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#111a15', padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('0,40 €', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Por cada 100.000 trabajos', { role: 'title' }),
                  p('A partir del primer millón baja a 0,25 €. Se factura por consumo real.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'primary', color: '#0a0f0d', padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('EMPRESA', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Compromiso anual', { role: 'title' }),
                  p('Precio cerrado, SLA firmado y soporte con tiempo de respuesta acordado.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: '#111a15', padY: 'xl', padX: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Tramos', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Preguntas técnicas', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Un reintento cuenta como trabajo?', [p('No. Se cobra el trabajo, no cada intento. Un trabajo que reintenta cinco veces cuenta uno.', { style: { leading: 165 } })]),
                accordionItem('¿Dónde se ejecuta?', [p('Los datos y la ejecución están en la UE. Hay región en Fráncfort y en París.', { style: { leading: 165 } })]),
                accordionItem('¿Qué pasa si Reja se cae?', [p('El SDK reintenta y guarda en local hasta cinco minutos. Con caídas más largas, el encolado devuelve error y tú decides qué hacer.', { style: { leading: 165 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas técnicas', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'estado',
        title: 'Estado',
        slug: '/estado',
        purpose: 'Disponibilidad e incidencias.',
        sections: ({ section, container, stack, row, stat, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('TODOS LOS SISTEMAS OPERATIVOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Estado del servicio', { style: { size: '4xl', weight: 'bold', tracking: -3 } }),
                p('Publicamos las incidencias aunque no las note nadie. Es la única forma de que el dato signifique algo.', { style: { size: 'lg', leading: 160 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de estado', style: { padY: '2xl' } }),

          section('uptime', [
            container([
              row([
                stat('99,98 %', 'últimos 30 días'),
                stat('99,96 %', 'últimos 90 días'),
                stat('12 ms', 'latencia media'),
                stat('2', 'incidencias este año'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Disponibilidad', style: { bg: 'primary', color: '#0a0f0d', padY: 'xl' } }),

          section('incidents', [
            container([
              collection('list', [
                card([
                  badge('14 JUN · RESUELTA EN 42 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Latencia alta en la región de París', { role: 'title' }),
                  p('Un despliegue de red degradó el encolado durante cuarenta minutos. Ningún trabajo se perdió; se retrasaron unos 30.000.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('3 MAR · RESUELTA EN 18 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Panel inaccesible', { role: 'title' }),
                  p('El panel web dejó de cargar. La API y la ejecución de trabajos no se vieron afectadas en ningún momento.', { role: 'body', style: { leading: 160 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Incidencias', style: { padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'producto-digital',
    industry: ['infraestructura', 'api', 'desarrolladores', 'devtools'],
    styleTags: ['oscuro', 'brutalista', 'tipografico'],
    interactionTags: ['pestanas', 'acordeon', 'contadores'],
    description: 'Producto de infraestructura para desarrolladores con documentación por lenguaje en pestañas, precios por consumo y página de estado con incidencias publicadas. Para productos técnicos donde la confianza se gana con datos.',
    shortDescription: 'API de colas con documentación y estado.',
    colorMode: 'dark',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    themePresetId: 'brutalist',
  },
);

// ── 4. Tablón ───────────────────────────────────────────────────────────────
//
// Plataforma sin código para equipos internos. Hero con caso de uso en
// colección, plantillas por departamento y una página de adopción.

const tablon = defineTemplate(
  {
    id: 'tablon-nocode',
    name: 'Tablón',
    templateId: 'spatial',
    theme: {
      primary: '#7c3aed', secondary: '#ec4899', background: '#faf7ff', text: '#2b1a4a',
      font: 'Manrope', headingFont: 'Space Grotesk', bodyFont: 'Manrope',
      scale: 1.08, radius: 28, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'full', surface: 'soft', border: 'hairline',
    },
    seo: { title: 'Tablón · Herramientas internas sin código', description: 'Monta las herramientas internas de tu equipo sin esperar a desarrollo.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, social, to }) => ({
      // La marca lleva descriptor debajo porque el nombre solo no dice a qué se
      // dedica el producto, y en venta interna eso se pregunta en la primera
      // reunión.
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Tablón', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
              badge('HERRAMIENTAS INTERNAS', { style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
            ], { gap: 'none' }),
            row([
              link('Cómo funciona', to('como-funciona')),
              link('Plantillas', to('plantillas')),
              link('Adopción', to('adopcion')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([
              button('Ver una demo', to('adopcion'), 'ghost'),
              button('Empezar gratis', to('plantillas'), 'primary'),
            ]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'lg' } }),

      // Pie con boletín arriba y columnas debajo.
      footer: section('footer', [
        container([
          stack([
            h(3, 'Una idea de herramienta interna al mes', { style: { size: 'xl', weight: 'bold' } }),
            p('Casos reales de equipos que montaron algo útil en una tarde. Sin promociones.', { style: { size: 'sm' } }),
            row([
              link('Cómo funciona', to('como-funciona')),
              link('Plantillas', to('plantillas')),
              link('Guía de adopción', to('adopcion')),
            ], { gap: 'lg', wrap: true }),
            social([
              { network: 'linkedin', href: 'https://linkedin.com' },
              { network: 'youtube', href: 'https://youtube.com' },
            ]),
            p('© 2026 Tablón · Barcelona · hola@tablon.io', { style: { size: 'xs' } }),
          ], { gap: 'md' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#efe7fb', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El problema de la cola de desarrollo.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, button, actions, row, stat, quote, to }) => [
          // Hero con la colección de casos dentro: el argumento es «esto ya lo
          // hizo alguien como tú», y ponerlo debajo lo convertía en relleno.
          section('hero', [
            container([
              stack([
                badge('HERRAMIENTAS INTERNAS SIN CÓDIGO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Lo que desarrollo hará en el cuarto trimestre, hazlo el jueves', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Tablón conecta con tu base de datos y tus APIs y te deja montar paneles, formularios y flujos internos arrastrando. Sin pedir un hueco en el próximo sprint.', { style: { size: 'lg', leading: 170 } }),
                actions([
                  button('Empezar gratis', to('plantillas'), 'primary'),
                  button('Ver cómo funciona', to('como-funciona'), 'ghost'),
                ]),
              ], { gap: 'md' }),
              collection('horizontal', [
                card([
                  badge('SOPORTE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Panel de devoluciones', { role: 'title' }),
                  p('Montado en una tarde por el equipo de atención al cliente.', { role: 'body', style: { size: 'sm' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('OPERACIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Alta de proveedores', { role: 'title' }),
                  p('Sustituyó a un formulario en papel y tres correos.', { role: 'body', style: { size: 'sm' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('FINANZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Aprobación de gastos', { role: 'title' }),
                  p('Con reglas por importe y aviso al responsable.', { role: 'body', style: { size: 'sm' } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { style: { marginY: 'xl' } }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('1 tarde', 'para la primera herramienta'),
                stat('40+', 'conectores'),
                stat('2.100', 'equipos'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('honesty', [
            container([
              stack([
                h(2, 'Cuándo no usar Tablón', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
                p('Si la herramienta la van a usar tus clientes, no la montes aquí: Tablón está pensado para uso interno y no queremos que acabes con un producto público construido sobre una plataforma que no controlas. Para lo de dentro —paneles, formularios, aprobaciones, migraciones de datos— es exactamente lo que hay que usar.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Honestidad', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Teníamos una petición en la cola desde hacía ocho meses. La montó una persona de operaciones en dos días y desarrollo ni se enteró.', 'Pau Ferrer · Director de operaciones en Nordia', { style: { size: '2xl', italic: true, leading: 150, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { bg: '#efe7fb', padY: '2xl' } }),
        ],
      },
      {
        key: 'como-funciona',
        title: 'Cómo funciona',
        slug: '/como-funciona',
        purpose: 'De la conexión al panel publicado.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO PASOS', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Conectar, componer, publicar', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -3 } }),
                p('No hay que instalar nada en tu infraestructura ni copiar los datos a ninguna parte.', { style: { align: 'center', size: 'lg', leading: 170 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de funcionamiento', style: { padY: '2xl' } }),

          section('steps', [
            container([
              timeline([
                milestone('Conecta tu fuente', [p('PostgreSQL, MySQL, hojas de cálculo o cualquier API REST. La conexión es de sólo lectura hasta que tú digas lo contrario.', { style: { leading: 170 } })], { eyebrow: '01' }),
                milestone('Compón la pantalla', [p('Tablas, formularios, botones y gráficos arrastrando. Cada pieza se enlaza a una consulta.', { style: { leading: 170 } })], { eyebrow: '02' }),
                milestone('Define quién puede qué', [p('Permisos por equipo y por acción. Quien atiende llamadas ve, quien supervisa aprueba.', { style: { leading: 170 } })], { eyebrow: '03' }),
                milestone('Publica y observa', [p('Un enlace interno y un registro de quién hizo qué y cuándo, que es lo que pedirá auditoría.', { style: { leading: 170 } })], { eyebrow: '04' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Pasos', style: { padY: 'xl' } }),

          section('security', [
            container([
              stack([
                h(2, 'Lo que preguntará tu equipo de seguridad', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Los datos no se copian: se consultan en vivo contra tu fuente.',
                  'Conexión por túnel privado o lista de direcciones permitidas.',
                  'Registro inalterable de cada acción con usuario y marca de tiempo.',
                  'Inicio de sesión único con SAML y aprovisionamiento automático.',
                  'Alojamiento en la UE o instalación en tu propia infraestructura.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Seguridad', style: { bg: '#efe7fb', padY: '2xl' } }),
        ],
      },
      {
        key: 'plantillas',
        title: 'Plantillas',
        slug: '/plantillas',
        purpose: 'Puntos de partida por departamento.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('EMPEZAR POR ALGO HECHO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Plantillas por departamento', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Se abren, se conectan a tus datos y se cambian. Ninguna sirve tal cual, y esa es la idea.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de plantillas', style: { padY: '2xl' } }),

          section('gallery', [
            container([
              collection('grid', [
                card([
                  badge('SOPORTE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Panel de devoluciones', { role: 'title' }),
                  p('Buscar pedido, ver historial y emitir el reembolso con un motivo obligatorio.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['soporte'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('SOPORTE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Ficha de cliente unificada', { role: 'title' }),
                  p('Junta en una pantalla lo que hoy está en cuatro herramientas distintas.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['soporte'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('OPERACIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Alta de proveedores', { role: 'title' }),
                  p('Formulario con validación fiscal y aprobación en dos niveles.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['operaciones'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('OPERACIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Control de inventario', { role: 'title' }),
                  p('Ajustes de stock con motivo y registro de quién lo tocó.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['operaciones'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('FINANZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Aprobación de gastos', { role: 'title' }),
                  p('Reglas por importe, aviso al responsable y exportación a contabilidad.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['finanzas'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('FINANZAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Conciliación de cobros', { role: 'title' }),
                  p('Cruce de movimientos bancarios con facturas emitidas.', { role: 'body', style: { size: 'sm', leading: 160 } }),
                ], { categories: ['finanzas'], hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todas',
                  search: true,
                  categories: [
                    { id: 'soporte', label: 'Soporte' },
                    { id: 'operaciones', label: 'Operaciones' },
                    { id: 'finanzas', label: 'Finanzas' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Galería de plantillas', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'adopcion',
        title: 'Adopción',
        slug: '/adopcion',
        purpose: 'Cómo se implanta en una empresa.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('DE UNA PERSONA A TODA LA EMPRESA', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Empieza por una herramienta, no por un plan', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -3 } }),
                p('Las implantaciones que funcionan empiezan con alguien resolviendo su propio problema un jueves por la tarde. Las que fracasan empiezan con un comité.', { style: { size: 'lg', leading: 170 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de adopción', style: { padY: '2xl' } }),

          section('objections', [
            container([
              h(2, 'Las tres objeciones de siempre', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('«Esto va a crear herramientas sin control»', [p('Por eso hay registro de acciones, permisos por equipo y un panel donde el responsable de sistemas ve todo lo publicado. El descontrol es lo que ya tienes ahora en hojas de cálculo compartidas.', { style: { leading: 175 } })]),
                accordionItem('«Nadie va a saber mantenerlo»', [p('Las pantallas se editan igual que se crearon. No hay código que revisar ni dependencias que actualizar. Cuando alguien se va, otro abre la pantalla y sigue.', { style: { leading: 175 } })]),
                accordionItem('«Desarrollo lo va a rechazar»', [p('Suele pasar lo contrario: se les quitan de encima las peticiones internas que nunca eran prioritarias y pueden dedicarse al producto.', { style: { leading: 175 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Objeciones', style: { padY: 'xl' } }),

          section('demo', [
            container([
              stack([
                h(2, 'Pedir una demo', { style: { size: '2xl', weight: 'bold' } }),
                p('Cuarenta minutos con tu caso real, no con uno inventado. Trae un problema concreto.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y empresa', kind: 'text', required: true },
                  { name: 'email', label: 'Correo de trabajo', kind: 'email', required: true },
                  { name: 'caso', label: 'Qué herramienta interna te falta ahora mismo', kind: 'textarea', required: true },
                ], 'Pedir demo'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Demo', style: { bg: '#efe7fb', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'producto-digital',
    industry: ['no-code', 'herramientas internas', 'software empresarial', 'saas'],
    styleTags: ['luminoso', 'geometrico', 'organico'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Plataforma sin código con galería de plantillas por departamento, proceso de implantación y una sección que rebate las objeciones habituales. Para productos de venta interna que se aprueban en comité.',
    shortDescription: 'Plataforma sin código para equipos internos.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'immersive',
    isNew: true,
    themePresetId: 'spatial',
  },
);

export const PRODUCTO_DIGITAL_TEMPLATES: readonly TemplateManifest[] = [
  cauce, muelle, reja, tablon,
];
