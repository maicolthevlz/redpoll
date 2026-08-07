import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Publicaciones.
 *
 * Cuatro formas de publicar que se financian distinto —suscripción, venta de
 * ejemplares, correo gratuito y acceso abierto— y eso cambia todo: qué se pone
 * delante, dónde va la llamada a la acción y cuánto texto aguanta la portada.
 */

// ── 1. Marea ────────────────────────────────────────────────────────────────
//
// Revista independiente con suscripción. La portada es un sumario real, no un
// hero de marketing, y la suscripción aparece por convicción, no por bloqueo.

const marea = defineTemplate(
  {
    id: 'marea-revista',
    name: 'Marea',
    templateId: 'maximal',
    theme: {
      primary: '#0c4a6e', secondary: '#e11d48', background: '#fffefb', text: '#171412',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Georgia',
      scale: 1.14, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'comfortable', containerWidth: 'wide', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Marea · Revista de periodismo largo', description: 'Revista trimestral de reportaje y crónica, sostenida por sus lectores.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      banner: section('banner', [
        container([
          row([
            p('Número 34 ya en la calle · Especial territorio', { style: { size: 'sm' } }),
            link('Suscribirse desde 48 € al año', to('suscribirse'), { style: { size: 'sm', weight: 'semibold' } }),
          ], { justify: 'center', align: 'center', gap: 'sm', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Aviso', style: { bg: 'secondary', color: 'on-primary', padY: 'xs' } }),

      // Mancheta con filete: nombre a la izquierda, número y fecha a la derecha.
      header: section('header', [
        container([
          row([
            h(2, 'MAREA', { style: { size: '3xl', weight: 'bold', tracking: 4 } }),
            stack([
              p('Número 34 · Invierno de 2026', { style: { size: 'xs', upper: true, tracking: 4 } }),
              row([
                link('Sumario', to('sumario')),
                link('Quiénes somos', to('quienes-somos')),
                link('Suscribirse', to('suscribirse')),
              ], { gap: 'md', name: 'Navegación' }),
            ], { gap: 'xs', align: 'end' }),
          ], { justify: 'between', align: 'end', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'MAREA', { style: { tracking: 4 } }),
              p('Revista trimestral de periodismo largo.\nSostenida por 4.100 suscriptores y sin publicidad.', { style: { size: 'sm', leading: 175 } }),
            ], { gap: 'sm' }),
            stack([
              badge('LA REVISTA', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Sumario del número', to('sumario')),
              link('Números anteriores', to('sumario')),
              link('Quiénes la hacemos', to('quienes-somos')),
            ], { gap: 'xs' }),
            stack([
              badge('APOYAR', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Suscribirse', to('suscribirse')),
              link('Regalar una suscripción', to('suscribirse')),
              p('redaccion@marea.press', { style: { size: 'sm' } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Marea · Los textos son de sus autoras · Depósito legal M-1234-2019', { style: { size: 'xs', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#f2efe8', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El sumario del número en curso.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, columns, column, quote, actions, button, to }) => [
          // La portada es un sumario: pieza principal grande y el resto debajo.
          // Una revista que abre con un eslogan en vez de con su contenido no
          // convence a nadie que ya lee revistas.
          section('hero', [
            container([
              badge('EN PORTADA · NÚMERO 34', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              h(1, 'El pueblo que compró su propio río', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
              p('Ciento cuarenta vecinos de un valle leonés reunieron 380.000 euros para comprar los derechos de agua de su río antes de que lo hiciera una hidroeléctrica. Tardaron once años y una sentencia. Crónica de una compra imposible.', { style: { size: 'lg', leading: 185, width: 'content' } }),
              p('Por Irene Salgado · Fotografía de Marc Buil · 14.000 palabras', { style: { size: 'sm', upper: true, tracking: 3 } }),
            ], { width: 'contained', gap: 'md' }),
          ], { style: { padY: '2xl' } }),

          section('summary', [
            container([
              h(2, 'También en este número', { style: { size: '2xl', weight: 'bold', marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('CRÓNICA · 9.200 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Los últimos que apagan la luz', { role: 'title', style: { size: 'xl' } }),
                  p('Un año en la última fábrica de bombillas de filamento de Europa, contada por sus 34 trabajadores.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('REPORTAJE · 11.400 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Quién decide dónde va el tren', { role: 'title', style: { size: 'xl' } }),
                  p('Los informes de viabilidad de doce líneas ferroviarias, leídos de principio a fin por primera vez.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('ENSAYO · 6.800 PALABRAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Contra la palabra resiliencia', { role: 'title', style: { size: 'xl' } }),
                  p('Cómo un término de la ingeniería de materiales acabó justificando que nadie arregle nada.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('FOTOGRAFÍA · 24 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Invierno en la raya', { role: 'title', style: { size: 'xl' } }),
                  p('Tres inviernos siguiendo la frontera entre Extremadura y el Alentejo.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'lg', border: 'hairline' } }),
              ]),
            ], { width: 'contained' }),
          ], { name: 'Sumario', style: { padY: '2xl' } }),

          section('support', [
            container([
              columns('60-40', [
                column([
                  h(2, 'Sin publicidad y sin muro de pago', { style: { size: '2xl', weight: 'bold' } }),
                  p('Marea se paga con suscripciones y sólo con suscripciones. No hay banners, ni contenido patrocinado, ni acuerdos con instituciones. Cuatro mil cien personas pagan 48 euros al año para que catorce mil palabras sobre un río leonés puedan existir.', { style: { size: 'lg', leading: 185 } }),
                ], { gap: 'md' }),
                column([
                  actions([button('Suscribirse', to('suscribirse'), 'primary')]),
                  p('Cuatro números al año en papel y acceso completo al archivo digital.', { style: { size: 'sm', leading: 170 } }),
                ], { gap: 'sm' }),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Sostenimiento', style: { bg: '#f2efe8', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Es la única revista que compro en papel. Tarda tres meses en llegar y la leo en dos días.', 'Suscriptora desde el número 3', { style: { size: 'xl', italic: true, leading: 165 } }),
            ], { width: 'contained' }),
          ], { name: 'Voz de lectora', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'sumario',
        title: 'Sumario',
        slug: '/sumario',
        purpose: 'El archivo de números publicados.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('TREINTA Y CUATRO NÚMEROS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Archivo', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Los números agotados se pueden leer completos en el archivo digital.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del archivo', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('grid', [
                card([
                  badge('Nº 34 · INVIERNO 2026 · DISPONIBLE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Territorio', { role: 'title', style: { size: 'xl' } }),
                  p('El río comprado por un pueblo, la última fábrica de bombillas y la raya extremeña.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['disponible'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('Nº 33 · OTOÑO 2025 · DISPONIBLE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Trabajo', { role: 'title', style: { size: 'xl' } }),
                  p('Seis meses en un almacén de reparto y la historia de un convenio que nadie firma.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['disponible'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('Nº 32 · VERANO 2025 · AGOTADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Agua', { role: 'title', style: { size: 'xl' } }),
                  p('El número que más se vendió. Sobre sequía, regadío y quién tiene derecho a qué.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['agotado'], style: { padY: 'lg', border: 'hairline' } }),
                card([
                  badge('Nº 31 · PRIMAVERA 2025 · AGOTADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
                  h(3, 'Vivienda', { role: 'title', style: { size: 'xl' } }),
                  p('Cómo se construyó y se vendió un barrio entero de Madrid en cuatro años.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['agotado'], style: { padY: 'lg', border: 'hairline' } }),
              ], {
                columns: 2,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos los números',
                  categories: [
                    { id: 'disponible', label: 'Disponibles' },
                    { id: 'agotado', label: 'Agotados' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Números publicados', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'quienes-somos',
        title: 'Quiénes somos',
        slug: '/quienes-somos',
        purpose: 'Redacción, cuentas y principios.',
        sections: ({ section, container, stack, row, stat, h, p, badge, list, quote }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 2019', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Nueve personas y ninguna prisa', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Publicamos cuatro veces al año porque un reportaje de catorce mil palabras necesita seis meses de trabajo y no se puede acelerar sin que se note.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de la redacción', style: { padY: '2xl' } }),

          section('accounts', [
            container([
              row([
                stat('4.100', 'suscriptores'),
                stat('196.800 €', 'ingresos en 2025'),
                stat('0 €', 'de publicidad'),
                stat('62 %', 'del gasto va a autoras'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cuentas', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('principles', [
            container([
              stack([
                h(2, 'Cómo nos financiamos', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Publicamos las cuentas completas cada año en el número de invierno.',
                  'No aceptamos publicidad, patrocinio ni subvención finalista.',
                  'Pagamos 0,35 € por palabra publicada, por encima del mercado.',
                  'Ninguna suscripción individual supera el 0,1 % de los ingresos.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Principios', style: { padY: '2xl' } }),

          section('quote', [
            container([
              quote('Nos preguntan mucho por qué no hacemos web diaria. Porque no sabríamos hacerla bien y porque no es lo que nos pidieron los lectores cuando pusieron el dinero.', 'Nota de la dirección, número 30', { style: { size: 'xl', italic: true, leading: 175 } }),
            ], { width: 'contained' }),
          ], { name: 'Nota de la dirección', style: { bg: '#f2efe8', padY: '2xl' } }),
        ],
      },
      {
        key: 'suscribirse',
        title: 'Suscribirse',
        slug: '/suscribirse',
        purpose: 'Modalidades y alta.',
        sections: ({ section, container, stack, grid, card, h, p, badge, form, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 48 € AL AÑO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Suscribirse', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Cuatro números al año en papel, acceso al archivo completo y ninguna publicidad, nunca.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de suscripción', style: { padY: '2xl' } }),

          section('plans', [
            container([
              grid([
                card([
                  badge('48 €/AÑO', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Papel', { role: 'title' }),
                  p('Los cuatro números del año en casa, más el archivo digital completo.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('30 €/AÑO', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Sólo digital', { role: 'title' }),
                  p('Archivo completo y cada número el día que sale de imprenta.', { role: 'body', style: { leading: 175 } }),
                ], { style: { padY: 'xl', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('120 €/AÑO', { role: 'eyebrow', style: { size: '2xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'De apoyo', { role: 'title' }),
                  p('Lo mismo que la de papel. La diferencia paga una suscripción a una biblioteca pública.', { role: 'body', style: { leading: 175 } }),
                ], { style: { bg: 'secondary', color: 'on-primary', padY: 'xl', padX: 'lg' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Modalidades', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Dudas de suscripción', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Puedo cancelar cuando quiera?', [p('Sí, y devolvemos la parte de los números que no hayas recibido. Sin llamadas de retención.', { style: { leading: 175 } })]),
                accordionItem('¿Enviáis fuera de España?', [p('A toda la Unión Europea por 12 € más al año. Fuera, sólo digital.', { style: { leading: 175 } })]),
                accordionItem('¿Hay descuento para estudiantes?', [p('Sí, 24 € al año con cualquier justificante. No comprobamos si sigue vigente.', { style: { leading: 175 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas', style: { padY: 'xl' } }),

          section('signup', [
            container([
              stack([
                h(2, 'Darse de alta', { style: { size: '2xl', weight: 'bold' } }),
                form([
                  { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'direccion', label: 'Dirección postal, si eliges papel', kind: 'textarea' },
                ], 'Suscribirme'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Alta', style: { bg: '#f2efe8', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'editorial',
    industry: ['revista', 'periodismo', 'suscripción', 'publicación'],
    styleTags: ['editorial', 'tipografico', 'minimal'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Revista de suscripción cuya portada es un sumario real, con archivo de números, cuentas publicadas y alta de suscriptor. Para publicaciones que se financian con sus lectores y no con publicidad.',
    shortDescription: 'Revista de suscripción con sumario y archivo.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    featured: true,
    themePresetId: 'editorial',
  },
);

// ── 2. Fondo ────────────────────────────────────────────────────────────────
//
// Editorial de libros. El catálogo manda y se navega por colección. Hero con
// la novedad y una página para autores que quieren enviar manuscrito.

const fondo = defineTemplate(
  {
    id: 'fondo-editorial',
    name: 'Fondo',
    templateId: 'clay',
    theme: {
      primary: '#166534', secondary: '#ca8a04', background: '#fbfaf6', text: '#1a2417',
      font: 'Georgia', headingFont: 'Space Grotesk', bodyFont: 'Georgia',
      scale: 1.06, radius: 6, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'soft', border: 'hairline',
    },
    seo: { title: 'Fondo · Editorial independiente', description: 'Editorial de ensayo y narrativa. Catálogo corto y cuidado.' },
    shell: ({ section, container, row, stack, h, p, badge, link, to }) => ({
      // Cabecera en dos filas: marca y descriptor arriba, colecciones abajo. Una
      // editorial se navega por colección, no por página.
      header: section('header', [
        container([
          stack([
            row([
              h(2, 'FONDO', { style: { size: '2xl', weight: 'bold', tracking: 2 } }),
              badge('EDITORIAL INDEPENDIENTE · DESDE 2014', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { justify: 'between', align: 'center', wrap: true }),
            row([
              link('Catálogo', to('catalogo')),
              link('Colecciones', to('catalogo')),
              link('Publicar con nosotros', to('publicar')),
              link('La editorial', to('editorial')),
            ], { gap: 'md', wrap: true, name: 'Navegación' }),
          ], { gap: 'sm' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'md', border: 'hairline' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Fondo'),
              p('Editorial independiente\nCalle Argumosa 12, Madrid', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
            stack([
              badge('CATÁLOGO', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Todos los títulos', to('catalogo')),
              link('Novedades', to('catalogo')),
            ], { gap: 'xs' }),
            stack([
              badge('AUTORES', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Enviar manuscrito', to('publicar')),
              link('Cómo trabajamos', to('editorial')),
            ], { gap: 'xs' }),
            stack([
              badge('LIBRERÍAS', { style: { size: 'xs', upper: true, tracking: 5 } }),
              p('Distribuye UDL\npedidos@fondo.press', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Fondo Editorial · Todos los libros en papel de origen certificado', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#eef0e8', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La novedad y las colecciones.',
        home: true,
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, actions, button, quote, to }) => [
          // Hero a dos columnas bajo un rótulo común: la novedad a un lado y lo
          // que ha dicho la crítica al otro. En una editorial la reseña vende
          // tanto como la sinopsis, y enfrentarlas es lo que hace la portada.
          section('hero', [
            container([
              badge('NOVEDAD · MARZO DE 2026', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
              columns('50-50', [
                column([
                  h(1, 'La tierra que no se hereda', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Un ensayo de Nuria Sáez sobre la propiedad agraria en España, escrito a partir de doce años de registros catastrales y de conversaciones con quien los firmó.', { style: { size: 'lg', leading: 180 } }),
                  actions([
                    button('Ver ficha del libro', to('catalogo'), 'primary'),
                    button('Todo el catálogo', to('catalogo'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  p('«Sáez ha escrito el libro que faltaba sobre por qué el campo español es como es. No hay una sola frase de más.»', { style: { size: 'lg', italic: true, leading: 180 } }),
                  p('Babelia', { style: { size: 'sm', upper: true, tracking: 4 } }),
                ], { gap: 'sm' }),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          section('collections', [
            container([
              h(2, 'Tres colecciones', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('34 TÍTULOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Raíz · ensayo', { role: 'title' }),
                  p('Territorio, trabajo y propiedad. Libros de entre 200 y 400 páginas con aparato de notas completo.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('21 TÍTULOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Corriente · narrativa', { role: 'title' }),
                  p('Novela contemporánea en castellano. Publicamos cuatro al año y ninguna primera novela sin taller previo.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('12 TÍTULOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Cuaderno · híbridos', { role: 'title' }),
                  p('Textos que no caben en ningún sitio: diarios, correspondencia y crónica breve.', { role: 'body', style: { leading: 175 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Colecciones', style: { padY: '2xl' } }),

          section('stance', [
            container([
              stack([
                h(2, 'Publicamos ocho libros al año', { style: { size: '2xl', weight: 'bold' } }),
                p('Podríamos publicar veinte. No lo hacemos porque cada título lleva seis meses de edición de mesa, dos correcciones y una tirada corta que se reimprime cuando hace falta. Un catálogo de ochenta novedades al año significa que nadie ha leído la mitad con atención.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Postura', style: { bg: '#eef0e8', padY: '2xl' } }),

          section('press', [
            container([
              quote('Fondo lleva diez años demostrando que se puede tener un catálogo pequeño y sostenerse. Es la editorial que más recomiendan otros editores.', 'El Cultural', { style: { size: 'xl', italic: true, leading: 175, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Prensa', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'catalogo',
        title: 'Catálogo',
        slug: '/catalogo',
        purpose: 'Todos los títulos por colección.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('67 TÍTULOS VIVOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Catálogo', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Ningún libro se descataloga mientras se venda un ejemplar al mes.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del catálogo', style: { padY: '2xl' } }),

          section('books', [
            container([
              collection('grid', [
                card([
                  badge('RAÍZ · 24 € · 384 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'La tierra que no se hereda', { role: 'title' }),
                  p('Nuria Sáez. Doce años de registros catastrales sobre la propiedad agraria española.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['raiz'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('RAÍZ · 21 € · 296 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'El turno de noche', { role: 'title' }),
                  p('Julio Benal. Historia del trabajo nocturno industrial en el norte peninsular.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['raiz'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('CORRIENTE · 19 € · 248 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Nadie duerme en agosto', { role: 'title' }),
                  p('Clara Ontiveros. Tres hermanas y una casa que hay que vender antes de septiembre.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['corriente'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('CORRIENTE · 20 € · 312 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Los días contados', { role: 'title' }),
                  p('Mateo Ferrer. Segunda novela del autor, sobre un pueblo que se prepara para desaparecer.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['corriente'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('CUADERNO · 16 € · 148 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Cuaderno de la sierra', { role: 'title' }),
                  p('Ana Vergara. Un año de anotaciones sobre un monte y quienes lo trabajan.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['cuaderno'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('CUADERNO · 17 € · 176 PÁGINAS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Cartas desde el puerto', { role: 'title' }),
                  p('Correspondencia entre dos estibadores, 1971-1989. Edición de Marta Ríos.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['cuaderno'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todo el catálogo',
                  search: true,
                  categories: [
                    { id: 'raiz', label: 'Raíz · ensayo' },
                    { id: 'corriente', label: 'Corriente · narrativa' },
                    { id: 'cuaderno', label: 'Cuaderno · híbridos' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Títulos', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'publicar',
        title: 'Publicar',
        slug: '/publicar',
        purpose: 'Cómo enviar un manuscrito.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('LEEMOS TODO LO QUE LLEGA', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Enviar un manuscrito', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Recibimos unos 600 originales al año y publicamos ocho. Contestamos a todos, aunque tardemos.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de publicar', style: { padY: '2xl' } }),

          section('process', [
            container([
              timeline([
                milestone('Lectura de admisión', [p('Alguien de la casa lee las primeras cincuenta páginas. Tarda entre dos y cuatro meses, y es lo que más nos piden acelerar.', { style: { leading: 180 } })], { eyebrow: 'MESES 1-4' }),
                milestone('Segunda lectura', [p('Si pasa, lo leen dos personas más al completo y se discute en comité.', { style: { leading: 180 } })], { eyebrow: 'MES 5' }),
                milestone('Respuesta razonada', [p('Sea sí o no. En los noes escribimos por qué, aunque cueste, porque recibir un formulario después de seis meses es humillante.', { style: { leading: 180 } })], { eyebrow: 'MES 6' }),
                milestone('Contrato y edición', [p('Anticipo, 10 % de royalties y entre seis y doce meses de edición de mesa hasta imprenta.', { style: { leading: 180 } })], { eyebrow: 'SI ES QUE SÍ' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Proceso de lectura', style: { padY: 'xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Qué enviar y qué no', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Manuscrito completo. No leemos propuestas ni sinopsis de libros sin escribir.',
                  'Ensayo, narrativa o híbrido. No publicamos poesía, infantil ni autoayuda.',
                  'Una sinopsis de media página y una nota de por qué crees que encaja aquí.',
                  'Nunca cobramos por leer ni por publicar. Quien lo haga no es una editorial.',
                ], { style: { leading: 200 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Normas de envío', style: { bg: '#eef0e8', padY: '2xl' } }),

          section('submit', [
            container([
              stack([
                h(2, 'Enviar', { style: { size: '2xl', weight: 'bold' } }),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'obra', label: 'Título, colección a la que aspira y sinopsis breve', kind: 'textarea', required: true },
                ], 'Enviar manuscrito'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Envío', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'editorial',
        title: 'La editorial',
        slug: '/la-editorial',
        purpose: 'Quiénes la hacen y cómo se sostiene.',
        sections: ({ section, container, columns, column, stack, row, stat, h, p, badge, list }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('DESDE 2014', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                  h(1, 'Cinco personas y una imprenta a veinte kilómetros', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Empezamos con un título y un préstamo. Hoy vivimos del catálogo de fondo, no de las novedades: dos tercios de lo que vendemos son libros publicados hace más de tres años.', { style: { size: 'lg', leading: 180 } }),
                ], { gap: 'md' }),
                column([
                  list([
                    '67 títulos vivos',
                    '8 novedades al año',
                    '5 personas',
                    '0 títulos descatalogados',
                  ], { style: { leading: 200 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada de la editorial', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('67', 'títulos vivos'),
                stat('12', 'años'),
                stat('2/3', 'de las ventas son fondo'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('making', [
            container([
              stack([
                h(2, 'Cómo se hace un libro aquí', { style: { size: '2xl', weight: 'bold' } }),
                p('Papel de origen certificado, cosido en vez de encolado y cubierta sin plastificar para que se pueda reciclar entera. Sale un 18 % más caro de producir y es la razón de que nuestros libros valgan dos euros más que la media. Nos parece que merece la pena y entendemos a quien no.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Fabricación', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'editorial',
    industry: ['editorial', 'libros', 'publicación', 'cultura'],
    styleTags: ['editorial', 'calido', 'organico'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Editorial independiente con catálogo por colección, proceso de lectura de manuscritos con plazos reales y explicación de cómo se fabrica cada libro. Para casas con catálogo de fondo y dos públicos: lectores y autores.',
    shortDescription: 'Editorial con catálogo y envío de manuscritos.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    themePresetId: 'clay',
  },
);

// ── 3. Lunes ────────────────────────────────────────────────────────────────
//
// Boletín por correo. Una sola conversión —el alta— y todo el sitio existe para
// justificarla: hero con el formulario dentro, archivo de números y muestra.

const lunes = defineTemplate(
  {
    id: 'lunes-boletin',
    name: 'Lunes',
    templateId: 'minimal',
    theme: {
      primary: '#171717', secondary: '#f59e0b', background: '#ffffff', text: '#171717',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Georgia',
      scale: 1.02, radius: 6, buttonStyle: 'rounded', shadow: 'none',
      spacing: 'comfortable', containerWidth: 'narrow', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Lunes · Un correo a la semana sobre trabajo', description: 'Boletín semanal sobre cómo se trabaja, escrito los domingos.' },
    shell: ({ section, container, row, stack, h, p, link, to }) => ({
      // Cabecera mínima de una línea: el boletín no tiene secciones que navegar.
      header: section('header', [
        container([
          row([
            h(2, 'Lunes', { style: { size: 'xl', weight: 'bold', tracking: -1 } }),
            row([
              link('Números', to('numeros')),
              link('Quién escribe', to('quien-escribe')),
            ], { gap: 'md', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'narrow' }),
      ], { name: 'Cabecera', style: { padY: 'md' } }),

      // Pie de una sola frase y el aviso de baja, que es lo que más tranquiliza
      // a quien está a punto de dar su correo.
      footer: section('footer', [
        container([
          stack([
            p('Un correo cada lunes por la mañana. Te das de baja en un clic y no volvemos a escribirte.', { style: { size: 'sm', align: 'center', leading: 175 } }),
            row([
              link('Números anteriores', to('numeros')),
              link('Quién escribe esto', to('quien-escribe')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('© 2026 Lunes · hola@lunes.email · Sin publicidad ni patrocinios', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'sm', align: 'center' }),
        ], { width: 'narrow' }),
      ], { name: 'Pie', style: { padY: '2xl', border: 'hairline' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Convencer y captar el alta.',
        home: true,
        sections: ({ section, container, stack, h, p, badge, form, list, quote, collection, card, to }) => [
          // El formulario va dentro del hero: es la única conversión del sitio y
          // ponerlo al final obligaría a bajar a quien ya está convencido.
          section('hero', [
            container([
              stack([
                badge('BOLETÍN SEMANAL · 11.400 SUSCRIPTORES', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Un correo los lunes sobre cómo se trabaja', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Escribo los domingos por la tarde sobre organización del trabajo, reuniones que no hacían falta y por qué las empresas hacen cosas que no tienen sentido. Mil palabras, sin listas de cinco trucos.', { style: { size: 'lg', leading: 185 } }),
                form([
                  { name: 'email', label: 'Tu correo electrónico', kind: 'email', required: true },
                ], 'Recibir los lunes'),
                p('Gratis. Sin publicidad. Baja en un clic.', { style: { size: 'sm' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { style: { padY: '2xl' } }),

          section('sample', [
            container([
              h(2, 'Los tres últimos', { style: { size: '2xl', weight: 'bold', marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('Nº 148 · 9 DE MARZO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'La reunión que sustituye al trabajo', { role: 'title', style: { size: 'lg' } }),
                  p('Por qué los equipos que peor van son los que más se reúnen, y qué pasa cuando se prohíben los martes.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('Nº 147 · 2 DE MARZO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Contratar rápido, arrepentirse despacio', { role: 'title', style: { size: 'lg' } }),
                  p('Cuatro procesos de selección de cuatro empresas distintas, contados desde dentro.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('Nº 146 · 23 DE FEBRERO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Nadie lee la documentación', { role: 'title', style: { size: 'lg' } }),
                  p('Y qué hacen los equipos donde sí se lee, que no es escribir mejor sino escribir menos.', { role: 'body', style: { leading: 180 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
              ]),
            ], { width: 'narrow' }),
          ], { name: 'Últimos números', style: { padY: '2xl' } }),

          section('what', [
            container([
              stack([
                h(2, 'Qué no vas a encontrar aquí', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Listas de herramientas de productividad.',
                  'Resúmenes de libros que no me he leído.',
                  'Enlaces patrocinados ni cursos propios que venderte.',
                  'Correos entre semana. Uno, el lunes, y ya.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Qué no hay', style: { bg: '#f5f5f4', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Es el único boletín que no archivo sin leer. Llega el lunes a las siete y lo leo antes de abrir el correo del trabajo.', 'Suscriptor desde el número 20', { style: { size: 'xl', italic: true, leading: 175 } }),
            ], { width: 'narrow' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'numeros',
        title: 'Números',
        slug: '/numeros',
        purpose: 'El archivo completo, abierto.',
        sections: ({ section, container, stack, collection, card, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('148 NÚMEROS · ARCHIVO ABIERTO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Todo lo publicado', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Sin registro para leer. Si te suscribes es porque quieres el siguiente, no porque te bloquee el anterior.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'narrow' }),
          ], { name: 'Portada del archivo', style: { padY: '2xl' } }),

          section('archive', [
            container([
              collection('list', [
                card([
                  badge('ORGANIZACIÓN · Nº 148', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'La reunión que sustituye al trabajo', { role: 'title', style: { size: 'lg' } }),
                  p('Los equipos que peor van son los que más se reúnen.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['organizacion'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('CONTRATACIÓN · Nº 147', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Contratar rápido, arrepentirse despacio', { role: 'title', style: { size: 'lg' } }),
                  p('Cuatro procesos de selección contados desde dentro.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['contratacion'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('ORGANIZACIÓN · Nº 146', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Nadie lee la documentación', { role: 'title', style: { size: 'lg' } }),
                  p('Los equipos donde sí se lee no escriben mejor: escriben menos.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['organizacion'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('CARRERA · Nº 145', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'El ascenso que nadie quería', { role: 'title', style: { size: 'lg' } }),
                  p('Por qué seguimos convirtiendo a buenos técnicos en malos jefes.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['carrera'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('CARRERA · Nº 144', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
                  h(3, 'Cambiar de trabajo cada dos años', { role: 'title', style: { size: 'lg' } }),
                  p('Los números de por qué sale a cuenta y lo que cuesta que no se ve.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['carrera'], style: { padY: 'md', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'organizacion', label: 'Organización' },
                    { id: 'contratacion', label: 'Contratación' },
                    { id: 'carrera', label: 'Carrera' },
                  ],
                },
              }),
            ], { width: 'narrow' }),
          ], { name: 'Archivo', style: { padY: 'xl' } }),

          section('signup', [
            container([
              stack([
                h(2, 'Recibir el próximo', { style: { size: '2xl', weight: 'bold', align: 'center' } }),
                form([
                  { name: 'email', label: 'Tu correo electrónico', kind: 'email', required: true },
                ], 'Suscribirme'),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'narrow' }),
          ], { name: 'Alta', style: { bg: '#f5f5f4', padY: '2xl' } }),
        ],
      },
      {
        key: 'quien-escribe',
        title: 'Quién escribe',
        slug: '/quien-escribe',
        purpose: 'Autoría, financiación y datos.',
        sections: ({ section, container, stack, row, stat, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('DESDE 2023', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Lo escribe una persona', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Me llamo Diego Arana y llevo quince años trabajando en equipos de producto, ocho de ellos dirigiendo. Escribo esto los domingos porque me obliga a ordenar lo que voy aprendiendo, y lo publico porque solo no me serviría de nada.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'sm' }),
            ], { width: 'narrow' }),
          ], { name: 'Portada del autor', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('148', 'números'),
                stat('11.400', 'suscriptores'),
                stat('62 %', 'de apertura'),
                stat('0 €', 'de ingresos'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'narrow' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Lo que suelen preguntarme', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Por qué es gratis?', [p('Porque no quiero deberle nada a nadie ni tener que escribir cuando no tengo nada que decir. El día que cobre, se avisará con tres meses.', { style: { leading: 180 } })]),
                accordionItem('¿Qué haces con mi correo?', [p('Guardarlo en el proveedor de envío y nada más. No se vende, no se cede y no se cruza con ninguna otra lista.', { style: { leading: 180 } })]),
                accordionItem('¿Aceptas patrocinios?', [p('No. Me han ofrecido varios y la respuesta siempre ha sido que no, porque cambiaría lo que escribo aunque yo creyera que no.', { style: { leading: 180 } })]),
                accordionItem('¿Puedo republicar un número?', [p('Sí, citando y enlazando. No hace falta pedir permiso.', { style: { leading: 180 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'narrow' }),
          ], { name: 'Dudas', style: { padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'editorial',
    industry: ['boletín', 'newsletter', 'escritura', 'medios'],
    styleTags: ['minimal', 'tipografico', 'luminoso'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'contadores'],
    description: 'Boletín por correo con el alta dentro del hero, archivo abierto sin registro y una página que explica autoría y financiación. Para publicaciones con una sola conversión que defender.',
    shortDescription: 'Boletín semanal con archivo abierto.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    isNew: true,
    themePresetId: 'minimal',
  },
);

// ── 4. Cuadernos del Sur ────────────────────────────────────────────────────
//
// Revista académica de acceso abierto. Estructura de revista científica:
// números, normas de envío y comité. Hero con el número en curso y sus
// artículos, sin marketing.

const cuadernosDelSur = defineTemplate(
  {
    id: 'cuadernos-del-sur',
    name: 'Cuadernos del Sur',
    templateId: 'spatial',
    theme: {
      primary: '#312e81', secondary: '#0891b2', background: '#f8fafc', text: '#111827',
      font: 'Inter', headingFont: 'Georgia', bodyFont: 'Inter',
      scale: 1, radius: 4, buttonStyle: 'square', shadow: 'none',
      spacing: 'compact', containerWidth: 'wide', surface: 'flat', border: 'solid',
    },
    seo: { title: 'Cuadernos del Sur · Revista de historia contemporánea', description: 'Revista académica semestral de acceso abierto y revisión por pares.' },
    shell: ({ section, container, row, stack, columns, column, h, p, badge, link, to }) => ({
      // Cabecera institucional: título largo, ISSN y una fila de secciones. Es la
      // información que un investigador necesita para citar.
      header: section('header', [
        container([
          stack([
            h(2, 'Cuadernos del Sur', { style: { size: '2xl', weight: 'regular' } }),
            p('Revista de Historia Contemporánea · ISSN 2530-4821 · Universidad de Cádiz', { style: { size: 'xs', tracking: 2 } }),
            row([
              link('Número actual', to('numero-actual')),
              link('Archivo', to('archivo')),
              link('Normas de envío', to('normas')),
              link('Comité editorial', to('comite')),
            ], { gap: 'md', wrap: true, name: 'Navegación' }),
          ], { gap: 'xs' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { padY: 'md', border: 'solid' } }),

      // Pie a dos columnas anchas: los datos de cita a un lado y los enlaces de
      // servicio al otro. Es la información que se copia para referenciar la
      // revista, y repartirla en cuatro columnas estrechas la hacía ilegible.
      footer: section('footer', [
        container([
          columns('40-60', [
            column([
              p('Cuadernos del Sur', { style: { size: 'sm', weight: 'semibold' } }),
              p('Revista de Historia Contemporánea\nDepartamento de Historia · Universidad de Cádiz\nISSN 2530-4821', { style: { size: 'xs', leading: 175 } }),
              p('Indexada en Scopus, DOAJ, Latindex, Dialnet y ERIH PLUS', { style: { size: 'xs', leading: 175 } }),
            ], { gap: 'xs' }),
            column([
              row([
                link('Número actual', to('numero-actual')),
                link('Archivo completo', to('archivo')),
                link('Normas de envío', to('normas')),
                link('Comité editorial', to('comite')),
              ], { gap: 'lg', wrap: true }),
              p('Acceso abierto bajo licencia CC BY-NC 4.0 · Sin cargos por publicación · Los autores conservan los derechos', { style: { size: 'xs', leading: 175 } }),
            ], { gap: 'md' }),
          ], { mobile: 'stack' }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#e7edf5', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El número en curso y qué es la revista.',
        home: true,
        sections: ({ section, container, stack, columns, column, collection, card, h, p, badge, list, row, stat }) => [
          // El volumen en curso encabeza la página, y debajo se enfrentan la
          // identidad de la revista y sus datos de indexación: un investigador
          // decide si le sirve mirando primero el número y después el índice.
          section('hero', [
            container([
              badge('VOLUMEN 34 · NÚMERO 1 · MARZO DE 2026', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
              columns('60-40', [
                column([
                  h(1, 'Revista semestral de historia contemporánea', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                  p('Publicamos investigación original sobre historia social y económica del sur peninsular y del Mediterráneo occidental, siglos XIX y XX. Revisión por pares doble ciego y acceso abierto sin cargos para el autor.', { style: { size: 'lg', leading: 175 } }),
                ], { gap: 'md' }),
                column([
                  badge('DATOS DE LA REVISTA', { style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  list([
                    'Índice de impacto: 0,84',
                    'Aceptación: 23 %',
                    'Media de revisión: 74 días',
                    'Publicada desde 1992',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { align: 'start', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('current', [
            container([
              h(2, 'Artículos del número en curso', { style: { size: '2xl', weight: 'regular', marginY: 'lg' } }),
              collection('list', [
                card([
                  badge('ARTÍCULO · PP. 11-38 · DOI 10.25267/CDS.2026.34.1.01', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Jornaleras y padrones: trabajo femenino invisible en la campiña gaditana, 1880-1920', { role: 'title', style: { size: 'lg' } }),
                  p('Elena Marchena Domínguez. Analiza 14.000 registros padronales para estimar la subdeclaración del trabajo agrícola femenino.', { role: 'body', style: { size: 'sm', leading: 175 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('ARTÍCULO · PP. 39-64 · DOI 10.25267/CDS.2026.34.1.02', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Redes de crédito informal en el comercio portuario de Málaga (1902-1936)', { role: 'title', style: { size: 'lg' } }),
                  p('Joaquín Sanz Riera. Reconstruye la circulación de crédito no bancario a partir de protocolos notariales.', { role: 'body', style: { size: 'sm', leading: 175 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('NOTA DE INVESTIGACIÓN · PP. 65-78', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Fuentes orales para el estudio de la emigración andaluza a Cataluña', { role: 'title', style: { size: 'lg' } }),
                  p('Marta Cifuentes Peña. Balance metodológico de tres archivos orales creados entre 1998 y 2020.', { role: 'body', style: { size: 'sm', leading: 175 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('RESEÑA · PP. 79-84', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Reseña: «El puerto y la ciudad», de A. Villar', { role: 'title', style: { size: 'lg' } }),
                  p('Por Luis Ferrer Godoy. Universidad de Sevilla.', { role: 'body', style: { size: 'sm', leading: 175 } }),
                ], { style: { padY: 'md', border: 'hairline' } }),
              ]),
            ], { width: 'wide' }),
          ], { name: 'Número en curso', style: { padY: '2xl' } }),

          section('indexing', [
            container([
              row([
                stat('34', 'años publicando'),
                stat('23 %', 'tasa de aceptación'),
                stat('74', 'días de revisión'),
                stat('0 €', 'cargos por publicar'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'wide' }),
          ], { name: 'Indicadores', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('policy', [
            container([
              stack([
                h(2, 'Acceso abierto sin cargos', { style: { size: '2xl', weight: 'regular' } }),
                p('No cobramos por publicar ni por leer. La revista se sostiene con el presupuesto del departamento y el trabajo del comité, que no se remunera. Los artículos se publican bajo licencia CC BY-NC 4.0 y los autores conservan los derechos.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Política editorial', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'numero-actual',
        title: 'Número actual',
        slug: '/numero-actual',
        purpose: 'Sumario completo con resúmenes.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('VOL. 34, Nº 1 · MARZO DE 2026', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Sumario del número', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Todos los artículos están disponibles en PDF y XML sin registro previo.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del número', style: { padY: '2xl' } }),

          section('sections', [
            container([
              tabs([
                tab('Artículos', [
                  card([
                    badge('PP. 11-38', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                    h(3, 'Jornaleras y padrones', { role: 'title' }),
                    p('Resumen: a partir de 14.000 registros padronales de doce municipios, el trabajo estima que la subdeclaración del empleo agrícola femenino superó el 40 % entre 1880 y 1920, con implicaciones para las series históricas de actividad.', { role: 'body', style: { size: 'sm', leading: 180 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                  card([
                    badge('PP. 39-64', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                    h(3, 'Redes de crédito informal en Málaga', { role: 'title' }),
                    p('Resumen: el artículo reconstruye la circulación de crédito no bancario en el comercio portuario malagueño mediante el vaciado de 2.300 protocolos notariales.', { role: 'body', style: { size: 'sm', leading: 180 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
                tab('Notas', [
                  card([
                    badge('PP. 65-78', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                    h(3, 'Fuentes orales y emigración andaluza', { role: 'title' }),
                    p('Balance metodológico de tres archivos orales creados entre 1998 y 2020, con propuesta de protocolo común de catalogación.', { role: 'body', style: { size: 'sm', leading: 180 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
                tab('Reseñas', [
                  card([
                    badge('PP. 79-84', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                    h(3, '«El puerto y la ciudad», de A. Villar', { role: 'title' }),
                    p('Reseña de Luis Ferrer Godoy sobre la monografía publicada por Editorial Universidad de Sevilla en 2025.', { role: 'body', style: { size: 'sm', leading: 180 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Secciones del número', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'archivo',
        title: 'Archivo',
        slug: '/archivo',
        purpose: 'Números publicados desde 1992.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('68 NÚMEROS DESDE 1992', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Archivo', { style: { size: '4xl', weight: 'regular', tracking: -2 } }),
                p('Todos los números están digitalizados y son de acceso libre.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del archivo', style: { padY: '2xl' } }),

          section('issues', [
            container([
              collection('grid', [
                card([
                  badge('VOL. 34, Nº 1 · 2026', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Trabajo y crédito', { role: 'title' }),
                  p('Cuatro contribuciones sobre economía social del sur peninsular.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['reciente'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('VOL. 33, Nº 2 · 2025', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Monográfico: puertos', { role: 'title' }),
                  p('Siete artículos coordinados por A. Villar sobre ciudades portuarias.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['reciente'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('VOL. 33, Nº 1 · 2025', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Miscelánea', { role: 'title' }),
                  p('Cinco artículos y tres reseñas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['reciente'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('VOL. 28, Nº 2 · 2020', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Monográfico: emigración', { role: 'title' }),
                  p('El número más citado de la revista, con 214 citas registradas.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['historico'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('VOL. 20, Nº 1 · 2012', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Veinte años', { role: 'title' }),
                  p('Número conmemorativo con balance historiográfico.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['historico'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('VOL. 1, Nº 1 · 1992', { role: 'eyebrow', style: { size: 'xs', tracking: 2, color: 'secondary' } }),
                  h(3, 'Número fundacional', { role: 'title' }),
                  p('Digitalizado en 2015 a partir del único ejemplar conservado.', { role: 'body', style: { size: 'sm' } }),
                ], { categories: ['historico'], style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  search: true,
                  categories: [
                    { id: 'reciente', label: 'Últimos cinco años' },
                    { id: 'historico', label: 'Histórico' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Números publicados', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'normas',
        title: 'Normas',
        slug: '/normas-de-envio',
        purpose: 'Requisitos y proceso de revisión.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list, form }) => [
          section('hero', [
            container([
              stack([
                badge('REVISIÓN POR PARES DOBLE CIEGO', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Normas de envío', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Recepción abierta todo el año. Media de 74 días desde la recepción hasta la primera resolución.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de normas', style: { padY: '2xl' } }),

          section('requirements', [
            container([
              stack([
                h(2, 'Requisitos formales', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Extensión: entre 8.000 y 12.000 palabras, notas y bibliografía incluidas.',
                  'Resumen de 200 palabras y cinco palabras clave, en español e inglés.',
                  'Sistema de citación Chicago-Deusto, notas a pie de página.',
                  'Anonimización completa del archivo, incluidos los metadatos.',
                  'Declaración de originalidad y de conflicto de intereses firmada.',
                ], { style: { leading: 200 } }),
              ], { gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Requisitos', style: { padY: 'xl' } }),

          section('review', [
            container([
              timeline([
                milestone('Recepción y revisión formal', [p('La secretaría comprueba anonimización, extensión y adecuación temática. Un 30 % se devuelve aquí.', { style: { leading: 175 } })], { eyebrow: 'DÍAS 1-10' }),
                milestone('Asignación de evaluadores', [p('Dos revisores externos a la institución del autor, de universidades distintas entre sí.', { style: { leading: 175 } })], { eyebrow: 'DÍAS 11-20' }),
                milestone('Evaluación', [p('Cuarenta y cinco días de plazo. Si los informes discrepan, se pide un tercero.', { style: { leading: 175 } })], { eyebrow: 'DÍAS 21-65' }),
                milestone('Resolución', [p('Aceptado, aceptado con cambios, revisión mayor o rechazado. Con los informes íntegros.', { style: { leading: 175 } })], { eyebrow: 'DÍA 74' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'Proceso de revisión', style: { bg: '#e7edf5', padY: 'xl' } }),

          section('submit', [
            container([
              stack([
                h(2, 'Enviar original', { style: { size: '2xl', weight: 'regular' } }),
                form([
                  { name: 'autor', label: 'Autor de correspondencia y filiación', kind: 'text', required: true },
                  { name: 'email', label: 'Correo institucional', kind: 'email', required: true },
                  { name: 'titulo', label: 'Título del trabajo y sección a la que se envía', kind: 'textarea', required: true },
                ], 'Enviar original'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Envío', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'comite',
        title: 'Comité',
        slug: '/comite-editorial',
        purpose: 'Composición y política de conflictos.',
        sections: ({ section, container, columns, column, stack, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('COMITÉ EDITORIAL Y CIENTÍFICO', { style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                h(1, 'Quién decide qué se publica', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('El comité se renueva por tercios cada tres años y sus miembros no pueden publicar en la revista mientras ejercen.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del comité', style: { padY: '2xl' } }),

          section('members', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Comité editorial', { style: { size: '2xl', weight: 'regular' } }),
                  list([
                    'Dirección: Elena Marchena Domínguez (U. de Cádiz)',
                    'Secretaría: Joaquín Sanz Riera (U. de Cádiz)',
                    'Vocal: Marta Cifuentes Peña (U. de Granada)',
                    'Vocal: Luis Ferrer Godoy (U. de Sevilla)',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Comité científico', { style: { size: '2xl', weight: 'regular' } }),
                  list([
                    'Ana Villar Sáenz (U. Autónoma de Barcelona)',
                    'Pierre Lemoine (Université d’Aix-Marseille)',
                    'Chiara Rossi (Università di Napoli Federico II)',
                    'Manuel Ojeda Bravo (U. de Lisboa)',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Miembros', style: { padY: 'xl' } }),

          section('ethics', [
            container([
              stack([
                h(2, 'Política de conflictos de interés', { style: { size: '2xl', weight: 'regular' } }),
                p('Ningún miembro del comité editorial puede publicar en la revista durante su mandato ni en los dos años siguientes. Los evaluadores no pueden pertenecer a la institución del autor ni haber coincidido con él en publicaciones durante los últimos cinco años. Las incidencias detectadas se resuelven según el código de conducta del COPE.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Ética editorial', style: { bg: '#e7edf5', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'editorial',
    industry: ['revista académica', 'universidad', 'investigación', 'acceso abierto'],
    styleTags: ['minimal', 'tipografico', 'geometrico'],
    interactionTags: ['pestanas', 'filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Revista académica de acceso abierto con sumario del número en curso, archivo desde 1992, normas de envío y proceso de revisión con plazos. Para publicaciones donde la transparencia editorial es el criterio de calidad.',
    shortDescription: 'Revista académica con revisión por pares.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    themePresetId: 'spatial',
  },
);

export const EDITORIAL_TEMPLATES: readonly TemplateManifest[] = [
  marea, fondo, lunes, cuadernosDelSur,
];
