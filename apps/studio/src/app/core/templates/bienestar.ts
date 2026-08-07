import { defineTemplate } from './define';
import type { TemplateManifest } from '../template-manifest';

/**
 * Bienestar y salud.
 *
 * Es la categoría con más riesgo de prometer de más. Las cuatro plantillas
 * están escritas para no hacerlo: el estudio de yoga vende horarios, la clínica
 * vende diagnóstico, el balneario vende una estancia con su precio y la consulta
 * vende un método con sus límites. Ninguna promete resultados que nadie puede
 * garantizar.
 */

// ── 1. Raíz Yoga ────────────────────────────────────────────────────────────
//
// Estudio de yoga. Lo que se busca es el horario: qué clase hay hoy y si queda
// sitio. El hero es esa respuesta, no una frase sobre el equilibrio interior.

const raizYoga = defineTemplate(
  {
    id: 'raiz-yoga',
    name: 'Raíz Yoga',
    templateId: 'clay',
    theme: {
      primary: '#4d7c0f', secondary: '#d97706', background: '#fcfbf4', text: '#26301a',
      font: 'Manrope', headingFont: 'Manrope', bodyFont: 'Manrope',
      scale: 1.04, radius: 26, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'contained', surface: 'soft', border: 'none',
    },
    seo: { title: 'Raíz · Estudio de yoga', description: 'Clases de yoga en grupos pequeños, con horario fijo y bonos sin caducidad.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Raíz', { style: { size: '2xl', weight: 'bold' } }),
              badge('ESTUDIO DE YOGA · GRANADA', { style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
            ], { gap: 'none' }),
            row([
              link('Horario', to('horario')),
              link('Clases', to('clases')),
              link('Precios', to('precios')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            actions([button('Reservar clase', to('horario'), 'primary')]),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md' } }),

      // Pie con el horario resumido: es lo que más se consulta y ahorra un clic.
      footer: section('footer', [
        container([
          row([
            stack([
              h(3, 'Raíz'),
              p('Calle Molinos 22\n18009 Granada\n958 000 000', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
            stack([
              badge('HORARIO', { style: { size: 'xs', upper: true, tracking: 5 } }),
              p('Lunes a viernes · 7:30, 10:00, 18:00 y 19:45\nSábado · 10:00 y 12:00\nDomingo cerrado', { style: { size: 'sm', leading: 170 } }),
            ], { gap: 'xs' }),
            stack([
              badge('MÁS', { style: { size: 'xs', upper: true, tracking: 5 } }),
              link('Ver horario completo', to('horario')),
              link('Tipos de clase', to('clases')),
              link('Bonos y tarifas', to('precios')),
            ], { gap: 'xs' }),
          ], { justify: 'between', wrap: true }),
          p('© 2026 Raíz Yoga · Primera clase de prueba gratuita', { style: { size: 'xs', align: 'center', marginY: 'lg' } }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#eef1e2', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué clase hay hoy y cómo probar.',
        home: true,
        sections: ({ section, container, stack, grid, card, h, p, badge, actions, button, quote, list, to }) => [
          // Sin badge ni pila envolvente: el titular es la promesa concreta y
          // debajo van las clases de hoy, que es lo que se viene a mirar.
          section('hero', [
            container([
              h(1, 'Doce personas por clase, nunca más', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
              p('Si hay doce esterillas puestas, la clase está llena y no entra nadie más. Es lo que permite que la profesora corrija a todo el mundo y lo que nos diferencia del gimnasio de al lado.', { style: { size: 'lg', leading: 175 } }),
              actions([
                button('Ver horario de hoy', to('horario'), 'primary'),
                button('Primera clase gratis', to('precios'), 'secondary'),
              ]),
            ], { width: 'contained', gap: 'md' }),
          ], { style: { bg: '#eef1e2', padY: '2xl' } }),

          section('today', [
            container([
              h(2, 'Hoy, martes', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('7:30 · 3 SITIOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Vinyasa suave', { role: 'title' }),
                  p('Una hora. Para empezar el día sin castigarse. Con Marta.', { role: 'body', style: { leading: 165 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('10:00 · COMPLETA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Hatha para principiantes', { role: 'title' }),
                  p('Hora y cuarto. Se explica cada postura desde cero. Con Jorge.', { role: 'body', style: { leading: 165 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('18:00 · 7 SITIOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Yoga para espaldas', { role: 'title' }),
                  p('Una hora. Pensada para quien pasa el día sentado. Con Marta.', { role: 'body', style: { leading: 165 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('19:45 · 5 SITIOS', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Vinyasa dinámico', { role: 'title' }),
                  p('Una hora. Ritmo alto y bastante fuerza. Con Nadia.', { role: 'body', style: { leading: 165 } }),
                ], { hover: 'lift', style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Clases de hoy', style: { padY: '2xl' } }),

          section('honest', [
            container([
              stack([
                h(2, 'Lo que no vamos a decirte', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Que el yoga cura enfermedades. No las cura.',
                  'Que en un mes tocarás el suelo con las manos. Igual sí, igual no.',
                  'Que necesitas ropa especial. Vienes con lo que tengas.',
                  'Que hay que ser flexible para empezar. Es exactamente al revés.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Honestidad', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('Vine con una hernia y con miedo. Lo primero que hicieron fue preguntarme qué me dolía y adaptar media clase.', 'Rosa, alumna desde 2023', { style: { size: 'xl', italic: true, leading: 165, align: 'center' } }),
            ], { width: 'narrow' }),
          ], { name: 'Testimonio', style: { bg: '#eef1e2', padY: '2xl' } }),
        ],
      },
      {
        key: 'horario',
        title: 'Horario',
        slug: '/horario',
        purpose: 'La semana completa y reserva.',
        sections: ({ section, container, stack, tabs, tab, card, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('RESERVA HASTA UNA HORA ANTES', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Horario de la semana', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Las plazas se liberan si alguien cancela, así que merece la pena mirar otra vez si algo aparece completo.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de horario', style: { padY: '2xl' } }),

          section('schedule', [
            container([
              tabs([
                tab('Mañanas', [
                  card([
                    badge('7:30 · L, M, X, J, V', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Vinyasa suave', { role: 'title' }),
                    p('Una hora. Se sale a las 8:35 de sobra para llegar a trabajar a las nueve.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('10:00 · L, X, V', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Hatha para principiantes', { role: 'title' }),
                    p('Hora y cuarto, sin prisa. Es la clase por la que se empieza.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('10:00 · SÁBADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Clase abierta', { role: 'title' }),
                    p('Hora y media, todos los niveles mezclados. La más concurrida.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
                tab('Tardes', [
                  card([
                    badge('18:00 · M, J', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Yoga para espaldas', { role: 'title' }),
                    p('Una hora. Para quien pasa ocho horas sentado. Mucha atención a lumbares y cuello.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                  card([
                    badge('19:45 · L, M, X, J', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Vinyasa dinámico', { role: 'title' }),
                    p('Una hora de ritmo alto. Hace falta haber hecho yoga antes.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
                tab('Fin de semana', [
                  card([
                    badge('10:00 Y 12:00 · SÁBADO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                    h(3, 'Clase abierta y taller', { role: 'title' }),
                    p('El taller de las doce cambia cada semana: respiración, inversiones o restaurativo.', { role: 'body', style: { leading: 165 } }),
                  ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                ]),
              ], { defaultTab: 0 }),
            ], { width: 'contained' }),
          ], { name: 'Horario semanal', style: { padY: 'xl' } }),

          section('booking', [
            container([
              stack([
                h(2, 'Reservar una clase', { style: { size: '2xl', weight: 'bold' } }),
                p('Si es tu primera vez, la clase de prueba no se paga. Dinos si tienes alguna lesión.', {}),
                form([
                  { name: 'nombre', label: 'Nombre', kind: 'text', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                  { name: 'clase', label: 'Qué clase y qué día', kind: 'text', required: true },
                  { name: 'lesiones', label: 'Lesiones o molestias que debamos saber', kind: 'textarea' },
                ], 'Reservar'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Reserva', style: { bg: '#eef1e2', padY: '2xl' } }),
        ],
      },
      {
        key: 'clases',
        title: 'Clases',
        slug: '/clases',
        purpose: 'Qué es cada tipo de clase.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CINCO TIPOS DE CLASE', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Cuál te toca', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Si dudas, empieza por Hatha para principiantes. Cambiar después es fácil.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de clases', style: { padY: '2xl' } }),

          section('types', [
            container([
              collection('list', [
                card([
                  badge('PRINCIPIANTE · 75 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Hatha para principiantes', { role: 'title', style: { size: 'xl' } }),
                  p('Posturas sostenidas y explicadas una a una. Nadie va a mirarte raro por no llegar.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['principiante'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('PRINCIPIANTE · 60 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Yoga para espaldas', { role: 'title', style: { size: 'xl' } }),
                  p('Movilidad de columna y fortalecimiento del centro. Sin posturas invertidas.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['principiante'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('INTERMEDIO · 60 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Vinyasa suave', { role: 'title', style: { size: 'xl' } }),
                  p('Secuencias enlazadas con la respiración, a ritmo tranquilo.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['intermedio'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('AVANZADO · 60 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Vinyasa dinámico', { role: 'title', style: { size: 'xl' } }),
                  p('Ritmo alto, inversiones y bastante fuerza de brazos. Se suda.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['avanzado'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
                card([
                  badge('TODOS · 90 MIN', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Taller del sábado', { role: 'title', style: { size: 'xl' } }),
                  p('Un tema por semana. Se anuncia el lunes anterior y se reserva aparte.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['taller'], style: { padY: 'md', radius: 'lg', bg: 'background' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todas',
                  categories: [
                    { id: 'principiante', label: 'Principiante' },
                    { id: 'intermedio', label: 'Intermedio' },
                    { id: 'avanzado', label: 'Avanzado' },
                    { id: 'taller', label: 'Talleres' },
                  ],
                },
              }),
            ], { width: 'contained' }),
          ], { name: 'Tipos de clase', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'precios',
        title: 'Precios',
        slug: '/precios',
        purpose: 'Bonos, cuotas y condiciones.',
        sections: ({ section, container, stack, grid, card, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('BONOS SIN CADUCIDAD', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Precios', { style: { size: '4xl', weight: 'bold', align: 'center', tracking: -2 } }),
                p('Los bonos no caducan nunca. Si te lesionas o te vas de viaje tres meses, las clases te siguen esperando.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de precios', style: { padY: '2xl' } }),

          section('plans', [
            container([
              grid([
                card([
                  badge('GRATIS', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Clase de prueba', { role: 'title' }),
                  p('Una, la primera, sin compromiso ni tarjeta.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('12 €', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Clase suelta', { role: 'title' }),
                  p('Para quien viene de paso o no puede comprometerse.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('95 €', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Bono de 10 clases', { role: 'title' }),
                  p('9,50 € la clase y sin fecha de caducidad.', { role: 'body' }),
                ], { style: { bg: 'primary', color: 'on-primary', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('58 €/MES', { role: 'eyebrow', style: { size: 'xl', weight: 'bold', color: 'primary' } }),
                  h(3, 'Cuota libre', { role: 'title' }),
                  p('Todas las clases que quieras. Sin permanencia.', { role: 'body' }),
                ], { style: { bg: 'background', padY: 'xl', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 2, desktop: 4 }, gap: 'md' }),
            ], { width: 'wide' }),
          ], { name: 'Tarifas', style: { padY: 'xl' } }),

          section('conditions', [
            container([
              h(2, 'Condiciones', { style: { size: '2xl', weight: 'bold', marginY: 'md' } }),
              accordion([
                accordionItem('¿Los bonos caducan?', [p('No. Es la única promesa que hacemos por escrito y la cumplimos aunque pasen tres años.', { style: { leading: 175 } })]),
                accordionItem('¿Y si no puedo ir a una clase reservada?', [p('Cancela hasta dos horas antes y no se descuenta. Después sí, porque esa plaza se la quitaste a alguien.', { style: { leading: 175 } })]),
                accordionItem('¿Hay descuentos?', [p('Sí, un 20 % para estudiantes y desempleados, sin tener que demostrar nada. Se pide y ya.', { style: { leading: 175 } })]),
                accordionItem('¿Puedo congelar la cuota?', [p('Un mes al año sin coste. Más tiempo, se pasa a bono, que no caduca.', { style: { leading: 175 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'contained' }),
          ], { name: 'Condiciones', style: { bg: '#eef1e2', padY: 'xl' } }),
        ],
      },
    ],
  },
  {
    category: 'bienestar',
    industry: ['yoga', 'estudio', 'actividad física', 'bienestar'],
    styleTags: ['organico', 'calido', 'luminoso'],
    interactionTags: ['pestanas', 'filtros', 'acordeon', 'formulario'],
    description: 'Estudio de yoga organizado por horario, con plazas visibles, tipos de clase filtrables y bonos sin caducidad. Para negocios donde la pregunta real es qué hay hoy y si queda sitio.',
    shortDescription: 'Estudio de yoga con horario y bonos.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'dynamic',
    themePresetId: 'clay',
  },
);

// ── 2. Vall Fisioterapia ────────────────────────────────────────────────────
//
// Clínica de fisioterapia. Vende criterio clínico: qué tratan, con qué
// evidencia y cuándo derivan. Hero a dos columnas bajo un rótulo.

const vallFisioterapia = defineTemplate(
  {
    id: 'vall-fisioterapia',
    name: 'Vall Fisioterapia',
    templateId: 'bento',
    theme: {
      primary: '#0e7490', secondary: '#059669', background: '#f7fbfc', text: '#0b2027',
      font: 'Inter', headingFont: 'Inter', bodyFont: 'Inter',
      scale: 1, radius: 14, buttonStyle: 'rounded', shadow: 'soft',
      spacing: 'comfortable', containerWidth: 'contained', surface: 'raised', border: 'hairline',
    },
    seo: { title: 'Vall Fisioterapia · Clínica en Valencia', description: 'Fisioterapia basada en evidencia: valoración, tratamiento y ejercicio.' },
    shell: ({ section, container, row, stack, columns, column, h, p, badge, link, button, to }) => ({
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Vall', { style: { size: 'xl', weight: 'bold' } }),
              badge('FISIOTERAPIA · COL. 2.847', { style: { size: 'xs', upper: true, tracking: 4, color: 'primary' } }),
            ], { gap: 'none' }),
            row([
              link('Qué tratamos', to('tratamientos')),
              link('Primera visita', to('primera-visita')),
              link('El equipo', to('equipo')),
            ], { gap: 'lg', align: 'center', name: 'Navegación' }),
            // El teléfono acompaña al botón: en una clínica, media agenda entra
            // por llamada y esconderlo en el pie cuesta citas.
            stack([
              p('963 000 000', { style: { size: 'sm', weight: 'semibold', color: 'primary' } }),
              button('Pedir cita', to('primera-visita'), 'primary'),
            ], { gap: 'xs', align: 'end', name: 'Contacto directo' }),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { bg: 'background', padY: 'md', shadow: 'soft' } }),

      // Pie sanitario: datos de centro autorizado y horario, que es lo que hay
      // que poder comprobar antes de pedir cita.
      // Pie a dos columnas: a la izquierda lo que hay que comprobar de un centro
      // sanitario —dirección, teléfono, número de autorización— y a la derecha el
      // horario, que es lo segundo que se mira antes de llamar.
      footer: section('footer', [
        container([
          columns('50-50', [
            column([
              h(3, 'Vall Fisioterapia'),
              p('Avenida del Reino 14, bajo\n46011 Valencia\n963 000 000 · hola@vallfisio.es', { style: { size: 'sm', leading: 170 } }),
              p('Centro sanitario autorizado nº 46-C-04821', { style: { size: 'xs', leading: 170 } }),
            ], { gap: 'xs' }),
            column([
              badge('HORARIO', { style: { size: 'xs', upper: true, tracking: 5 } }),
              p('Lunes a viernes · 8:00 a 14:00 y 16:00 a 20:30\nSábados con cita previa', { style: { size: 'sm', leading: 170 } }),
              row([
                link('Qué tratamos', to('tratamientos')),
                link('Primera visita', to('primera-visita')),
                link('El equipo', to('equipo')),
              ], { gap: 'md', wrap: true }),
            ], { gap: 'xs' }),
          ], { mobile: 'stack' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#e3eff2', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Qué tratan y cómo trabajan.',
        home: true,
        sections: ({ section, container, columns, column, stack, grid, card, h, p, badge, actions, button, list, quote, to }) => [
          // Rótulo arriba y dos columnas debajo: la promesa clínica y lo que la
          // sostiene. En salud, lo segundo es lo que decide.
          section('hero', [
            container([
              badge('FISIOTERAPIA BASADA EN EVIDENCIA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
              columns('60-40', [
                column([
                  h(1, 'Sesiones de cuarenta y cinco minutos, siempre con el mismo fisio', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                  p('Nadie te pasa a una máquina mientras el fisioterapeuta atiende a otro. La sesión entera es contigo, y la mitad suele ser ejercicio supervisado, que es lo que de verdad hace que no vuelvas dentro de seis meses.', { style: { size: 'lg', leading: 175 } }),
                  actions([
                    button('Pedir cita', to('primera-visita'), 'primary'),
                    button('Qué tratamos', to('tratamientos'), 'secondary'),
                  ]),
                ], { gap: 'md' }),
                column([
                  badge('LO QUE NO HACEMOS', { style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  list([
                    'Bonos de diez sesiones por adelantado',
                    'Máquinas sin supervisión',
                    'Diagnósticos por teléfono',
                    'Tratar lo que hay que derivar',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { align: 'start', mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { style: { padY: '2xl' } }),

          section('areas', [
            container([
              h(2, 'Tres áreas', { style: { size: '3xl', weight: 'bold', tracking: -2, marginY: 'lg' } }),
              grid([
                card([
                  badge('LO MÁS FRECUENTE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Dolor de espalda y cuello', { role: 'title' }),
                  p('Seis de cada diez pacientes vienen por esto. Valoración, tratamiento manual y un plan de ejercicio que se hace en casa.', { role: 'body', style: { leading: 170 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('DEPORTE', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Lesiones y vuelta a la actividad', { role: 'title' }),
                  p('Con criterios objetivos de alta, no con sensaciones. Trabajamos con dos clubes de la ciudad.', { role: 'body', style: { leading: 170 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
                card([
                  badge('POSTOPERATORIO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'primary' } }),
                  h(3, 'Rehabilitación tras cirugía', { role: 'title' }),
                  p('Coordinada con tu traumatólogo y siguiendo su protocolo, no uno paralelo.', { role: 'body', style: { leading: 170 } }),
                ], { style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg', shadow: 'soft' } }),
              ], { columns: { mobile: 1, tablet: 3, desktop: 3 }, gap: 'md' }),
            ], { width: 'contained' }),
          ], { name: 'Áreas', style: { padY: '2xl' } }),

          section('evidence', [
            container([
              stack([
                h(2, 'Cuándo te vamos a derivar', { style: { size: '2xl', weight: 'bold' } }),
                p('Si en la valoración aparecen señales que no corresponden a fisioterapia —pérdida de fuerza progresiva, dolor nocturno que no cede, fiebre asociada— te lo decimos y te mandamos al médico ese mismo día. Pasa en aproximadamente uno de cada veinte pacientes nuevos y es parte del trabajo, no un fracaso.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Derivación', style: { bg: '#e3eff2', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Me dieron el alta a las cinco sesiones y me explicaron qué ejercicios seguir. En otro sitio me habían vendido un bono de veinte.', 'Paciente, marzo de 2025', { style: { size: 'xl', italic: true, leading: 165, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'tratamientos',
        title: 'Qué tratamos',
        slug: '/que-tratamos',
        purpose: 'Motivos de consulta habituales.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('MOTIVOS DE CONSULTA', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Qué tratamos', { style: { size: '4xl', weight: 'bold', tracking: -2 } }),
                p('Y con qué expectativa razonable de mejora en cada caso.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de tratamientos', style: { padY: '2xl' } }),

          section('conditions', [
            container([
              collection('grid', [
                card([
                  badge('COLUMNA · 4-8 SESIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Lumbalgia inespecífica', { role: 'title' }),
                  p('El motivo más frecuente. La mayoría mejora en seis semanas con tratamiento y ejercicio.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['columna'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('COLUMNA · 6-10 SESIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Cervicalgia y cefalea tensional', { role: 'title' }),
                  p('Muy asociada al puesto de trabajo. Revisamos también cómo te sientas.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['columna'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('HOMBRO · 8-12 SESIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Tendinopatía del manguito', { role: 'title' }),
                  p('Requiere constancia con el ejercicio. Los resultados llegan sobre la sexta semana.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['extremidades'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('RODILLA · 10-16 SESIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Dolor femoropatelar', { role: 'title' }),
                  p('Típico en corredores. Se trabaja cadera y control del gesto, no sólo la rodilla.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['deporte'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('TOBILLO · 6-10 SESIONES', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Esguince lateral', { role: 'title' }),
                  p('Con criterios objetivos antes del alta deportiva, para que no se repita.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['deporte'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
                card([
                  badge('POSTQUIRÚRGICO · SEGÚN PROTOCOLO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'primary' } }),
                  h(3, 'Ligamento cruzado anterior', { role: 'title' }),
                  p('De seis a nueve meses, coordinado con el cirujano desde la primera semana.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { categories: ['extremidades'], style: { bg: 'background', padY: 'lg', padX: 'lg', radius: 'lg' } }),
              ], {
                columns: 3,
                filters: {
                  mode: 'tabs',
                  allLabel: 'Todo',
                  search: true,
                  categories: [
                    { id: 'columna', label: 'Columna' },
                    { id: 'extremidades', label: 'Extremidades' },
                    { id: 'deporte', label: 'Deporte' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Motivos de consulta', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'primera-visita',
        title: 'Primera visita',
        slug: '/primera-visita',
        purpose: 'Qué pasa, qué cuesta y cómo pedir cita.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('60 MINUTOS · 55 €', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Qué pasa en la primera visita', { style: { size: '4xl', weight: 'bold', align: 'center', leading: 100, tracking: -2 } }),
                p('Las siguientes son de 45 minutos y cuestan 45 €. No vendemos bonos por adelantado.', { style: { align: 'center', size: 'lg', leading: 175 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de primera visita', style: { padY: '2xl' } }),

          section('visit', [
            container([
              timeline([
                milestone('Entrevista', [p('Qué te pasa, desde cuándo, qué lo empeora y qué has probado ya. Quince minutos largos.', { style: { leading: 175 } })], { eyebrow: '15 MIN' }),
                milestone('Exploración física', [p('Movilidad, fuerza y pruebas específicas. Aquí es donde se decide si esto es cosa nuestra.', { style: { leading: 175 } })], { eyebrow: '20 MIN' }),
                milestone('Tratamiento', [p('Se empieza el mismo día. Terapia manual y las primeras pautas de ejercicio.', { style: { leading: 175 } })], { eyebrow: '20 MIN' }),
                milestone('Plan y expectativas', [p('Cuántas sesiones estimamos, qué vas a hacer en casa y cuándo deberías notar cambios.', { style: { leading: 175 } })], { eyebrow: '5 MIN' }),
              ], { variant: 'steps' }),
            ], { width: 'contained' }),
          ], { name: 'La visita paso a paso', style: { padY: 'xl' } }),

          section('bring', [
            container([
              stack([
                h(2, 'Qué traer', { style: { size: '2xl', weight: 'bold' } }),
                list([
                  'Ropa cómoda o pantalón corto, según la zona.',
                  'Informes o pruebas de imagen si las tienes, aunque sean antiguas.',
                  'La lista de medicación que tomas.',
                  'Nada más. No hace falta volante ni derivación.',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Qué traer', style: { padY: 'xl' } }),

          section('booking', [
            container([
              stack([
                h(2, 'Pedir cita', { style: { size: '2xl', weight: 'bold' } }),
                p('Te llamamos el mismo día para confirmar hora. Si es urgente, mejor por teléfono.', {}),
                form([
                  { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email' },
                  { name: 'motivo', label: 'Qué te ocurre y desde cuándo', kind: 'textarea', required: true },
                ], 'Pedir cita'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Cita', style: { bg: '#e3eff2', padY: '2xl' } }),
        ],
      },
      {
        key: 'equipo',
        title: 'El equipo',
        slug: '/el-equipo',
        purpose: 'Quién trata y con qué formación.',
        sections: ({ section, container, columns, column, stack, row, stat, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO FISIOTERAPEUTAS COLEGIADOS', { style: { size: 'xs', upper: true, tracking: 8, color: 'primary' } }),
                h(1, 'Quién te va a tratar', { style: { size: '4xl', weight: 'bold', leading: 100, tracking: -2 } }),
                p('Siempre el mismo durante todo el proceso. Si tu fisio está de vacaciones, se te avisa antes de reservar.', { style: { size: 'lg', leading: 175 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de equipo', style: { padY: '2xl' } }),

          section('numbers', [
            container([
              row([
                stat('45 min', 'por sesión'),
                stat('4', 'fisioterapeutas'),
                stat('1 de cada 20', 'pacientes derivados'),
                stat('14', 'años abiertos'),
              ], { justify: 'between', wrap: true }),
            ], { width: 'contained' }),
          ], { name: 'Cifras', style: { bg: 'primary', color: 'on-primary', padY: 'xl' } }),

          section('people', [
            container([
              columns('50-50', [
                column([
                  h(2, 'Nuria Vall · col. 2.847', { style: { size: 'xl', weight: 'bold' } }),
                  p('Fundadora. Especialista en columna y dolor persistente. Máster en fisioterapia musculoesquelética por la Universidad de Valencia y docente en el mismo máster desde 2019.', { style: { leading: 175, size: 'sm' } }),
                ], { gap: 'xs' }),
                column([
                  h(2, 'Andrés Beltrán · col. 3.921', { style: { size: 'xl', weight: 'bold' } }),
                  p('Deporte y readaptación. Trabaja con dos clubes de la ciudad y lleva la mayoría de postoperatorios de rodilla del centro.', { style: { leading: 175, size: 'sm' } }),
                ], { gap: 'xs' }),
              ], { mobile: 'stack' }),
            ], { width: 'contained' }),
          ], { name: 'Fisioterapeutas', style: { padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'bienestar',
    industry: ['fisioterapia', 'salud', 'clínica', 'rehabilitación'],
    styleTags: ['minimal', 'luminoso', 'geometrico'],
    interactionTags: ['filtros', 'formulario', 'linea-de-tiempo', 'contadores'],
    description: 'Clínica de fisioterapia con motivos de consulta filtrables y número estimado de sesiones, primera visita explicada minuto a minuto y política de derivación. Para sanidad privada que compite por criterio y no por bonos.',
    shortDescription: 'Clínica de fisioterapia con criterio clínico.',
    colorMode: 'light',
    complexity: 'professional',
    interactionLevel: 'calm',
    isNew: true,
    themePresetId: 'bento',
  },
);

// ── 3. Termas de Ordal ──────────────────────────────────────────────────────
//
// Balneario con estancias. Se vende una estancia completa con su precio, así
// que la estructura es la de un alojamiento: circuito, programas y reserva.

const termasDeOrdal = defineTemplate(
  {
    id: 'termas-ordal',
    name: 'Termas de Ordal',
    templateId: 'spatial',
    theme: {
      primary: '#155e75', secondary: '#b45309', background: '#0f1c22', text: '#e6edf0',
      font: 'Georgia', headingFont: 'Georgia', bodyFont: 'Manrope',
      scale: 1.12, radius: 20, buttonStyle: 'pill', shadow: 'soft',
      spacing: 'airy', containerWidth: 'full', surface: 'glass', border: 'hairline',
    },
    seo: { title: 'Termas de Ordal · Balneario y estancias', description: 'Aguas termales, circuito de contrastes y estancias de dos y tres noches.' },
    shell: ({ section, container, row, stack, h, p, badge, link, button, actions, to }) => ({
      // Cabecera espaciada y centrada: el balneario se vende por atmósfera y la
      // barra tiene que estorbar lo mínimo.
      header: section('header', [
        container([
          stack([
            h(2, 'TERMAS DE ORDAL', { style: { size: 'xl', weight: 'regular', tracking: 10, align: 'center' } }),
            row([
              link('El circuito', to('circuito')),
              link('Estancias', to('estancias')),
              link('Reservar', to('reservar')),
            ], { gap: 'xl', justify: 'center', align: 'center', name: 'Navegación' }),
          ], { gap: 'sm', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Cabecera', style: { padY: 'lg', border: 'hairline' } }),

      footer: section('footer', [
        container([
          stack([
            h(3, 'Reservas', { style: { size: '2xl', weight: 'regular', align: 'center' } }),
            p('+34 938 000 000 · reservas@termasordal.com', { style: { size: 'lg', align: 'center' } }),
            p('Carretera de Ordal, km 4\n08739 Subirats, Barcelona', { style: { size: 'sm', align: 'center', leading: 175 } }),
            row([
              link('El circuito termal', to('circuito')),
              link('Estancias y precios', to('estancias')),
              link('Cómo llegar', to('reservar')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('© 2026 Termas de Ordal · Agua mineromedicinal declarada de utilidad pública', { style: { size: 'xs', align: 'center' } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'contained' }),
      ], { name: 'Pie', style: { bg: '#0a1418', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'La atmósfera y la estancia tipo.',
        home: true,
        sections: ({ section, container, stack, collection, card, h, p, badge, actions, button, quote, list, to }) => [
          // Hero envolvente con la colección de estancias dentro: quien mira un
          // balneario quiere saber qué incluye y cuánto cuesta pasar la noche.
          section('hero', [
            container([
              stack([
                badge('AGUAS TERMALES DESDE 1874', { style: { size: 'xs', upper: true, tracking: 12, color: 'secondary' } }),
                h(1, 'Cuarenta y dos grados a la salida de la roca', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -1 } }),
                p('El agua sale a 42° y llega a los vasos sin calentarse ni tratarse. Es la razón de que esto exista aquí desde hace siglo y medio y de que no se pueda copiar en una ciudad.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'md', align: 'center' }),
              collection('horizontal', [
                card([
                  badge('DESDE 168 € / PERSONA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Una noche', { role: 'title', style: { size: 'xl' } }),
                  p('Habitación, cena, desayuno y dos accesos al circuito termal.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('DESDE 310 € / PERSONA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Dos noches', { role: 'title', style: { size: 'xl' } }),
                  p('Lo mismo más un tratamiento de cincuenta minutos a elegir.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('DESDE 46 € / PERSONA', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Sólo circuito', { role: 'title', style: { size: 'xl' } }),
                  p('Dos horas de acceso, sin alojamiento. Con reserva previa.', { role: 'body', style: { size: 'sm', leading: 170 } }),
                ], { style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
              ], { style: { marginY: 'xl' } }),
            ], { width: 'contained' }),
          ], { style: { gradient: { from: '#0f1c22', to: '#1b3540', angle: 165 }, padY: '2xl' } }),

          section('water', [
            container([
              stack([
                h(2, 'De dónde sale el agua', { style: { size: '3xl', weight: 'regular', tracking: -1 } }),
                p('El manantial brota a 380 metros de profundidad y tarda unos cuarenta años en recorrer la roca caliza desde que fue lluvia. Ese recorrido es el que le da la mineralización sulfatada cálcica que se declaró de utilidad pública en 1891.', { style: { size: 'lg', leading: 185 } }),
                list([
                  'Temperatura de surgencia: 42°',
                  'Mineralización: sulfatada cálcica',
                  'Caudal: 1,4 litros por segundo',
                  'Sin cloración ni recalentamiento',
                ], { style: { leading: 195 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'El agua', style: { padY: '2xl' } }),

          section('honest', [
            container([
              stack([
                h(2, 'Qué es y qué no es', { style: { size: '2xl', weight: 'regular' } }),
                p('Esto es un balneario, no un centro médico. El agua termal ayuda a relajar la musculatura y sienta bien, y hay estudios que respaldan su efecto sobre el dolor musculoesquelético leve. No trata enfermedades, no sustituye a ningún tratamiento y si tienes una patología cardiaca o estás embarazada conviene que preguntes a tu médico antes de venir.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Advertencia', style: { bg: '#16262d', padY: '2xl' } }),

          section('voice', [
            container([
              quote('Llegamos un viernes con el coche lleno de trabajo pendiente y el sábado a mediodía ya no me acordaba de nada.', 'Huésped, noviembre de 2025', { style: { size: 'xl', italic: true, leading: 175, align: 'center' } }),
            ], { width: 'contained' }),
          ], { name: 'Testimonio', style: { padY: '2xl' } }),
        ],
      },
      {
        key: 'circuito',
        title: 'El circuito',
        slug: '/el-circuito',
        purpose: 'Qué incluye el recorrido termal.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('DOS HORAS · SIETE ESPACIOS', { style: { size: 'xs', upper: true, tracking: 12, color: 'secondary' } }),
                h(1, 'El circuito de contrastes', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -1 } }),
                p('Está pensado para hacerse en este orden. Se puede saltar cualquier paso, pero el frío después del calor es el que hace el efecto.', { style: { size: 'lg', leading: 180 } }),
              ], { gap: 'sm' }),
            ], { width: 'contained' }),
          ], { name: 'Portada del circuito', style: { padY: '2xl' } }),

          section('route', [
            container([
              timeline([
                milestone('Ducha y vaso templado', [p('Treinta y seis grados, diez minutos, para que el cuerpo entre en temperatura sin sobresaltos.', { style: { leading: 180 } })], { eyebrow: '01' }),
                milestone('Vaso termal grande', [p('Cuarenta grados, con chorros cervicales y camas de burbujas. Es donde más tiempo pasa la gente.', { style: { leading: 180 } })], { eyebrow: '02' }),
                milestone('Baño de vapor', [p('Cuarenta y cinco grados y humedad saturada, con eucalipto. Diez minutos como mucho.', { style: { leading: 180 } })], { eyebrow: '03' }),
                milestone('Pozo frío', [p('Doce grados. Treinta segundos bastan y son los que hacen que todo lo anterior funcione.', { style: { leading: 180 } })], { eyebrow: '04' }),
                milestone('Sauna finlandesa', [p('Ochenta y cinco grados en seco. La única parte del circuito sin agua termal.', { style: { leading: 180 } })], { eyebrow: '05' }),
                milestone('Sala de reposo', [p('Veinte minutos tumbado, en silencio y con infusión. No es opcional: es la mitad del efecto.', { style: { leading: 180 } })], { eyebrow: '06' }),
              ], { variant: 'vertical' }),
            ], { width: 'contained' }),
          ], { name: 'El recorrido', style: { padY: 'xl' } }),

          section('rules', [
            container([
              stack([
                h(2, 'Normas del circuito', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Silencio en todos los espacios. Es la norma que más agradecen los huéspedes.',
                  'Sin teléfonos ni cámaras dentro del recinto termal.',
                  'Chanclas y gorro obligatorios; se prestan sin coste.',
                  'Mayores de 16 años. No es un espacio para niños.',
                ], { style: { leading: 200 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Normas', style: { bg: '#16262d', padY: '2xl' } }),
        ],
      },
      {
        key: 'estancias',
        title: 'Estancias',
        slug: '/estancias',
        purpose: 'Programas con precio y qué incluyen.',
        sections: ({ section, container, stack, collection, card, h, p, badge, accordion, accordionItem }) => [
          section('hero', [
            container([
              stack([
                badge('CUATRO PROGRAMAS', { style: { size: 'xs', upper: true, tracking: 12, color: 'secondary' } }),
                h(1, 'Estancias', { style: { size: '4xl', weight: 'regular', align: 'center', tracking: -1 } }),
                p('Todos los precios son por persona en habitación doble e incluyen impuestos.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de estancias', style: { padY: '2xl' } }),

          section('programs', [
            container([
              collection('featured', [
                card([
                  badge('DOS NOCHES · DESDE 310 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Estancia termal completa', { role: 'title', style: { size: '2xl' } }),
                  p('Dos noches en habitación doble, media pensión con cena de tres platos, cuatro accesos al circuito y un tratamiento de cincuenta minutos por persona a elegir entre masaje, envoltura o baño de burbujas. Es la que reserva ocho de cada diez huéspedes y la que recomendamos si es tu primera vez.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['alojamiento'], style: { padY: 'xl', padX: 'xl', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('UNA NOCHE · DESDE 168 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Escapada corta', { role: 'title' }),
                  p('Cena, desayuno y dos accesos al circuito. Sin tratamiento.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['alojamiento'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('TRES NOCHES · DESDE 460 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Programa de descanso', { role: 'title' }),
                  p('Con tres tratamientos y una sesión de estiramientos guiados cada mañana.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['alojamiento'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
                card([
                  badge('SIN NOCHE · DESDE 46 €', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 6, color: 'secondary' } }),
                  h(3, 'Sólo circuito', { role: 'title' }),
                  p('Dos horas con reserva previa. De lunes a jueves hay más sitio.', { role: 'body', style: { leading: 175 } }),
                ], { categories: ['dia'], style: { padY: 'lg', padX: 'lg', radius: 'lg', border: 'hairline' } }),
              ], {
                featuredCount: 1,
                filters: {
                  mode: 'chips',
                  allLabel: 'Todas',
                  categories: [
                    { id: 'alojamiento', label: 'Con alojamiento' },
                    { id: 'dia', label: 'Sin alojamiento' },
                  ],
                },
              }),
            ], { width: 'wide' }),
          ], { name: 'Programas', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Antes de reservar', { style: { size: '2xl', weight: 'regular', marginY: 'md' } }),
              accordion([
                accordionItem('¿Se puede ir sin dormir?', [p('Sí, con el acceso de dos horas y reservando antes. En fin de semana suele agotarse con una semana de antelación.', { style: { leading: 180 } })]),
                accordionItem('¿Hay contraindicaciones?', [p('El calor intenso no está indicado en embarazo, patología cardiaca descompensada, hipertensión no controlada ni procesos infecciosos. Ante la duda, pregunta a tu médico.', { style: { leading: 180 } })]),
                accordionItem('¿Cuál es la política de cancelación?', [p('Gratuita hasta 72 horas antes. Después se retiene el 50 %, y el mismo día el importe completo.', { style: { leading: 180 } })]),
              ], { icon: 'chevron' }),
            ], { width: 'contained' }),
          ], { name: 'Dudas', style: { bg: '#16262d', padY: 'xl' } }),
        ],
      },
      {
        key: 'reservar',
        title: 'Reservar',
        slug: '/reservar',
        purpose: 'Solicitud de reserva y cómo llegar.',
        sections: ({ section, container, columns, column, stack, h, p, badge, form, list }) => [
          section('hero', [
            container([
              stack([
                badge('A 40 MINUTOS DE BARCELONA', { style: { size: 'xs', upper: true, tracking: 12, color: 'secondary' } }),
                h(1, 'Reservar', { style: { size: '4xl', weight: 'regular', align: 'center', tracking: -1 } }),
                p('Confirmamos en menos de 24 horas con la disponibilidad real y el precio cerrado.', { style: { align: 'center', size: 'lg', leading: 180 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'contained' }),
          ], { name: 'Portada de reserva', style: { padY: '2xl' } }),

          section('request', [
            container([
              columns('60-40', [
                column([
                  h(2, 'Solicitud', { style: { size: '2xl', weight: 'regular' } }),
                  form([
                    { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true },
                    { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                    { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true },
                    { name: 'estancia', label: 'Qué programa, qué fechas y cuántas personas', kind: 'textarea', required: true },
                  ], 'Solicitar reserva'),
                ], { gap: 'md' }),
                column([
                  h(2, 'Cómo llegar', { style: { size: '2xl', weight: 'regular' } }),
                  list([
                    'En coche: AP-7 salida 27, luego 6 km por la BV-2429.',
                    'Aparcamiento propio gratuito.',
                    'En tren: R4 hasta Sant Sadurní y taxi de 12 minutos.',
                    'Recogida en estación con reserva de dos noches o más.',
                  ], { style: { leading: 195, size: 'sm' } }),
                ], { gap: 'sm' }),
              ], { mobile: 'stack' }),
            ], { width: 'wide' }),
          ], { name: 'Reserva y acceso', style: { bg: '#16262d', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'bienestar',
    industry: ['balneario', 'spa', 'turismo', 'termal'],
    styleTags: ['oscuro', 'organico', 'editorial'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Balneario con estancias que se venden con precio cerrado, circuito termal explicado paso a paso y advertencias de contraindicaciones. Para alojamientos donde la atmósfera vende pero el precio decide.',
    shortDescription: 'Balneario con circuito termal y estancias.',
    colorMode: 'dark',
    complexity: 'immersive',
    interactionLevel: 'immersive',
    featured: true,
    themePresetId: 'spatial',
  },
);

// ── 4. Consulta Meridiano ───────────────────────────────────────────────────
//
// Consulta de psicología. Es el caso donde la confianza se gana explicando el
// método y los límites. Hero con el formulario de primera consulta dentro.

const consultaMeridiano = defineTemplate(
  {
    id: 'consulta-meridiano',
    name: 'Meridiano',
    templateId: 'minimal',
    theme: {
      primary: '#7c5e3b', secondary: '#4a6670', background: '#fdfcfa', text: '#2a2520',
      font: 'Manrope', headingFont: 'Georgia', bodyFont: 'Manrope',
      scale: 1.06, radius: 16, buttonStyle: 'rounded', shadow: 'none',
      spacing: 'airy', containerWidth: 'narrow', surface: 'flat', border: 'hairline',
    },
    seo: { title: 'Meridiano · Consulta de psicología', description: 'Psicología clínica para adultos. Terapia con método explicado y sin permanencia.' },
    shell: ({ section, container, row, stack, h, p, badge, link, to }) => ({
      // Cabecera discreta: quien busca terapia no quiere una web que le grite.
      header: section('header', [
        container([
          row([
            stack([
              h(2, 'Meridiano', { style: { size: 'xl', weight: 'regular' } }),
              badge('PSICOLOGÍA CLÍNICA · COL. M-24.118', { style: { size: 'xs', upper: true, tracking: 4, color: 'secondary' } }),
            ], { gap: 'none' }),
            row([
              link('Cómo trabajo', to('metodo')),
              link('Qué consulto', to('motivos')),
              link('Primera cita', to('primera-cita')),
            ], { gap: 'md', align: 'center', name: 'Navegación' }),
          ], { justify: 'between', align: 'center', wrap: true }),
        ], { width: 'narrow' }),
      ], { name: 'Cabecera', style: { padY: 'lg' } }),

      footer: section('footer', [
        container([
          stack([
            p('Consulta Meridiano · Psicología clínica', { style: { size: 'sm', weight: 'semibold', align: 'center' } }),
            p('Calle Fuencarral 78, 3º\n28004 Madrid · También en vídeo\nhola@meridiano.psi · 910 000 000', { style: { size: 'sm', align: 'center', leading: 175 } }),
            row([
              link('Cómo trabajo', to('metodo')),
              link('Motivos de consulta', to('motivos')),
              link('Pedir primera cita', to('primera-cita')),
            ], { gap: 'lg', justify: 'center', wrap: true }),
            p('Si estás en crisis y necesitas ayuda inmediata, llama al 024 (atención a la conducta suicida) o al 112.', { style: { size: 'xs', align: 'center', leading: 175 } }),
          ], { gap: 'md', align: 'center' }),
        ], { width: 'narrow' }),
      ], { name: 'Pie', style: { bg: '#f2eee7', padY: '2xl' } }),
    }),
    pages: [
      {
        key: 'inicio',
        title: 'Inicio',
        slug: '/',
        purpose: 'Bajar la barrera de la primera cita.',
        home: true,
        sections: ({ section, container, stack, h, p, badge, form, list, quote }) => [
          // El formulario va en el hero porque pedir la primera cita es el paso
          // que más cuesta, y obligar a navegar tres páginas para encontrarlo es
          // exactamente la barrera que hay que quitar.
          section('hero', [
            container([
              stack([
                badge('PSICOLOGÍA PARA ADULTOS · MADRID Y EN VÍDEO', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Pedir la primera cita es lo que más cuesta', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Por eso está aquí y no escondida. La primera consulta dura una hora, cuesta 70 € y sirve para saber si puedo ayudarte y si te sientes cómoda conmigo. Si la respuesta es que no, te digo a quién acudir.', { style: { size: 'lg', leading: 185 } }),
                form([
                  { name: 'nombre', label: 'Cómo quieres que te llame', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'motivo', label: 'Qué te trae por aquí (sólo si te apetece contarlo ahora)', kind: 'textarea' },
                ], 'Pedir primera cita'),
                p('Contesto en menos de 48 horas. Lo que escribas aquí es confidencial.', { style: { size: 'sm' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { style: { padY: '2xl' } }),

          section('honest', [
            container([
              stack([
                h(2, 'Lo que puedo y lo que no', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Trabajo con ansiedad, estado de ánimo, duelo y momentos de cambio vital.',
                  'No trato adicciones ni trastornos de conducta alimentaria: hay compañeras que lo hacen mucho mejor y te derivo.',
                  'No receto. Si hace falta medicación, se coordina con tu médico o con psiquiatría.',
                  'No hago informes periciales ni evaluaciones para procesos judiciales.',
                ], { style: { leading: 200, size: 'lg' } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Alcance', style: { bg: '#f2eee7', padY: '2xl' } }),

          section('expectation', [
            container([
              stack([
                h(2, 'Cuánto dura esto', { style: { size: '2xl', weight: 'regular' } }),
                p('No lo sé el primer día, y quien te dé un número exacto en la primera sesión te está vendiendo algo. Lo que sí hago es revisarlo contigo cada ocho sesiones: qué ha cambiado, qué no y si tiene sentido seguir. La mayoría de procesos que llevo duran entre cuatro meses y un año, con sesiones semanales al principio y más espaciadas después.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Expectativas', style: { padY: '2xl' } }),

          section('voice', [
            container([
              quote('En la primera sesión me dijo que lo que yo contaba encajaba con algo que ella no trataba, y me pasó dos nombres. Acabé volviendo un año después por otra cosa.', 'Consultante, 2024', { style: { size: 'xl', italic: true, leading: 175 } }),
            ], { width: 'narrow' }),
          ], { name: 'Testimonio', style: { bg: '#f2eee7', padY: '2xl' } }),
        ],
      },
      {
        key: 'metodo',
        title: 'Cómo trabajo',
        slug: '/como-trabajo',
        purpose: 'Enfoque, encuadre y confidencialidad.',
        sections: ({ section, container, stack, accordion, accordionItem, h, p, badge, list }) => [
          section('hero', [
            container([
              stack([
                badge('TERAPIA CONTEXTUAL', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Cómo trabajo', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('Trabajo desde terapias contextuales, sobre todo aceptación y compromiso. En la práctica significa que no vamos a intentar que dejes de sentir lo que sientes, sino que eso pese menos en lo que haces.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'sm' }),
            ], { width: 'narrow' }),
          ], { name: 'Portada del método', style: { padY: '2xl' } }),

          section('setting', [
            container([
              stack([
                h(2, 'El encuadre', { style: { size: '2xl', weight: 'regular' } }),
                list([
                  'Sesiones de 50 minutos, 70 € cada una.',
                  'Semanales al principio; se espacian cuando tiene sentido.',
                  'Sin bonos, sin paquetes y sin permanencia.',
                  'Cancelación gratuita hasta 24 horas antes.',
                  'Presencial en Fuencarral o por vídeo, como prefieras.',
                ], { style: { leading: 200 } }),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Encuadre', style: { padY: 'xl' } }),

          section('faq', [
            container([
              h(2, 'Dudas frecuentes', { style: { size: '2xl', weight: 'regular', marginY: 'md' } }),
              accordion([
                accordionItem('¿Es confidencial de verdad?', [p('Sí. El secreto profesional sólo se rompe si hay riesgo grave e inminente para tu vida o la de otra persona, y si llegara ese caso te lo diría antes de hacerlo.', { style: { leading: 185 } })]),
                accordionItem('¿Funciona la terapia por vídeo?', [p('La evidencia dice que igual de bien que la presencial para la mayoría de motivos. Lo que necesitas es un sitio donde puedas hablar sin que te oigan.', { style: { leading: 185 } })]),
                accordionItem('¿Y si no conecto contigo?', [p('Pasa y no es un fracaso de nadie. La relación terapéutica es el mejor predictor de que esto funcione, así que si no la hay, lo hablamos y te doy otros nombres.', { style: { leading: 185 } })]),
                accordionItem('¿Puedo parar cuando quiera?', [p('Sí, en cualquier momento y sin dar explicaciones. Te agradecería una última sesión para cerrar, pero no es obligatoria.', { style: { leading: 185 } })]),
              ], { multiple: true, firstOpen: true, icon: 'plus' }),
            ], { width: 'narrow' }),
          ], { name: 'Dudas', style: { bg: '#f2eee7', padY: 'xl' } }),
        ],
      },
      {
        key: 'motivos',
        title: 'Qué consulto',
        slug: '/motivos-de-consulta',
        purpose: 'En qué puede ayudar la terapia.',
        sections: ({ section, container, stack, collection, card, h, p, badge }) => [
          section('hero', [
            container([
              stack([
                badge('MOTIVOS HABITUALES', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Con qué llega la gente', { style: { size: '4xl', weight: 'regular', leading: 105, tracking: -2 } }),
                p('No hace falta que lo tuyo esté en esta lista ni que sepas ponerle nombre.', { style: { size: 'lg', leading: 185 } }),
              ], { gap: 'sm' }),
            ], { width: 'narrow' }),
          ], { name: 'Portada de motivos', style: { padY: '2xl' } }),

          section('reasons', [
            container([
              collection('list', [
                card([
                  badge('ANSIEDAD', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Preocupación que no se apaga', { role: 'title', style: { size: 'lg' } }),
                  p('Anticipación constante, dificultad para dormir y la sensación de estar siempre en guardia.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['ansiedad'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('ANSIEDAD', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Ataques de pánico', { role: 'title', style: { size: 'lg' } }),
                  p('Episodios intensos y el miedo a que vuelvan, que suele acabar limitando más que los episodios.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['ansiedad'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('ÁNIMO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Apatía y desconexión', { role: 'title', style: { size: 'lg' } }),
                  p('Cuando lo que antes importaba deja de hacerlo y cuesta identificar por qué.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['animo'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('DUELO', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Pérdidas', { role: 'title', style: { size: 'lg' } }),
                  p('De una persona, de una relación o de una etapa. El duelo no es un problema a resolver sino un proceso a acompañar.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['duelo'], style: { padY: 'md', border: 'hairline' } }),
                card([
                  badge('CAMBIO VITAL', { role: 'eyebrow', style: { size: 'xs', upper: true, tracking: 5, color: 'secondary' } }),
                  h(3, 'Decisiones grandes', { role: 'title', style: { size: 'lg' } }),
                  p('Maternidad, ruptura, cambio de trabajo o de ciudad. Momentos donde lo que servía deja de servir.', { role: 'body', style: { leading: 180 } }),
                ], { categories: ['cambio'], style: { padY: 'md', border: 'hairline' } }),
              ], {
                filters: {
                  mode: 'chips',
                  allLabel: 'Todos',
                  categories: [
                    { id: 'ansiedad', label: 'Ansiedad' },
                    { id: 'animo', label: 'Estado de ánimo' },
                    { id: 'duelo', label: 'Duelo' },
                    { id: 'cambio', label: 'Cambio vital' },
                  ],
                },
              }),
            ], { width: 'narrow' }),
          ], { name: 'Motivos', style: { padY: 'xl' } }),
        ],
      },
      {
        key: 'primera-cita',
        title: 'Primera cita',
        slug: '/primera-cita',
        purpose: 'Qué pasa el primer día y cómo pedirla.',
        sections: ({ section, container, stack, timeline, milestone, h, p, badge, form }) => [
          section('hero', [
            container([
              stack([
                badge('UNA HORA · 70 €', { style: { size: 'xs', upper: true, tracking: 8, color: 'secondary' } }),
                h(1, 'Qué pasa el primer día', { style: { size: '4xl', weight: 'regular', align: 'center', leading: 105, tracking: -2 } }),
                p('No tienes que traer nada preparado ni saber explicar lo que te pasa.', { style: { align: 'center', size: 'lg', leading: 185 } }),
              ], { gap: 'sm', align: 'center' }),
            ], { width: 'narrow' }),
          ], { name: 'Portada de primera cita', style: { padY: '2xl' } }),

          section('first', [
            container([
              timeline([
                milestone('Me cuentas lo que quieras contar', [p('A tu ritmo. Si hay algo de lo que no quieres hablar todavía, se dice y ya está.', { style: { leading: 185 } })], { eyebrow: '30 MIN' }),
                milestone('Pregunto lo que necesito saber', [p('Historia, contexto, qué has probado antes y qué esperas de esto.', { style: { leading: 185 } })], { eyebrow: '15 MIN' }),
                milestone('Te digo qué veo', [p('Si creo que puedo ayudarte, cómo lo plantearía y con qué frecuencia. Si no, a quién acudir.', { style: { leading: 185 } })], { eyebrow: '15 MIN' }),
                milestone('Decides tú, sin prisa', [p('No hace falta que digas nada ese día. Puedes pensarlo y escribirme la semana siguiente.', { style: { leading: 185 } })], { eyebrow: 'DESPUÉS' }),
              ], { variant: 'vertical' }),
            ], { width: 'narrow' }),
          ], { name: 'La primera sesión', style: { padY: 'xl' } }),

          section('request', [
            container([
              stack([
                h(2, 'Pedir cita', { style: { size: '2xl', weight: 'regular' } }),
                form([
                  { name: 'nombre', label: 'Cómo quieres que te llame', kind: 'text', required: true },
                  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true },
                  { name: 'telefono', label: 'Teléfono, si prefieres que te llame', kind: 'tel' },
                  { name: 'motivo', label: 'Qué te trae por aquí', kind: 'textarea' },
                ], 'Pedir primera cita'),
              ], { gap: 'md' }),
            ], { width: 'narrow' }),
          ], { name: 'Solicitud', style: { bg: '#f2eee7', padY: '2xl' } }),
        ],
      },
    ],
  },
  {
    category: 'bienestar',
    industry: ['psicología', 'salud mental', 'terapia', 'consulta'],
    styleTags: ['minimal', 'calido', 'tipografico'],
    interactionTags: ['filtros', 'acordeon', 'formulario', 'linea-de-tiempo'],
    description: 'Consulta de psicología con el formulario de primera cita en el hero, límites del servicio declarados y primera sesión explicada. Para profesionales sanitarios donde pedir cita es la barrera principal.',
    shortDescription: 'Consulta de psicología con método explicado.',
    colorMode: 'light',
    complexity: 'essential',
    interactionLevel: 'calm',
    themePresetId: 'minimal',
  },
);

export const BIENESTAR_TEMPLATES: readonly TemplateManifest[] = [
  raizYoga, vallFisioterapia, termasDeOrdal, consultaMeridiano,
];
