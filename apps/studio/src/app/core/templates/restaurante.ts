import { contentPackAssetId } from '@redpoll/site-model';
import type { SiteAsset } from '@redpoll/site-model';

import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Restaurantes: cuatro casas que no se parecen.
 *
 * La categoría es el peor sitio para repetir anatomía, porque cuatro
 * restaurantes con el mismo hero y la misma rejilla de tres tarjetas delatan la
 * plantilla antes de que el usuario cambie una palabra. Aquí cada uno resuelve
 * un encargo distinto —el asador vende producto y reserva, el vegetal vende
 * temporada, el bar nocturno vende ambiente y coctelería, la panadería vende
 * barrio y horario— y esa diferencia de encargo es la que produce estructuras
 * diferentes. La paleta es lo último que cambia, no lo primero.
 */

/** La única fotografía integrada del repositorio; el resto es tipografía y color. */
const BRASA_PHOTO = contentPackAssetId('fuego-y-sal', 'hero-food');
const BRASA_PHOTO_ASSET: SiteAsset = {
  id: BRASA_PHOTO,
  kind: 'image',
  alt: 'Corte a la parrilla con tomates asados, papas y romero',
  width: 1536,
  height: 1024,
};

// ── 1. Brasa y Sal ──────────────────────────────────────────────────────────
//
// Asador. Hero a dos columnas con fotografía, cifras en banda, carta por
// pestañas y una reserva con formulario. Cabecera de tres partes con aviso
// encima; pie en cuatro columnas.

const brasaYSal = defineTemplate(
  {
    id: 'brasa-y-sal',
    name: 'Brasa y Sal',
    templateId: 'maximal',
    theme: {
      primary: '#b4321f', secondary: '#e8a33d', background: '#fbf3e7', text: '#2a1a12',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Manrope',
      scale: 1.08, radius: 4, buttonStyle: 'square', shadow: 'strong',
      spacing: 'airy', containerWidth: 'wide', surface: 'soft', border: 'solid',
    },
    assets: [BRASA_PHOTO_ASSET],
    seo: { title: 'Brasa y Sal · Asador de encina', description: 'Carta corta de brasa, producto de comarca y mesa sin prisa.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, social, to, url }) => ({
      banner: section('banner', [
        container([
          row([
            p('Miércoles a domingo · Dos turnos por servicio', { style: { size: 'sm', weight: 'medium' } }),
            link('Horarios y cómo llegar', to('visitanos'), { style: { size: 'sm', weight: 'semibold' } }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Aviso', style: { bg: 'primary', color: 'on-primary', padY: 'xs' } }),

      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Brasa y Sal', { style: { size: 'xl', weight: 'bold', tracking: -2 } }),
              badge('ASADOR DE ENCINA · DESDE 2011', { style: { size: 'xs', upper: true, tracking: 8, color: 'muted' } }),
            ], { gap: 'none' }),
            row([
              link('La carta', to('carta')),
              link('La casa', to('la-casa')),
              link('Visítanos', to('visitanos')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Reservar mesa', to('reservas'), 'primary')]),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', border: 'hairline' } }),

      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Brasa y Sal'),
              p('Cocinamos sobre brasa viva de encina desde 2011. La carta se escribe por la mañana con lo que entra.', { style: { size: 'sm', leading: 150 } }),
              social([
                { network: 'instagram', href: 'https://instagram.com' },
                { network: 'facebook', href: 'https://facebook.com' },
              ]),
            ], { gap: 'sm' }),
            stack([
              badge('CARTA', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Entrantes y brasa', to('carta')),
              link('Arroces', to('carta')),
              link('Vinos de la comarca', to('carta')),
            ], { gap: 'xs' }),
            stack([
              badge('LA CASA', { style: { size: 'xs', upper: true, tracking: 6 } }),
              link('Quiénes cocinan', to('la-casa')),
              link('Nuestros productores', to('la-casa')),
              link('Grupos y eventos', to('reservas')),
            ], { gap: 'xs' }),
            stack([
              badge('DÓNDE', { style: { size: 'xs', upper: true, tracking: 6 } }),
              p('Calle del Horno 14\n45002 Toledo', { style: { size: 'sm', leading: 160 } }),
              p('+34 925 000 000\nmesa@brasaysal.es', { style: { size: 'sm', leading: 160 } }),
              link('Abrir en el mapa', url('https://maps.example.com')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true, name: 'Columnas del pie' }),
          p('© 2026 Brasa y Sal · Aviso legal · Política de privacidad', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: '#2a1a12', color: '#fbf3e7', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El fuego, la carta corta y la reserva.',
        home: true,
        sections: ({ section, container, columns, column, row, stack, grid, card, h, p, badge, button, actions, image, stat, to }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('COCINA DE FUEGO · PRODUCTO DE COMARCA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'El humo no es un truco: es la receta.', { style: { size: '4xl', weight: 'bold', leading: 95, tracking: -3 } }),
                  p('Doce platos que cambian con la estación, una brasa de encina que no se apaga desde el primer servicio y mesas pensadas para durar tres horas.', { style: { size: 'lg', leading: 155 } }),
                  actions([
                    button('Reservar mesa', to('reservas'), 'primary'),
                    button('Ver la carta', to('carta'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  image(BRASA_PHOTO, 'Corte a la parrilla con tomates asados, papas y romero', {
                    ratio: '4:3', fit: 'cover', focalX: 55, focalY: 45,
                    style: { radius: 'sm', shadow: 'strong' },
                  }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { anchor: 'inicio', style: { padY: '2xl' } }),

          section('stats', [
            container([
              row([
                stat('14', 'años sobre la misma brasa'),
                stat('9', 'productores a menos de 60 km'),
                stat('12', 'platos en carta'),
                stat('0', 'gas en la cocina'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('features', [
            container([
              stack([
                badge('POR QUÉ SE VUELVE', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(2, 'Tres cosas que no negociamos', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              grid([
                card([
                  badge('BRASA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Encina y paciencia', { role: 'title' }),
                  p('Nada de gas. La leña entra por la mañana y el rescoldo manda sobre el reloj.', { role: 'body', style: { leading: 155 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid', radius: 'sm' } }),
                card([
                  badge('MERCADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Carta corta, carta viva', { role: 'title' }),
                  p('Doce platos que cambian cada estación según lo que traigan esa semana.', { role: 'body', style: { leading: 155 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid', radius: 'sm' } }),
                card([
                  badge('MESA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Para compartir sin prisa', { role: 'title' }),
                  p('Raciones para el centro de la mesa y un servicio que no apura entre platos.', { role: 'body', style: { leading: 155 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'solid', radius: 'sm' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Razones', style: { padY: '2xl' } }),

          section('menu-preview', [
            container([
              columns('30-70', [
                column([
                  badge('ESTA SEMANA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(2, 'Lo que hay hoy', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
                  p('Cambia cada estación. Lo que no cambia es de dónde viene.', {}),
                  actions([button('Ver la carta entera', to('carta'), 'secondary')]),
                ], { gap: 'sm' }),
                column([
                  card([
                    badge('24 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Brasa de temporada', { role: 'title', style: { size: 'lg' } }),
                    p('Corte madurado 45 días, sal en escamas y limón asado.', { role: 'body', style: { size: 'sm' } }),
                  ], { orientation: 'horizontal', style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('19 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Arroz del mercado', { role: 'title', style: { size: 'lg' } }),
                    p('De lo que traiga la lonja esa mañana. Socarrat garantizado, para dos.', { role: 'body', style: { size: 'sm' } }),
                  ], { orientation: 'horizontal', style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('11 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Alcachofas al rescoldo', { role: 'title', style: { size: 'lg' } }),
                    p('Enterradas en brasa, abiertas en mesa, con alioli de ajo negro.', { role: 'body', style: { size: 'sm' } }),
                  ], { orientation: 'horizontal', style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('9 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Torrija de brioche', { role: 'title', style: { size: 'lg' } }),
                    p('Caramelizada al momento con helado de leche quemada.', { role: 'body', style: { size: 'sm' } }),
                  ], { orientation: 'horizontal', style: { border: 'hairline', padY: 'sm' } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Adelanto de carta', style: { bg: '#f3e6d3', padY: '2xl' } }),

          section('cta', [
            container([
              stack([
                h(2, 'La brasa se enciende a las once.', { style: { size: '3xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Reserva con un día de margen si venís más de seis. El resto, con avisar basta.', { style: { align: 'center' } }),
                actions([button('Reservar ahora', to('reservas'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Cierre', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'carta',
        title: 'La carta',
        slug: '/carta',
        purpose: 'Los platos por servicio, con precios.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge, actions, button, to }) => [
          section('hero', [
            container([
              stack([
                badge('CARTA DE TEMPORADA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Se escribe por la mañana', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -3 } }),
                p('Lo que ves aquí es de esta semana. Si un plato se acaba, se acaba: se cocina lo que entra.', { style: { align: 'center', size: 'lg', leading: 155 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de carta', style: { padY: '2xl' } }),

          section('menu', [
            container([
              tabs([
                tab('Para empezar', [
                  card([
                    badge('9 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Pan, aceite y tomate', { role: 'title' }),
                    p('Hogaza de masa madre tostada al momento.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('12 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Verdura de la huerta', { role: 'title' }),
                    p('Lo que llegue esa mañana, a la brasa y con sal en escamas.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('14 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Croquetas de la casa', { role: 'title' }),
                    p('Doce horas de reposo antes de freírse. Seis unidades.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                ]),
                tab('De la brasa', [
                  card([
                    badge('24 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Corte madurado 45 días', { role: 'title' }),
                    p('Sobre encina, con sal en escamas y limón asado. Para dos.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('22 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Pescado del día', { role: 'title' }),
                    p('Según lonja. Pregunta al pasar, que cambia a diario.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('11 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Alcachofas al rescoldo', { role: 'title' }),
                    p('Enterradas en brasa, abiertas en mesa, con alioli de ajo negro.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                ]),
                tab('Arroces', [
                  card([
                    badge('19 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Arroz del mercado', { role: 'title' }),
                    p('Mínimo dos personas y veinte minutos de espera. Merece la pena.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('17 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Arroz de verduras al rescoldo', { role: 'title' }),
                    p('Con lo que quede de la brasa del día anterior. Para dos.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                ]),
                tab('Postres', [
                  card([
                    badge('9 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Torrija de brioche', { role: 'title' }),
                    p('Caramelizada al momento con helado de leche quemada.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                  card([
                    badge('8 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                    h(3, 'Queso de la sierra', { role: 'title' }),
                    p('Curado seis meses, con membrillo de la casa.', { role: 'body' }),
                  ], { style: { border: 'hairline', padY: 'sm' } }),
                ]),
              ], { defaultTab: 1 }),
            ], { width: 'contained' }),
          ], { name: 'Carta por servicios', style: { padY: 'xl' } }),

          section('cta', [
            container([
              stack([
                h(2, '¿Alergias o intolerancias?', { style: { size: '2xl', weight: 'bold', align: 'center' } }),
                p('Dínoslo al reservar y te preparamos la carta adaptada antes de que llegues.', { style: { align: 'center' } }),
                actions([button('Reservar mesa', to('reservas'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Aviso de alergias', style: { bg: '#f3e6d3', padY: 'xl' } }),
        ],
      },
      {
        key: 'la-casa',
        title: 'La casa',
        slug: '/la-casa',
        purpose: 'Quién cocina y de dónde viene el producto.',
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, quote, image, timeline, milestone }) => [
          section('hero', [
            container([
              columns('50-50', [
                column([
                  badge('DESDE 2011', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'Seis mesas y un fuego', { style: { size: '4xl', weight: 'bold', leading: 95, tracking: -3 } }),
                  p('Abrimos con lo justo para dar de comer a veinte personas. Seguimos con la misma brasa, los mismos productores y la costumbre de escribir la carta el mismo día que se cocina.', { style: { size: 'lg', leading: 160 } }),
                ], { gap: 'md' }),
                column([
                  image(BRASA_PHOTO, 'Producto de la casa sobre la parrilla de encina', {
                    ratio: '1:1', fit: 'cover', focalX: 45, focalY: 55,
                    style: { radius: 'sm' },
                    caption: 'La parrilla de encina, encendida desde 2011.',
                  }),
                ]),
              ], { align: 'center', mobile: 'stack', reverseOnMobile: true }),
            ], { width: 'wide' }),
          ], { name: 'Portada de la casa', style: { padY: '2xl' } }),

          section('history', [
            container([
              stack([
                badge('CÓMO LLEGAMOS AQUÍ', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(2, 'Quince años, un mismo rescoldo', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              timeline([
                milestone('Abrimos con seis mesas', [
                  p('Un local pequeño en la calle del Horno y una parrilla de segunda mano que todavía funciona.', { style: { leading: 155 } }),
                ], { eyebrow: '2011', date: '2011' }),
                milestone('El primer productor fijo', [
                  p('La huerta de Mari Carmen empezó a traernos verdura tres veces por semana. Sigue haciéndolo.', { style: { leading: 155 } }),
                ], { eyebrow: '2014', date: '2014' }),
                milestone('Carta corta por decisión', [
                  p('Pasamos de treinta platos a doce. Se cocina mejor y se tira mucho menos.', { style: { leading: 155 } }),
                ], { eyebrow: '2018', date: '2018' }),
                milestone('El comedor de arriba', [
                  p('Doce mesas más para grupos, con su propia entrada y sin ruido de cocina.', { style: { leading: 155 } }),
                ], { eyebrow: '2023', date: '2023' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'Historia', style: { padY: '2xl' } }),

          section('suppliers', [
            container([
              stack([
                badge('QUIÉN NOS SURTE', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(2, 'Nueve nombres propios', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
                p('Ninguno está a más de sesenta kilómetros. Se les paga a treinta días y se les nombra en la carta.', { style: { size: 'lg' } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              grid([
                card([
                  badge('HUERTA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'La huerta de Mari Carmen', { role: 'title' }),
                  p('Verdura tres veces por semana desde 2014. Nos avisa por teléfono de lo que va a estar bueno.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('GANADERÍA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Dehesa de Los Navalucillos', { role: 'title' }),
                  p('Carne de retinto madurada en cámara propia. Cuarenta y cinco días, ni uno menos.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
                card([
                  badge('PANADERÍA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Horno de Ana', { role: 'title' }),
                  p('Masa madre entregada caliente a las siete de la mañana, seis días por semana.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Productores', style: { bg: '#f3e6d3', padY: '2xl' } }),

          section('testimonials', [
            container([
              quote('Pedimos la brasa del día sin saber qué era y acabamos repitiendo. Salimos oliendo a humo y felices.', 'Marina R. · cena de viernes', { style: { size: 'xl', italic: true, leading: 150 } }),
              quote('Reservé para seis un martes y nos trataron como si fuera Nochebuena. El arroz vale el viaje solo.', 'Andrés T. · comida de equipo', { style: { size: 'xl', italic: true, leading: 150 } }),
            ], { name: 'Testimonios', style: { padY: '2xl', gap: 'xl' } }),
          ]),
        ],
      },
      {
        key: 'reservas',
        title: 'Reservas',
        slug: '/reservas',
        purpose: 'Turnos, condiciones y formulario de mesa.',
        sections: ({ section, container, columns, column, stack, h, p, badge, form, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('DOS TURNOS POR SERVICIO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Guarda tu mesa', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -3 } }),
                p('Comidas a las 13:30 y 15:00. Cenas a las 20:30 y 22:00. Cerramos lunes y martes.', { style: { align: 'center', size: 'lg' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de reservas', style: { padY: '2xl' } }),

          section('booking', [
            container([
              columns('60-40', [
                column([
                  h(2, 'Pide tu mesa', { style: { size: '2xl', weight: 'bold' } }),
                  p('Confirmamos por teléfono el mismo día. Para más de ocho personas escríbenos con margen.', {}),
                  form([
                    { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                    { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'detalle', label: 'Día, turno, cuántos sois y alergias', kind: 'textarea', required: true },
                  ], 'Pedir mesa'),
                ], { gap: 'md' }),
                column([
                  h(2, 'Lo práctico', { style: { size: '2xl', weight: 'bold' } }),
                  p('Calle del Horno 14, Toledo.\n+34 925 000 000\nmesa@brasaysal.es', { style: { leading: 170 } }),
                  p('Aparcamiento público en Santa Úrsula, a dos calles. El casco es peatonal.', { style: { size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Formulario de reserva', style: { padY: '2xl' } }),

          // El acordeón vive en su propia sección: dentro de una columna
          // excedería la profundidad que admite el modelo, y además se lee peor.
          section('faq', [
            container([
              h(2, 'Antes de venir', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Cuánto dura una mesa?', [
                  p('Dos horas y media en el primer turno y sin límite en el segundo. No echamos a nadie.', { style: { leading: 155 } }),
                ]),
                accordionItem('¿Puedo ir con niños?', [
                  p('Sí. Hay tronas y media ración de casi todo. Avísanos y preparamos sitio.', { style: { leading: 155 } }),
                ]),
                accordionItem('¿Y si somos más de ocho?', [
                  p('Menú cerrado acordado con antelación y confirmación 48 horas antes. Se reserva el comedor de arriba.', { style: { leading: 155 } }),
                ]),
                accordionItem('¿Cómo cancelo?', [
                  p('Con cuatro horas basta. La mesa vuela y siempre hay quien la espera.', { style: { leading: 155 } }),
                ]),
              ], { firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas de reserva', style: { bg: '#f3e6d3', padY: '2xl' } }),
        ],
      },
      {
        key: 'visitanos',
        title: 'Visítanos',
        slug: '/visitanos',
        purpose: 'Dirección, horarios y cómo llegar.',
        sections: ({ section, container, columns, column, stack, h, p, badge, list, link, url, to, actions, button }) => [
          section('hero', [
            container([
              stack([
                badge('CALLE DEL HORNO 14 · TOLEDO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Estamos en el casco, cuesta arriba', { style: { size: '4xl', weight: 'bold', tracking: -3, leading: 100 } }),
                p('A siete minutos andando desde Zocodover. Hay aparcamiento público en Santa Úrsula, a dos calles.', { style: { size: 'lg', leading: 155 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de visita', style: { padY: '2xl' } }),

          section('practical', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Horarios', { style: { size: '2xl', weight: 'bold' } }),
                  list([
                    'Miércoles a viernes · 13:30 y 15:00 · 20:30 y 22:00',
                    'Sábado · 13:30 y 15:30 · 20:30 y 22:30',
                    'Domingo · sólo comidas, 13:30 y 15:30',
                    'Lunes y martes · cerrado',
                  ], { style: { leading: 180 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Cómo llegar', { style: { size: '2xl', weight: 'bold' } }),
                  p('Calle del Horno 14\n45002 Toledo', { style: { leading: 165 } }),
                  p('+34 925 000 000\nmesa@brasaysal.es', { style: { leading: 165 } }),
                  link('Abrir en el mapa', url('https://maps.example.com')),
                  link('Reservar mesa', to('reservas')),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Datos prácticos', style: { padY: 'xl' } }),

          section('cta', [
            container([
              stack([
                h(2, 'Sube con hambre', { style: { size: '3xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('La cuesta se hace corta y la brasa ya está encendida.', { style: { align: 'center' } }),
                actions([button('Reservar mesa', to('reservas'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Cierre', style: { bg: 'primary', color: 'on-primary', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'restaurante',
    industry: ['restaurante', 'asador', 'hostelería', 'cocina de brasa'],
    styleTags: ['calido', 'editorial', 'fotografico'],
    interactionTags: ['pestanas', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Asador de brasa con carta por servicios, historia de la casa y reserva con formulario. Para negocios que venden producto y necesitan que la mesa se reserve sin llamar por teléfono.',
    shortDescription: 'Asador de encina con carta y reservas.',
    colorMode: 'light',
    complexity: 'immersive',
    interactionLevel: 'dynamic',
    featured: true,
    isNew: true,
    themePresetId: 'clay',
  },
);

// ── 2. Hoja Verde ───────────────────────────────────────────────────────────
//
// Cocina vegetal de temporada. Hero centrado y tipográfico sin fotografía, menú
// como colección filtrable por temporada, y una página de origen del producto.
// Cabecera centrada apilada; pie en dos bloques.

const hojaVerde = defineTemplate(
  {
    id: 'hoja-verde',
    name: 'Hoja Verde',
    templateId: 'minimal',
    theme: {
      primary: '#2f6b46', secondary: '#a3c94f', background: '#f7faf5', text: '#16281d',
      font: 'Manrope', headingFont: 'Manrope', bodyFont: 'Inter',
      scale: 1, radius: 20, buttonStyle: 'pill', shadow: 'none',
      spacing: 'airy', containerWidth: 'contained', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Hoja Verde · Cocina vegetal de temporada', description: 'Menú vegetal que cambia cada seis semanas con la huerta.' },
    shell: ({ section, container, stack, row, h, p, link, button, actions, to }) => ({
      // Cabecera centrada y apilada: marca arriba, navegación debajo.
      header: section('header', [
        container([
          stack([
            h(2, 'Hoja Verde', { style: { size: '2xl', weight: 'semibold', align: 'center', tracking: -1 } }),
            row([
              link('Menú', to('menu')),
              link('La huerta', to('huerta')),
              link('Encuéntranos', to('encuentranos')),
              button('Reservar', to('encuentranos'), 'secondary'),
            ], { gap: 'lg', justify: 'center', align: 'center', name: 'Navegación' }),
          ], { gap: 'sm', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      // Pie en dos bloques: una declaración larga y los datos.
      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Cocinamos lo que da la tierra esta semana', { style: { size: 'xl', leading: 130 } }),
              p('Sin invernadero, sin avión y sin carta fija. Si no es temporada, no está.', { style: { size: 'sm' } }),
            ], { gap: 'sm' }),
            stack([
              p('Travesía de la Huerta 3\n46003 Valencia', { style: { size: 'sm', leading: 165 } }),
              p('Martes a sábado · 13:00 a 16:00\nJueves a sábado · 20:00 a 23:00', { style: { size: 'sm', leading: 165 } }),
              link('hola@hojaverde.es', to('encuentranos')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Hoja Verde · Cocina vegetal · Valencia', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#eaf2e4', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La promesa de temporada y el menú vigente.',
        home: true,
        sections: ({ section, container, stack, grid, card, collection, h, p, badge, button, actions, list, to }) => [
          // Hero centrado y puramente tipográfico: la temporada es el titular.
          section('hero', [
            container([
              stack([
                badge('SEMANA 32 · FINALES DE VERANO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Seis semanas por menú. Luego cambia todo.', { style: { size: '4xl', weight: 'semibold', align: 'center', leading: 105, tracking: -2 } }),
                p('Trabajamos con dos huertas a quince kilómetros. Cuando se acaba un producto se acaba el plato, y escribimos otro.', { style: { align: 'center', size: 'lg', leading: 165 } }),
                actions([
                  button('Ver el menú de esta semana', to('menu'), 'primary'),
                  button('Conocer la huerta', to('huerta'), 'ghost'),
                ], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'contained' }),
          ], { style: { padY: '2xl' } }),

          // Serie de temporada como colección destacada: una pieza manda.
          section('season', [
            container([
              stack([
                badge('LO QUE ESTÁ EN SU PUNTO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(2, 'Ahora mismo, en agosto', { style: { size: '3xl', weight: 'semibold', tracking: -2 } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              collection('featured', [
                card([
                  badge('PLATO DE LA SEMANA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Tomate de secano, albahaca y almendra', { role: 'title', style: { size: '2xl' } }),
                  p('Tomates de la huerta de Paco, madurados en rama, con un praliné de almendra marcona y hoja de albahaca morada. Es el plato que más repite la gente y sólo dura hasta septiembre.', { role: 'body', style: { leading: 160 } }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'xl', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('14 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Berenjena a la brasa con miso de garbanzo', { role: 'title' }),
                  p('Ahumada entera y servida con un fondo de garbanzo fermentado en casa.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('12 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Judía perona, huevo curado y avellana', { role: 'title' }),
                  p('Escaldada un minuto para que siga crujiendo, con yema curada en sal.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
              ], { featuredCount: 1 }),
            ], { width: 'contained' }),
          ], { name: 'De temporada', style: { padY: '2xl' } }),

          // Cómo funciona: lista numerada, no tarjetas. Rompe la rejilla.
          section('how', [
            container([
              stack([
                h(2, 'Cómo funciona una comida aquí', { style: { size: '3xl', weight: 'semibold', tracking: -2 } }),
                list([
                  'Un solo menú cerrado. No hay carta ni hace falta elegir.',
                  'Seis pasos, dos horas, 42 € por persona sin bebida.',
                  'Todo vegetal. Avísanos de alergias al reservar y lo reescribimos.',
                  'Cambia entero cada seis semanas, cuando cambia la huerta.',
                ], { ordered: true, style: { size: 'lg', leading: 200 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Cómo funciona', style: { bg: '#eaf2e4', padY: '2xl' } }),

          section('principles', [
            container([
              grid([
                card([
                  h(3, 'Quince kilómetros', { role: 'title' }),
                  p('La distancia máxima entre la huerta y la cocina. Todo lo que no cabe en ese radio, no entra.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg' } }),
                card([
                  h(3, 'Cero desperdicio', { role: 'title' }),
                  p('Las pieles y los tallos se fermentan o se secan. Lo que sobra vuelve a la huerta como compost.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg' } }),
                card([
                  h(3, 'Precio único', { role: 'title' }),
                  p('42 € siempre, en comida y en cena. Ni suplementos ni platos fuera de menú.', { role: 'body', style: { leading: 155 } }),
                ], { style: { padY: 'lg' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'lg' }),
            ], { width: 'contained' }),
          ], { name: 'Principios', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'menu',
        title: 'Menú',
        slug: '/menu',
        purpose: 'El menú vigente, paso a paso.',
        sections: ({ section, container, stack, collection, card, h, p, badge, actions, button, to }) => [
          section('hero', [
            container([
              stack([
                badge('MENÚ VIGENTE · HASTA EL 14 DE SEPTIEMBRE', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Seis pasos de final de verano', { style: { size: '4xl', weight: 'semibold', leading: 105, tracking: -2 } }),
                p('42 € por persona. Maridaje opcional de vinos naturales por 22 € más.', { style: { size: 'lg' } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de menú', style: { padY: '2xl' } }),

          // Colección con filtros por momento del menú: es un catálogo, no una carta.
          section('menu', [
            container([
              collection('list', [
                card([
                  badge('01 · PARA ABRIR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Caldo frío de tomate y apio', { role: 'title' }),
                  p('Clarificado durante ocho horas. Se sirve en taza, para beber de un trago.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['abrir'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('02 · PARA ABRIR', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Hoja de higuera y queso fresco', { role: 'title' }),
                  p('La hoja infusiona la leche y le deja un punto a coco que no lleva coco.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['abrir'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('03 · HUERTA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Tomate de secano, albahaca y almendra', { role: 'title' }),
                  p('El plato que define el menú. Tomates madurados en rama de la huerta de Paco.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['huerta'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('04 · HUERTA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Berenjena a la brasa con miso de garbanzo', { role: 'title' }),
                  p('Ahumada entera sobre sarmiento y abierta en mesa.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['huerta'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('05 · FONDO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Arroz de calabaza y hoja de parra', { role: 'title' }),
                  p('Meloso, con un fondo de piel de calabaza asada durante seis horas.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['fondo'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('06 · DULCE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Melocotón de viña y hierbaluisa', { role: 'title' }),
                  p('Asado con su hueso, que es donde está el amargor que lo levanta.', { role: 'body', style: { leading: 155 } }),
                ], { categories: ['dulce'], style: { padY: 'md', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Menú completo',
                  categories: [
                    { id: 'abrir', label: 'Para abrir' },
                    { id: 'huerta', label: 'Huerta' },
                    { id: 'fondo', label: 'Fondo' },
                    { id: 'dulce', label: 'Dulce' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Pasos del menú', style: { padY: 'xl' } }),

          section('cta', [
            container([
              stack([
                h(2, 'Se reserva con antelación', { style: { size: '2xl', weight: 'semibold', align: 'center' } }),
                p('Servimos veinticuatro cubiertos por turno. En temporada alta conviene pedir mesa con una semana.', { style: { align: 'center' } }),
                actions([button('Pedir mesa', to('encuentranos'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'narrow' }),
          ], { name: 'Cierre', style: { bg: '#eaf2e4', padY: '2xl' } }),
        ],
      },
      {
        key: 'huerta',
        title: 'La huerta',
        slug: '/la-huerta',
        purpose: 'De dónde viene cada cosa y quién la cultiva.',
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, list, stat, row }) => [
          section('hero', [
            container([
              stack([
                badge('DOS HUERTAS · QUINCE KILÓMETROS', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'La carta la escribe la tierra', { style: { size: '4xl', weight: 'semibold', leading: 105, tracking: -2 } }),
                p('Nosotros sólo decidimos qué hacer con lo que llega el martes por la mañana en dos cajas de madera.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de huerta', style: { padY: '2xl' } }),

          section('growers', [
            container([
              columns('40-60', [
                column([
                  h(2, 'Paco, en Alboraya', { style: { size: '2xl', weight: 'semibold' } }),
                  p('Ocho mil metros de huerta familiar en la que se cultiva desde 1954. Tomate de secano, judía perona y alcachofa.', { style: { leading: 160 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Nuria, en Massalfassar', { style: { size: '2xl', weight: 'semibold' } }),
                  p('Cambió el naranjal por hortícola en 2019. Nos trae calabaza, berenjena y todas las hierbas del menú. Es quien nos avisa de lo que va a estar bueno dentro de tres semanas, que es como se planifica un menú de verdad.', { style: { leading: 160 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Quién cultiva', style: { padY: 'xl' } }),

          section('stats', [
            container([
              row([
                stat('15 km', 'del campo a la cocina'),
                stat('2', 'huertas familiares'),
                stat('6', 'semanas por menú'),
                stat('0', 'productos de invernadero'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('calendar', [
            container([
              stack([
                h(2, 'Qué hay en cada momento del año', { style: { size: '3xl', weight: 'semibold', tracking: -2, marginY: 'md' } }),
              ], { gap: 'xs' }),
              grid([
                card([
                  badge('PRIMAVERA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Alcachofa y guisante', { role: 'title' }),
                  p('El menú más corto del año y el que más nos gusta cocinar.', { role: 'body' }),
                ], { style: { padY: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('VERANO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Tomate y berenjena', { role: 'title' }),
                  p('Cuatro variedades de tomate que sólo existen ocho semanas.', { role: 'body' }),
                ], { style: { padY: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('OTOÑO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Calabaza y seta', { role: 'title' }),
                  p('Entran los asados largos y los fondos oscuros.', { role: 'body' }),
                ], { style: { padY: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('INVIERNO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Col, nabo y cítrico', { role: 'title' }),
                  p('La huerta valenciana en invierno da más de lo que la gente cree.', { role: 'body' }),
                ], { style: { padY: 'lg', radius: 'lg', border: 'hairline' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Calendario', style: { padY: '2xl' } }),

          section('practices', [
            container([
              stack([
                h(2, 'Lo que no hacemos', { style: { size: '2xl', weight: 'semibold' } }),
                list([
                  'No compramos producto fuera de temporada, aunque lo pidan.',
                  'No usamos invernadero ni cámara de maduración.',
                  'No servimos el mismo menú dos temporadas seguidas.',
                  'No tiramos piel ni tallo: se fermenta, se seca o se composta.',
                ], { style: { leading: 190, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Lo que no hacemos', style: { bg: '#eaf2e4', padY: '2xl' } }),
        ],
      },
      {
        key: 'encuentranos',
        title: 'Encuéntranos',
        slug: '/encuentranos',
        purpose: 'Reserva, horarios y ubicación.',
        sections: ({ section, container, columns, column, stack, h, p, badge, form, list, link, url }) => [
          section('hero', [
            container([
              stack([
                badge('VALENCIA · EL CABANYAL', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Veinticuatro cubiertos por turno', { style: { size: '4xl', weight: 'semibold', align: 'center', leading: 105, tracking: -2 } }),
                p('Un comedor pequeño y una cocina abierta. Se reserva con antelación porque no cabe más.', { style: { align: 'center', size: 'lg' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de contacto', style: { padY: '2xl' } }),

          section('booking', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Pedir mesa', { style: { size: '2xl', weight: 'semibold' } }),
                  p('Te contestamos el mismo día. Dinos si hay alergias y reescribimos el menú entero.', {}),
                  form([
                    { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'personas', label: 'Día, turno y cuántos sois', kind: 'text', required: true },
                    { name: 'alergias', label: 'Alergias o intolerancias', kind: 'textarea' },
                  ], 'Pedir mesa'),
                ], { gap: 'md' }),
                column([
                  h(2, 'Horarios', { style: { size: '2xl', weight: 'semibold' } }),
                  list([
                    'Martes a sábado · comida 13:00 y 15:15',
                    'Jueves a sábado · cena 20:00 y 22:15',
                    'Domingo y lunes · cerrado',
                  ], { style: { leading: 185 } }),
                  p('Travesía de la Huerta 3\n46003 Valencia', { style: { leading: 165 } }),
                  link('Abrir en el mapa', url('https://maps.example.com')),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Reserva y horarios', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'restaurante',
    industry: ['restaurante', 'cocina vegetal', 'km 0', 'menú degustación'],
    styleTags: ['minimal', 'luminoso', 'organico', 'tipografico'],
    interactionTags: ['filtros', 'formulario', 'contadores'],
    description: 'Cocina vegetal de temporada con menú único, colección filtrable por pasos y una página dedicada al origen del producto. Para casas que venden temporada y no carta fija.',
    shortDescription: 'Cocina vegetal con menú de temporada.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    isNew: true,
    themePresetId: 'minimal',
  },
);

// ── 3. Nocturno ─────────────────────────────────────────────────────────────
//
// Bar de coctelería. Oscuro, tipográfico y con la carta de tragos en acordeón.
// Hero a sangre con degradado; cabecera compacta con marca centrada entre
// enlaces; pie mínimo en una sola fila.

const nocturno = defineTemplate(
  {
    id: 'nocturno',
    name: 'Nocturno',
    templateId: 'brutal',
    theme: {
      primary: '#c9a227', secondary: '#7b2d3b', background: '#0e0d12', text: '#ece7dd',
      font: 'Space Grotesk', headingFont: 'Space Grotesk', bodyFont: 'Inter',
      scale: 1.06, radius: 0, buttonStyle: 'square', shadow: 'none',
      spacing: 'compact', containerWidth: 'wide', surface: 'flat', border: 'thick',
    },
    seo: { title: 'Nocturno · Coctelería de autor', description: 'Barra de autor, carta corta de tragos y música en vinilo hasta las tres.' },
    shell: ({ section, container, row, stack, h, p, link, social, to }) => ({
      // Marca en el centro, con enlaces a ambos lados. Es la cabecera de un bar,
      // no la de una tienda: no hay carrito ni llamada a la acción.
      header: section('header', [
        container([
          row([
            row([link('Tragos', to('tragos')), link('La barra', to('barra'))], { gap: 'lg', name: 'Navegación izquierda' }),
            h(2, 'NOCTURNO', { style: { size: 'xl', weight: 'black', tracking: 12, align: 'center' } }),
            row([link('Sesiones', to('sesiones')), link('Reservar', to('sesiones'))], { gap: 'lg', name: 'Navegación derecha' }),
          ], { justify: 'between', align: 'center' }),
        ], { width: 'wide' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'sm', border: 'thick', borderColor: 'primary' } }),

      // Pie mínimo: una fila y nada más. El bar no necesita mapa del sitio.
      footer: section('footer', [
        container([
          row([
            p('NOCTURNO · Calle Verónica 8, Madrid', { style: { size: 'xs', upper: true, tracking: 6 } }),
            p('Miércoles a sábado · 19:00 a 03:00', { style: { size: 'xs', upper: true, tracking: 6 } }),
            social([
              { network: 'instagram', href: 'https://instagram.com' },
              { network: 'spotify', href: 'https://spotify.com' },
            ]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'wide' }),
      ], { name: 'Pie', style: { bg: 'background', padY: 'lg', border: 'thick', borderColor: 'primary' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'El ambiente, el horario y los tragos.',
        home: true,
        sections: ({ section, container, stack, row, grid, card, h, p, badge, button, actions, quote, to }) => [
          // Hero a sangre con degradado: el bar entra por la atmósfera.
          section('hero', [
            container([
              stack([
                badge('MIÉRCOLES A SÁBADO · 19:00 — 03:00', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Doce tragos. Ni uno más.', { style: { size: '4xl', weight: 'black', align: 'center', leading: 95, tracking: -2, upper: true } }),
                p('Una barra de nueve asientos, discos que se cambian a mano y una carta que se reescribe cada estación. No hay televisión ni carta de comidas.', { style: { align: 'center', size: 'lg', leading: 160 } }),
                actions([
                  button('Ver los tragos', to('tragos'), 'primary'),
                  button('Reservar barra', to('sesiones'), 'ghost'),
                ], { style: { justify: 'center' } }),
              ], { gap: 'md', align: 'center' }),
            ], { width: 'contained' }),
          ], { style: { gradient: { from: '#0e0d12', to: '#241a22', angle: 160 }, padY: '2xl' } }),

          section('signature', [
            container([
              stack([
                badge('LOS QUE NO SE VAN DE LA CARTA', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(2, 'Tres fijos', { style: { size: '3xl', weight: 'black', upper: true, tracking: -1 } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              grid([
                card([
                  badge('13 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Negroni de barrica', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Seis semanas en roble húngaro. Se sirve sin hielo y en copa fría.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg', border: 'hairline', borderColor: 'primary' } }),
                card([
                  badge('12 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Highball de hoja de higuera', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Whisky japonés, soda propia y un destilado de hoja que hacemos aquí.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg', border: 'hairline', borderColor: 'primary' } }),
                card([
                  badge('14 €', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Sour de vino rancio', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Con clara y un rancio de Tarragona de doce años. Ácido y largo.', { role: 'body', style: { leading: 155 } }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg', border: 'hairline', borderColor: 'primary' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'sm' }),
            ], { width: 'wide' }),
          ], { name: 'Tragos fijos', style: { padY: '2xl' } }),

          section('quote', [
            container([
              quote('Pedí que me sorprendieran y me pusieron un trago con hoja de higuera. Llevo un año intentando repetirlo en casa.', 'Reseña en Guía Repsol', { style: { size: '2xl', italic: true, leading: 145, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Cita', style: { bg: 'secondary', color: 'on-primary', padY: '2xl' } }),

          section('hours', [
            container([
              row([
                stack([h(3, 'Miércoles y jueves', { style: { upper: true, size: 'sm', tracking: 4 } }), p('19:00 — 01:30', { style: { size: 'xl', weight: 'bold', color: 'primary' } })], { gap: 'none' }),
                stack([h(3, 'Viernes y sábado', { style: { upper: true, size: 'sm', tracking: 4 } }), p('19:00 — 03:00', { style: { size: 'xl', weight: 'bold', color: 'primary' } })], { gap: 'none' }),
                stack([h(3, 'Domingo a martes', { style: { upper: true, size: 'sm', tracking: 4 } }), p('Cerrado', { style: { size: 'xl', weight: 'bold' } })], { gap: 'none' }),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Horarios', style: { padY: 'xl', border: 'hairline', borderColor: 'primary' } }),
        ],
      },
      {
        key: 'tragos',
        title: 'Tragos',
        slug: '/tragos',
        purpose: 'La carta completa, por familias.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CARTA DE OTOÑO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Doce tragos y dos sin alcohol', { style: { size: '4xl', weight: 'black', upper: true, leading: 100, tracking: -2 } }),
                p('Se reescribe cuatro veces al año. Si algo te gustó mucho, dilo: a veces se queda.', { style: { size: 'lg', leading: 160 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de carta', style: { padY: '2xl' } }),

          // Acordeón por familia: una carta de coctelería se lee por categoría,
          // y así el móvil no obliga a un scroll interminable.
          section('drinks', [
            container([
              accordion([
                accordionItem('Amargos y aperitivos', [
                  p('Negroni de barrica · 13 € — Seis semanas en roble húngaro, sin hielo.', { style: { leading: 170 } }),
                  p('Americano de la casa · 10 € — Vermut propio macerado con piel de naranja amarga.', { style: { leading: 170 } }),
                  p('Bitter de hinojo · 11 € — Seco, herbáceo y muy corto de azúcar.', { style: { leading: 170 } }),
                ]),
                accordionItem('Largos y refrescantes', [
                  p('Highball de hoja de higuera · 12 € — Whisky japonés y soda propia.', { style: { leading: 170 } }),
                  p('Paloma de pomelo rosa · 11 € — Tequila reposado y pomelo exprimido al momento.', { style: { leading: 170 } }),
                  p('Spritz de vino naranja · 10 € — Con un macerado de manzanilla.', { style: { leading: 170 } }),
                ]),
                accordionItem('Con carácter', [
                  p('Sour de vino rancio · 14 € — Clara y rancio de Tarragona de doce años.', { style: { leading: 170 } }),
                  p('Old fashioned de bellota · 15 € — Bourbon infusionado con bellota tostada.', { style: { leading: 170 } }),
                  p('Martini de la casa · 13 € — Ginebra propia, muy frío y con aceituna de Kalamata.', { style: { leading: 170 } }),
                ]),
                accordionItem('Sin alcohol', [
                  p('Kombucha de manzanilla · 7 € — Fermentada aquí durante nueve días.', { style: { leading: 170 } }),
                  p('Soda de hoja de higuera · 6 € — El mismo destilado del highball, sin alcohol.', { style: { leading: 170 } }),
                ]),
              ], { multiple: true, firstOpen: true, icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Carta por familias', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'barra',
        title: 'La barra',
        slug: '/la-barra',
        purpose: 'Quién está detrás y cómo se trabaja.',
        sections: ({ section, container, columns, column, stack, h, p, badge, list, stat, row }) => [
          section('hero', [
            container([
              stack([
                badge('NUEVE ASIENTOS', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Todo se hace a este lado de la barra', { style: { size: '4xl', weight: 'black', upper: true, leading: 100, tracking: -2 } }),
                p('Los vermuts, las sodas, los amargos y hasta el hielo. Lo único que compramos hecho son los destilados base.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de barra', style: { padY: '2xl' } }),

          section('craft', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Lo que hacemos aquí', { style: { size: '2xl', weight: 'bold', upper: true, tracking: 2 } }),
                  list([
                    'Vermut rojo y blanco, macerados en depósito propio.',
                    'Cuatro sodas: tónica, higuera, pomelo y manzanilla.',
                    'Amargo de hinojo, en maceración durante cinco semanas.',
                    'Hielo tallado a mano en bloque de veinticinco kilos.',
                  ], { style: { leading: 190 } }),
                ], { gap: 'sm' }),
                column([
                  h(2, 'Cómo se pide', { style: { size: '2xl', weight: 'bold', upper: true, tracking: 2 } }),
                  p('Puedes leer la carta o decir qué te apetece: seco, largo, amargo, con o sin alcohol. Se monta sobre la marcha y casi siempre sale mejor.', { style: { leading: 165 } }),
                  p('No hay reserva para la barra: se llena por orden de llegada. Las cuatro mesas del fondo sí se reservan.', { style: { leading: 165 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'El oficio', style: { padY: 'xl' } }),

          section('stats', [
            container([
              row([
                stat('9', 'asientos en barra'),
                stat('12', 'tragos en carta'),
                stat('4', 'cartas al año'),
                stat('600', 'discos en la estantería'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: '#0e0d12', padY: 'xl' } }),
        ],
      },
      {
        key: 'sesiones',
        title: 'Sesiones',
        slug: '/sesiones',
        purpose: 'Música en directo y reserva de mesa.',
        sections: ({ section, container, stack, collection, card, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('VINILO · JUEVES Y SÁBADO', { style: { size: 'xs', upper: true, tracking: 10, color: 'primary' } }),
                h(1, 'Alguien pincha, nadie pide canciones', { style: { size: '4xl', weight: 'black', upper: true, leading: 100, tracking: -2 } }),
                p('Sesiones de vinilo sin entrada ni lista. Se empieza a las diez y se acaba cuando cierra la barra.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de sesiones', style: { padY: '2xl' } }),

          section('lineup', [
            container([
              collection('horizontal', [
                card([
                  badge('JUE 14 · 22:00', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Jazz modal y spiritual', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Selección de sellos americanos de los sesenta. Pincha Elena Ruiz.', { role: 'body' }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg' } }),
                card([
                  badge('SÁB 16 · 22:30', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Boogaloo y latin soul', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Setenta y ocho revoluciones de Nueva York a San Juan. Pincha Dani Vela.', { role: 'body' }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg' } }),
                card([
                  badge('JUE 21 · 22:00', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Bossa y samba jazz', { role: 'title', style: { upper: true, tracking: 2 } }),
                  p('Brasil de los sesenta en prensajes originales. Pincha la casa.', { role: 'body' }),
                ], { style: { bg: '#181620', padY: 'lg', padX: 'lg' } }),
              ]),
            ], { width: 'wide' }),
          ], { name: 'Próximas sesiones', style: { padY: 'xl' } }),

          section('booking', [
            container([
              stack([
                h(2, 'Reservar una de las cuatro mesas', { style: { size: '2xl', weight: 'bold', upper: true, tracking: 2 } }),
                p('La barra no se reserva. Las mesas del fondo sí, para grupos de tres a seis.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                  { name: 'noche', label: 'Qué noche y cuántos sois', kind: 'text', required: true },
                ], 'Pedir mesa'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reserva de mesa', style: { padY: '2xl', border: 'hairline', borderColor: 'primary' } }),
        ],
      },
    ],
  },
  {
    category: 'restaurante',
    industry: ['coctelería', 'bar', 'vida nocturna', 'música'],
    styleTags: ['oscuro', 'brutalista', 'tipografico'],
    interactionTags: ['acordeon', 'formulario', 'contadores'],
    description: 'Coctelería nocturna con carta en acordeón por familias, agenda de sesiones de vinilo y reserva sólo de mesa. Para barras que venden criterio y ambiente, no volumen.',
    shortDescription: 'Coctelería de autor, oscura y tipográfica.',
    colorMode: 'dark',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    featured: true,
    themePresetId: 'dark',
  },
);

// ── 4. Horno Aurora ─────────────────────────────────────────────────────────
//
// Panadería de barrio. La estructura la manda el horario: qué sale del horno y a
// qué hora. Hero con la hornada del día, obrador y pedidos por encargo.
// Cabecera con dos filas; pie en tres columnas con formulario de aviso.

const hornoAurora = defineTemplate(
  {
    id: 'horno-aurora',
    name: 'Horno Aurora',
    templateId: 'clay',
    theme: {
      primary: '#8c5a2b', secondary: '#d9a441', background: '#fdf8f0', text: '#3b2a1a',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Inter',
      scale: 1.02, radius: 28, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Horno Aurora · Pan de masa madre', description: 'Panadería de barrio con masa madre, hornadas a la vista y encargos.' },
    shell: ({ section, container, stack, row, h, p, badge, link, button, actions, to }) => ({
      // Cabecera en dos filas: la marca y el reclamo arriba, la navegación debajo.
      header: section('header', [
        container([
          stack([
            row([
              h(2, 'Horno Aurora', { style: { size: 'xl', weight: 'bold' } }),
              badge('MASA MADRE DESDE 1998', { style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
            ], { justify: 'between', align: 'center' }),
            row([
              link('El pan', to('el-pan')),
              link('El obrador', to('obrador')),
              link('Encargos', to('encargos')),
              button('Ver hornadas', to('el-pan'), 'secondary'),
            ], { gap: 'md', align: 'center', wrap: true, name: 'Navegación' }),
          ], { gap: 'sm' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md' } }),

      // Pie en tres columnas, con el aviso de hornada como último gancho.
      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Horno Aurora'),
              p('Calle Mayor 21\n31001 Pamplona', { style: { size: 'sm', leading: 165 } }),
              p('948 000 000', { style: { size: 'sm' } }),
            ], { gap: 'xs' }),
            stack([
              badge('HORARIO', { style: { size: 'xs', upper: true, tracking: 6 } }),
              p('Martes a sábado · 7:30 a 14:30\nDomingo · 8:30 a 14:00\nLunes cerrado', { style: { size: 'sm', leading: 165 } }),
            ], { gap: 'xs' }),
            stack([
              badge('HORNADAS', { style: { size: 'xs', upper: true, tracking: 6 } }),
              p('Primera a las 8:00\nSegunda a las 11:30\nHogaza grande sólo por encargo', { style: { size: 'sm', leading: 165 } }),
              link('Hacer un encargo', to('encargos')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Horno Aurora · Panadería de barrio', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#f3e3cc', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué sale del horno hoy y a qué hora.',
        home: true,
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, button, actions, to }) => [
          // Hero con horario: en una panadería, la hora de la hornada es la noticia.
          section('hero', [
            container([
              stack([
                badge('HOY, MARTES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'La primera hornada sale a las ocho', { style: { size: '4xl', weight: 'bold', leading: 105, tracking: -2 } }),
                p('Hogaza de trigo, centeno al 70 %, baguette de fermentación lenta y bollería de mantequilla. Cuando se acaba, se acaba: no volvemos a encender hasta mañana.', { style: { size: 'lg', leading: 165 } }),
                actions([
                  button('Ver todos los panes', to('el-pan'), 'primary'),
                  button('Encargar hogaza grande', to('encargos'), 'secondary'),
                ]),
              ], { gap: 'md' }),
            ], { width: 'contained' }),
          ], { style: { bg: '#f3e3cc', padY: '2xl' } }),

          // Las dos hornadas, en dos columnas anchas. Sin rejilla de tres.
          section('batches', [
            container([
              columns('50-50', [
                column([
                  badge('8:00', { style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(2, 'Primera hornada', { style: { size: '2xl', weight: 'bold' } }),
                  p('Hogaza de trigo de 1 kg, centeno al 70 %, baguettes y chapatas. Es la que se lleva la gente que va a trabajar.', { style: { leading: 165 } }),
                ], { gap: 'sm' }),
                column([
                  badge('11:30', { style: { size: 'lg', weight: 'bold', color: 'primary' } }),
                  h(2, 'Segunda hornada', { style: { size: '2xl', weight: 'bold' } }),
                  p('Se repone hogaza y salen los panes de molde, las barras de semillas y lo dulce del día.', { style: { leading: 165 } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Las hornadas', style: { padY: '2xl' } }),

          section('bestsellers', [
            container([
              stack([
                badge('LO QUE MÁS SE VA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(2, 'Cuatro panes de siempre', { style: { size: '3xl', weight: 'bold', tracking: -2 } }),
              ], { gap: 'xs', style: { marginY: 'lg' } }),
              grid([
                card([
                  badge('4,20 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                  h(3, 'Hogaza de trigo', { role: 'title' }),
                  p('Un kilo, 24 horas de fermentación y corteza gruesa. Aguanta cuatro días.', { role: 'body' }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('4,80 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                  h(3, 'Centeno al 70 %', { role: 'title' }),
                  p('Denso y ácido, con semillas de girasol. El favorito de quien lo prueba dos veces.', { role: 'body' }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('1,60 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                  h(3, 'Baguette lenta', { role: 'title' }),
                  p('Dieciocho horas de frío. Miga irregular y corteza que suena.', { role: 'body' }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('2,40 €', { role: 'eyebrow', style: { weight: 'bold', color: 'primary' } }),
                  h(3, 'Croissant de mantequilla', { role: 'title' }),
                  p('Mantequilla francesa y tres pliegues. Sólo en la segunda hornada.', { role: 'body' }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Los más vendidos', style: { padY: '2xl' } }),

          section('cta', [
            container([
              stack([
                h(2, '¿Necesitas mucho pan?', { style: { size: '2xl', weight: 'bold', align: 'center' } }),
                p('Las hogazas grandes de dos kilos y los pedidos de más de diez piezas se encargan con 48 horas.', { style: { align: 'center', leading: 160 } }),
                actions([button('Hacer un encargo', to('encargos'), 'primary')], { style: { justify: 'center' } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'narrow' }),
          ], { name: 'Cierre', style: { bg: '#f3e3cc', padY: '2xl' } }),
        ],
      },
      {
        key: 'el-pan',
        title: 'El pan',
        slug: '/el-pan',
        purpose: 'Todos los panes con precio y días.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CATÁLOGO', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Once panes y cuatro dulces', { style: { size: '4xl', weight: 'bold', leading: 105, tracking: -2 } }),
                p('Los de diario están todos los días. Los de fin de semana sólo sábado y domingo.', { style: { size: 'lg', leading: 165 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del catálogo', style: { padY: '2xl' } }),

          // Colección en rejilla con filtro por disponibilidad: es la duda real
          // de quien mira una panadería desde el móvil.
          section('catalog', [
            container([
              collection('grid', [
                card([
                  badge('4,20 € · DIARIO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Hogaza de trigo', { role: 'title' }),
                  p('Un kilo, masa madre y 24 horas de fermentación.', { role: 'body' }),
                ], { categories: ['diario'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('4,80 € · DIARIO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Centeno al 70 %', { role: 'title' }),
                  p('Con semillas de girasol tostadas. Aguanta una semana.', { role: 'body' }),
                ], { categories: ['diario'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('1,60 € · DIARIO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Baguette lenta', { role: 'title' }),
                  p('Dieciocho horas en frío antes de hornear.', { role: 'body' }),
                ], { categories: ['diario'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('3,40 € · DIARIO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Pan de molde de leche', { role: 'title' }),
                  p('Para tostar. Se corta en la tienda si lo pides.', { role: 'body' }),
                ], { categories: ['diario'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('5,60 € · FIN DE SEMANA', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Pan de nueces y pasas', { role: 'title' }),
                  p('Con nuez de Navarra. Sale sólo sábado y domingo.', { role: 'body' }),
                ], { categories: ['finde'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('2,40 € · FIN DE SEMANA', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Croissant de mantequilla', { role: 'title' }),
                  p('Tres pliegues y mantequilla francesa. Se agota antes de la una.', { role: 'body' }),
                ], { categories: ['finde'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('12 € · ENCARGO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Hogaza grande de 2 kg', { role: 'title' }),
                  p('Para mesas largas. Se pide con 48 horas de antelación.', { role: 'body' }),
                ], { categories: ['encargo'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('18 € · ENCARGO', { role: 'eyebrow', style: { size: 'xs', weight: 'bold', color: 'primary' } }),
                  h(3, 'Roscón de temporada', { role: 'title' }),
                  p('Sólo en enero y por encargo. Relleno de nata o sin relleno.', { role: 'body' }),
                ], { categories: ['encargo'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todo',
                  search: true,
                  categories: [
                    { id: 'diario', label: 'Todos los días' },
                    { id: 'finde', label: 'Fin de semana' },
                    { id: 'encargo', label: 'Por encargo' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Catálogo de panes', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'obrador',
        title: 'El obrador',
        slug: '/el-obrador',
        purpose: 'La masa madre y quién amasa.',
        sections: ({ section, container, columns, column, stack, h, p, badge, quote, list, timeline, milestone }) => [
          section('hero', [
            container([
              columns('60-40', [
                column([
                  badge('DESDE 1998', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                  h(1, 'La misma masa madre desde hace veintiocho años', { style: { size: '4xl', weight: 'bold', leading: 105, tracking: -2 } }),
                  p('Se refresca dos veces al día, todos los días, incluidos los que cerramos. Es lo único del obrador que no ha parado nunca.', { style: { size: 'lg', leading: 165 } }),
                ], { gap: 'md' }),
                column([
                  quote('Si un día se muriera la madre, cerraríamos hasta tener otra. No se compra.', 'Aurora Elizalde, fundadora', { style: { italic: true, size: 'lg', leading: 150 } }),
                ]),
              ], { align: 'center', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Portada del obrador', style: { padY: '2xl' } }),

          section('day', [
            container([
              stack([
                h(2, 'Un día en el obrador', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'md' } }),
              ], { gap: 'xs' }),
              timeline([
                milestone('Se refresca la madre', [p('Dos partes de harina, dos de agua y una de madre. Sin báscula ya, de tanto repetirlo.', { style: { leading: 160 } })], { eyebrow: '04:00' }),
                milestone('Se formatean las hogazas', [p('Lo que se amasó ayer por la tarde y ha pasado la noche en frío.', { style: { leading: 160 } })], { eyebrow: '05:30' }),
                milestone('Primera hornada', [p('Piedra a 250°, vapor los primeros diez minutos y cuarenta de cocción.', { style: { leading: 160 } })], { eyebrow: '08:00' }),
                milestone('Segunda hornada', [p('Se repone la hogaza y entran moldes y bollería.', { style: { leading: 160 } })], { eyebrow: '11:30' }),
                milestone('Se amasa para mañana', [p('Y a las dos y media se cierra. El pan de mañana ya está empezado.', { style: { leading: 160 } })], { eyebrow: '13:00' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'El día', style: { bg: '#f3e3cc', padY: '2xl' } }),

          section('flour', [
            container([
              stack([
                h(2, 'La harina', { style: { size: '2xl', weight: 'bold' } }),
                p('Tres harinas y ninguna refinada del todo. Se muelen a la piedra en un molino de Estella y llegan cada quince días.', { style: { leading: 165, size: 'lg' } }),
                list([
                  'Trigo blanco T65 para la hogaza y las baguettes.',
                  'Centeno integral T130 para el pan denso.',
                  'Espelta T80 para los panes de fin de semana.',
                ], { style: { leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'La harina', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'encargos',
        title: 'Encargos',
        slug: '/encargos',
        purpose: 'Pedidos grandes y condiciones.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('CON 48 HORAS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Pan para mesas largas', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 105, tracking: -2 } }),
                p('Hogazas de dos kilos, pedidos de más de diez piezas, roscones y pan para restaurantes.', { style: { align: 'center', size: 'lg', leading: 165 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de encargos', style: { padY: '2xl' } }),

          section('order', [
            container([
              stack([
                h(2, 'Pedir por adelantado', { style: { size: '2xl', weight: 'bold' } }),
                p('Escríbenos y te confirmamos por teléfono. Se paga al recoger.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                  { name: 'pedido', label: 'Qué necesitas y para qué día', kind: 'textarea', required: true },
                ], 'Enviar encargo'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Formulario de encargo', style: { padY: '2xl' } }),

          section('faq', [
            container([
              h(2, 'Condiciones', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Con cuánta antelación?', [
                  p('Cuarenta y ocho horas para cualquier encargo. Para roscón de Reyes, una semana.', { style: { leading: 160 } }),
                ]),
                accordionItem('¿Servís a restaurantes?', [
                  p('Sí, con entrega diaria antes de las once. Escríbenos y pasamos condiciones de mayorista.', { style: { leading: 160 } }),
                ]),
                accordionItem('¿Se puede congelar?', [
                  p('La hogaza sí, cortada y en bolsa. Se tuesta directamente sin descongelar y queda casi igual.', { style: { leading: 160 } }),
                ]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { bg: '#f3e3cc', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'restaurante',
    industry: ['panadería', 'obrador', 'masa madre', 'comercio de barrio'],
    styleTags: ['calido', 'organico', 'luminoso'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Panadería de barrio organizada por hornadas, con catálogo filtrable por disponibilidad, el día del obrador en pasos y encargos con condiciones. Para comercios donde la hora importa más que la foto.',
    shortDescription: 'Panadería de barrio con hornadas y encargos.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    themePresetId: 'clay',
  },
);

export const RESTAURANTE_TEMPLATES: readonly TemplateManifest[] = [
  brasaYSal, hojaVerde, nocturno, hornoAurora,
];
