import type { Site, Variable } from '../model/types';
import { newSite } from '../model/core';
import { page, box, type T } from './build';
import * as K from './kit';

/* Plantillas de negocio. Cada una es un sitio completo de varias páginas hecho con el kit
   de secciones: cabecera con menú móvil, portada, contenido, formulario y pie. Los textos
   vienen del catálogo de REDPOLL Studio (Brasa y Sal, Ámbar Perfumes, Forma Estudio…). */

export type Category = 'Restaurante' | 'Boutique' | 'Agencia' | 'Portafolio' | 'Bienestar' | 'Evento' | 'Producto digital';
interface Theme { bg: string; surface: string; ink: string; muted: string; accent: string; onAccent: string; display: string; body: string; radius: number }

function themed(name: string, t: Theme): Site {
  const s = newSite(name);
  s.tokens.colors = [
    { id: 'bg', name: 'Fondo', value: t.bg }, { id: 'surface', name: 'Superficie', value: t.surface },
    { id: 'ink', name: 'Tinta', value: t.ink }, { id: 'muted', name: 'Secundario', value: t.muted },
    { id: 'accent', name: 'Acento', value: t.accent }, { id: 'onAccent', name: 'Sobre acento', value: t.onAccent }
  ];
  s.tokens.fonts = [{ id: 'display', name: 'Títulos', family: t.display }, { id: 'body', name: 'Texto', family: t.body }];
  s.tokens.radius = t.radius;
  s.pages = [];
  return s;
}
/** En páginas interiores, los enlaces a anclas de la portada vuelven a la portada. */
const away = (links: K.Link[]) => links.map(l => (l.href.startsWith('#') && !l.href.startsWith('#/') ? { ...l, href: '#/inicio' } : l));
/** Página a partir de secciones del kit; recoge las variables que necesitan. */
function build(s: Site, name: string, slug: string, parts: K.KitResult[], seo?: { title: string; description: string }) {
  const vars: Variable[] = parts.flatMap(p => p.vars || []);
  for (const v of vars) if (!s.vars.some(x => x.name === v.name)) s.vars.push(v);
  const root: T = box({ minHeight: '100vh', background: 'token:bg', color: 'token:ink', fontFamily: 'token:body', padding: 0, gap: 0 }, parts.map(p => p.tree), { n: 'Página', p: { tag: 'main' } });
  s.pages.push(page(name, slug, root, seo ? { title: seo.title, description: seo.description } : {}));
}

function brasaYSal(): Site {
  const s = themed('Brasa y Sal', { bg: '#fbf3e7', surface: '#f1e4d0', ink: '#2a1a12', muted: '#6f5848', accent: '#b4321f', onAccent: '#ffffff', display: 'Fraunces Variable', body: 'Instrument Sans Variable', radius: 18 });
  const nav = [{ label: 'La carta', href: '#/carta' }, { label: 'La casa', href: '#/inicio' }, { label: 'Visítanos', href: '#contacto' }];
  const foot = () => K.footer('Brasa y Sal', 'Asador de encina desde 2011. Producto de temporada, fuego lento y mesa larga.', [
    { title: 'Visítanos', links: away([{ label: 'Calle del Horno 4, Valencia', href: '#contacto' }, { label: 'Martes a domingo', href: '#contacto' }]) },
    { title: 'Sitio', links: away(nav) }], '© 2026 Brasa y Sal');
  build(s, 'Inicio', 'inicio', [
    K.announce('Abrimos los lunes de diciembre para grupos', { label: 'Reservar', href: '#contacto' }),
    K.navbar('Brasa y Sal', nav, { label: 'Reservar mesa', href: '#contacto' }),
    K.heroSplit({ eyebrow: 'Asador de encina · desde 2011', title: 'Fuego lento, producto de aquí.', text: 'Cocinamos a la brasa lo que trae la huerta y la lonja cada mañana. Sin prisa y con la mesa puesta para compartir.', cta: { label: 'Reservar mesa', href: '#contacto' }, cta2: { label: 'Ver la carta', href: '#/carta' }, media: 'Corte a la parrilla con tomates asados' }),
    K.features({ eyebrow: 'La casa', title: 'Tres cosas que no cambiamos', items: [
      { icon: 'flame', title: 'Brasa de encina', text: 'Leña de encina seca durante un año. El humo justo, nunca el que tapa.' },
      { icon: 'leaf', title: 'Huerta cercana', text: 'Verdura de tres productores a menos de 40 km del comedor.' },
      { icon: 'star', title: 'Mesa larga', text: 'Platos al centro y raciones pensadas para compartir.' }] }),
    K.testimonials('Lo que dicen en la mesa', [
      { quote: 'El mejor arroz de leña que he probado fuera de casa de mi abuela.', name: 'Lucía M.', role: 'Clienta desde 2015' },
      { quote: 'Atención impecable con un grupo de doce. Volveremos.', name: 'Andrés P.', role: 'Cena de empresa' },
      { quote: 'Producto sincero y precios honestos.', name: 'Guía Comer Bien', role: 'Reseña 2026' }]),
    K.contact({ title: 'Reserva tu mesa', text: 'Para grupos de más de ocho personas te llamamos para confirmar el menú.', details: ['Calle del Horno 4, Valencia', '+34 960 000 000', 'Martes a domingo · 13:00–16:00 y 20:00–23:30'], listVar: 'reservas' }),
    foot()
  ], { title: 'Brasa y Sal · Asador de encina', description: 'Asador de encina con producto de temporada en Valencia.' });
  build(s, 'La carta', 'carta', [
    K.navbar('Brasa y Sal', away(nav), { label: 'Reservar mesa', href: '#/inicio' }),
    K.menuList('La carta', [
      { name: 'Entrantes y brasa', items: [{ name: 'Pimientos asados', text: 'Con ajo confitado y aceite de la Serranía', price: '9 €' }, { name: 'Alcachofas a la brasa', text: 'Sal en escamas y limón', price: '12 €' }, { name: 'Chuletón de vaca vieja', text: '1 kg, para dos', price: '58 €' }] },
      { name: 'Arroces', items: [{ name: 'Arroz de costilla y verduras', text: 'Mínimo dos personas, precio por persona', price: '17 €' }, { name: 'Arroz negro con sepia', price: '18 €' }, { name: 'Arroz del señoret', price: '19 €' }] }]),
    K.ctaBanner('¿Mesa para esta noche?', 'Te guardamos sitio si nos escribes antes de las 18:00.', { label: 'Reservar', href: '#/inicio' }),
    foot()
  ]);
  return s;
}

function ambar(): Site {
  const s = themed('Ámbar Perfumes', { bg: '#f7f3ee', surface: '#ece3d8', ink: '#1d1712', muted: '#6c6157', accent: '#9a5b2e', onAccent: '#ffffff', display: 'Cormorant Garamond Variable', body: 'Manrope Variable', radius: 6 });
  const nav = [{ label: 'Colección', href: '#coleccion' }, { label: 'Taller', href: '#/taller' }, { label: 'Contacto', href: '#contacto' }];
  build(s, 'Inicio', 'inicio', [
    K.announce('Envío gratuito en pedidos desde 60 €'),
    K.navbar('ÁMBAR', nav, { label: 'Comprar', href: '#coleccion' }),
    K.heroCentered({ eyebrow: 'Perfumería de autor', title: 'Aromas que recuerdan un lugar.', text: 'Siete fragancias destiladas en pequeños lotes, con resinas, cítricos y maderas de origen trazable.', cta: { label: 'Ver la colección', href: '#coleccion' }, cta2: { label: 'Visitar el taller', href: '#/taller' } }),
    K.anchor(K.carousel('La colección', [{ title: 'Ámbar Cítrico', text: 'Bergamota, neroli y un fondo de resina dorada.' }, { title: 'Ámbar Floral', text: 'Iris, rosa de mayo y almizcle limpio.' }, { title: 'Ámbar Madera', text: 'Cedro del Atlas, vetiver y tabaco rubio.' }, { title: 'Ámbar Resina', text: 'Benjuí, labdanum y vainilla de Tahití.' }]), 'coleccion'),
    K.pricing({ title: 'Formatos', text: 'Todas las fragancias en tres tamaños.', plans: [
      { name: 'Muestra', price: '9 €', period: '2 ml', features: ['Tres muestras a elegir', 'Descuento en tu primer frasco'], cta: 'Pedir muestras' },
      { name: 'Frasco', price: '68 €', period: '50 ml', features: ['Vidrio soplado reutilizable', 'Grabado gratuito'], cta: 'Comprar', featured: true },
      { name: 'Recarga', price: '49 €', period: '100 ml', features: ['Para tu frasco de siempre', 'Menos envase'], cta: 'Recargar' }] }),
    K.faq('Preguntas frecuentes', [{ q: '¿Cuánto dura en la piel?', a: 'Entre seis y diez horas: son extractos al 18 % de concentración.' }, { q: '¿Hacéis envíos internacionales?', a: 'Sí, a toda la Unión Europea en tres a cinco días laborables.' }, { q: '¿Puedo devolver un perfume abierto?', a: 'Te cambiamos la fragancia si no la has usado más de una vez.' }]),
    K.contact({ title: 'Hablemos', text: '¿Buscas una fragancia para alguien? Te ayudamos a elegir.', details: ['Taller: Calle Lino 12, Sevilla', 'hola@ambarperfumes.es'], listVar: 'consultas' }),
    K.footer('ÁMBAR', 'Perfumería de autor en pequeños lotes.', [{ title: 'Tienda', links: [{ label: 'Colección', href: '#coleccion' }, { label: 'Formatos', href: '#precios' }] }, { title: 'Casa', links: [{ label: 'Taller', href: '#/taller' }, { label: 'Contacto', href: '#contacto' }] }], '© 2026 Ámbar Perfumes')
  ]);
  build(s, 'Taller', 'taller', [
    K.navbar('ÁMBAR', away(nav)),
    K.heroSplit({ eyebrow: 'El taller', title: 'Destilamos cada lote a mano.', text: 'Visitas guiadas los sábados por la mañana: cuarenta minutos, seis personas como máximo.', cta: { label: 'Reservar visita', href: '#/inicio' }, media: 'Alambique de cobre del taller' }),
    K.stats([{ value: '7', label: 'fragancias' }, { value: '120', label: 'frascos por lote' }, { value: '2014', label: 'primer lote' }])
  ]);
  return s;
}

function formaEstudio(): Site {
  const s = themed('Forma Estudio', { bg: '#0f1114', surface: '#1b1f24', ink: '#f2f4f5', muted: '#9aa3ab', accent: '#c6ff3d', onAccent: '#0f1114', display: 'Space Grotesk Variable', body: 'Instrument Sans Variable', radius: 20 });
  const nav = [{ label: 'Trabajo', href: '#trabajo' }, { label: 'Servicios', href: '#servicios' }, { label: 'Contacto', href: '#contacto' }];
  build(s, 'Inicio', 'inicio', [
    K.navbar('forma®', nav, { label: 'Empezar un proyecto', href: '#contacto' }),
    K.heroCentered({ eyebrow: 'Estudio de producto digital', title: 'Diseñamos productos que la gente usa de verdad.', text: 'Investigación, diseño de interfaz y desarrollo front-end para equipos que necesitan salir a producción, no solo a una presentación.', cta: { label: 'Ver trabajo', href: '#trabajo' }, cta2: { label: 'Hablemos', href: '#contacto' } }),
    K.logos('Han confiado en nosotros', ['Nodo', 'Cauce', 'Meridiano', 'Vértice', 'Lunes']),
    K.features({ eyebrow: 'Servicios', title: 'De la idea al producto publicado', items: [
      { icon: 'spark', title: 'Estrategia', text: 'Entrevistas, mapa de oportunidades y una hoja de ruta que el equipo entiende.' },
      { icon: 'grid', title: 'Diseño de producto', text: 'Sistemas de diseño, prototipos probados con usuarios y especificaciones listas.' },
      { icon: 'play', title: 'Desarrollo front-end', text: 'Interfaces accesibles, rápidas y con pruebas, integradas en tu código.' }] }),
    K.stats([{ value: '48', label: 'productos lanzados' }, { value: '9', label: 'años de estudio' }, { value: '4,8', label: 'valoración media' }, { value: '12', label: 'personas' }]),
    K.anchor(K.carousel('Trabajo reciente', [{ title: 'Nodo', text: 'Plataforma de biomateriales con comparador 3D.' }, { title: 'Cauce', text: 'Banca para cooperativas agrícolas.' }, { title: 'Meridiano', text: 'Reservas para una red de hoteles rurales.' }]), 'trabajo'),
    K.ctaBanner('¿Tienes un producto en mente?', 'Cuéntanos qué quieres construir y te respondemos en 48 horas con una propuesta.', { label: 'Empezar un proyecto', href: '#contacto' }),
    K.contact({ title: 'Escríbenos', text: 'Trabajamos con equipos de 3 a 300 personas.', details: ['hola@forma.estudio', 'Bilbao · remoto'], listVar: 'contactos' }),
    K.footer('forma®', 'Estudio de producto digital.', [{ title: 'Estudio', links: nav }, { title: 'Redes', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com' }, { label: 'Dribbble', href: 'https://dribbble.com' }] }], '© 2026 Forma Estudio')
  ]);
  return s;
}

function raizYoga(): Site {
  const s = themed('Raíz Yoga', { bg: '#f4f1ea', surface: '#e6e3d6', ink: '#1f2a1f', muted: '#5e6b5c', accent: '#4f7a4a', onAccent: '#ffffff', display: 'Fraunces Variable', body: 'Hanken Grotesk Variable', radius: 28 });
  const nav = [{ label: 'Clases', href: '#clases' }, { label: 'Tarifas', href: '#precios' }, { label: 'Contacto', href: '#contacto' }];
  build(s, 'Inicio', 'inicio', [
    K.navbar('Raíz', nav, { label: 'Primera clase gratis', href: '#contacto' }),
    K.heroSplit({ eyebrow: 'Yoga y respiración', title: 'Un lugar para volver a ti.', text: 'Clases reducidas de hatha, vinyasa y yoga restaurativo en el centro de Granada.', cta: { label: 'Reserva tu primera clase', href: '#contacto' }, cta2: { label: 'Ver horarios', href: '#clases' }, media: 'Sala de práctica con luz de mañana' }),
    K.anchor(K.features({ title: 'Clases para cada momento', cols: 3, items: [
      { icon: 'leaf', title: 'Hatha', text: 'Posturas sostenidas y respiración consciente. Para empezar.' },
      { icon: 'drop', title: 'Vinyasa', text: 'Movimiento continuo y fuerza. Nivel intermedio.' },
      { icon: 'star', title: 'Restaurativo', text: 'Soportes, calma y descanso profundo. Para todos.' }] }), 'clases'),
    K.pricing({ title: 'Tarifas', plans: [
      { name: 'Clase suelta', price: '14 €', features: ['Cualquier clase', 'Esterilla incluida'], cta: 'Reservar' },
      { name: 'Mensual', price: '59 €', period: '/ mes', features: ['Clases ilimitadas', 'Un taller al mes'], cta: 'Empezar', featured: true },
      { name: 'Bono 10', price: '120 €', features: ['Válido 4 meses', 'Compartible'], cta: 'Comprar' }] }),
    K.faq('Antes de venir', [{ q: '¿Necesito experiencia?', a: 'No. Las clases de hatha están pensadas para empezar desde cero.' }, { q: '¿Qué tengo que traer?', a: 'Ropa cómoda. Tenemos esterillas, bloques y mantas.' }]),
    K.contact({ title: 'Tu primera clase es gratis', text: 'Déjanos tus datos y te proponemos un horario.', details: ['Calle Elvira 22, Granada', '+34 958 000 000'], listVar: 'solicitudes' }),
    K.footer('Raíz', 'Yoga y respiración en Granada.', [{ title: 'Estudio', links: nav }], '© 2026 Raíz Yoga')
  ]);
  return s;
}

function sonora(): Site {
  const s = themed('Sonora Festival', { bg: '#140d2b', surface: '#22184a', ink: '#f7f1ff', muted: '#b9add8', accent: '#ff5aa5', onAccent: '#140d2b', display: 'Unbounded Variable', body: 'Instrument Sans Variable', radius: 16 });
  const nav = [{ label: 'Cartel', href: '#cartel' }, { label: 'Entradas', href: '#precios' }, { label: 'Información', href: '#faq' }];
  build(s, 'Inicio', 'inicio', [
    K.announce('Últimas entradas de abono de tres días', { label: 'Comprar', href: '#precios' }),
    K.navbar('SONORA', nav, { label: 'Entradas', href: '#precios' }),
    K.heroCentered({ eyebrow: '12–14 de junio · Cartagena', title: 'Tres días de música frente al mar.', text: 'Cuarenta artistas, dos escenarios y una playa entera para escucharlos.', cta: { label: 'Comprar entradas', href: '#precios' }, cta2: { label: 'Ver el cartel', href: '#cartel' } }),
    K.anchor(K.carousel('Cartel', [{ title: 'Viernes', text: 'Bomba Estéreo · Ibeyi · Ela Minus' }, { title: 'Sábado', text: 'Monsieur Periné · Nicola Cruz · Mabiland' }, { title: 'Domingo', text: 'Systema Solar · Lido Pimienta · Meridian Brothers' }]), 'cartel'),
    K.stats([{ value: '40', label: 'artistas' }, { value: '2', label: 'escenarios' }, { value: '3', label: 'días' }]),
    K.pricing({ title: 'Entradas', ctaHref: 'mailto:entradas@sonora.fest', plans: [
      { name: 'Día', price: '45 €', features: ['Acceso un día', 'Zona de playa'], cta: 'Elegir día' },
      { name: 'Abono', price: '110 €', features: ['Tres días', 'Acceso rápido', 'Pulsera recargable'], cta: 'Comprar abono', featured: true },
      { name: 'VIP', price: '220 €', features: ['Tres días', 'Zona elevada', 'Barra propia'], cta: 'Comprar VIP' }] }),
    K.faq('Información práctica', [{ q: '¿Hay edad mínima?', a: 'Menores de 16 años entran con una persona adulta responsable.' }, { q: '¿Cómo llego?', a: 'Lanzaderas gratuitas desde la estación cada 20 minutos.' }, { q: '¿Puedo devolver mi entrada?', a: 'Hasta 30 días antes del festival, con un cargo de gestión de 3 €.' }]),
    K.footer('SONORA', 'Festival de música frente al mar.', [{ title: 'Festival', links: nav }, { title: 'Prensa', links: [{ label: 'prensa@sonora.fest', href: 'mailto:prensa@sonora.fest' }] }], '© 2026 Sonora Festival')
  ]);
  return s;
}

function nodo(): Site {
  const s = themed('Nodo', { bg: '#ffffff', surface: '#f1f4f9', ink: '#0d1726', muted: '#5a6478', accent: '#3a5bff', onAccent: '#ffffff', display: 'Inter Variable', body: 'Inter Variable', radius: 14 });
  const nav = [{ label: 'Producto', href: '#servicios' }, { label: 'Precios', href: '#precios' }, { label: 'Preguntas', href: '#faq' }];
  build(s, 'Inicio', 'inicio', [
    K.navbar('Nodo', nav, { label: 'Probar gratis', href: '#precios' }),
    K.heroSplit({ eyebrow: 'Nuevo · integración con Slack', title: 'Las tareas de tu equipo, en un solo lugar.', text: 'Nodo reúne peticiones, prioridades y plazos sin hojas de cálculo ni hilos perdidos.', cta: { label: 'Probar 14 días gratis', href: '#precios' }, cta2: { label: 'Ver demo', href: '#servicios' }, media: 'Panel de tareas de Nodo' }),
    K.logos('Equipos que trabajan con Nodo', ['Cauce', 'Meridiano', 'Vértice', 'Muelle', 'Enlace']),
    K.features({ eyebrow: 'Producto', title: 'Menos reuniones, más avance', items: [
      { icon: 'grid', title: 'Tableros claros', text: 'Cada tarea con responsable, plazo y estado a la vista.' },
      { icon: 'spark', title: 'Automatizaciones', text: 'Reglas sencillas que mueven el trabajo solas.' },
      { icon: 'mail', title: 'Avisos útiles', text: 'Solo te avisamos de lo que te toca, cuando te toca.' }] }),
    K.pricing({ title: 'Precios sencillos', text: 'Sin permanencia. Cambia de plan cuando quieras.', plans: [
      { name: 'Equipo', price: '6 €', period: '/ persona / mes', features: ['Tableros ilimitados', 'Integraciones básicas'], cta: 'Empezar' },
      { name: 'Empresa', price: '12 €', period: '/ persona / mes', features: ['Automatizaciones', 'Permisos avanzados', 'Soporte prioritario'], cta: 'Probar gratis', featured: true }] }),
    K.testimonials('Lo que cuentan los equipos', [{ quote: 'Dejamos de perder peticiones en el correo la primera semana.', name: 'Marta Iriondo', role: 'Operaciones, Cauce' }, { quote: 'La migración desde hojas de cálculo nos llevó una tarde.', name: 'Pablo Ferrán', role: 'CTO, Vértice' }]),
    K.faq('Preguntas frecuentes', [{ q: '¿Necesito tarjeta para la prueba?', a: 'No. Pruebas 14 días con todas las funciones y decides después.' }, { q: '¿Dónde se guardan los datos?', a: 'En servidores de la Unión Europea, cifrados en reposo y en tránsito.' }]),
    K.ctaBanner('Empieza hoy, gratis', 'Invita a tu equipo en dos minutos.', { label: 'Crear cuenta', href: '#contacto' }),
    K.contact({ title: 'Habla con ventas', text: 'Para equipos de más de 50 personas preparamos una demo a medida.', details: ['ventas@nodo.app', 'Lunes a viernes · 9:00–18:00'], listVar: 'demos' }),
    K.footer('Nodo', 'Gestión de trabajo para equipos que avanzan.', [{ title: 'Producto', links: nav }, { title: 'Empresa', links: [{ label: 'Contacto', href: 'mailto:hola@nodo.app' }] }], '© 2026 Nodo')
  ]);
  return s;
}

function iriondo(): Site {
  const s = themed('Marta Iriondo', { bg: '#f5f5f2', surface: '#e9e9e4', ink: '#141414', muted: '#666660', accent: '#c2410c', onAccent: '#ffffff', display: 'Instrument Serif', body: 'Instrument Sans Variable', radius: 4 });
  const nav = [{ label: 'Proyectos', href: '#trabajo' }, { label: 'Sobre mí', href: '#servicios' }, { label: 'Contacto', href: '#contacto' }];
  build(s, 'Inicio', 'inicio', [
    K.navbar('Marta Iriondo', nav),
    K.heroCentered({ eyebrow: 'Fotografía de arquitectura', title: 'Edificios contados con luz natural.', text: 'Trabajo con estudios de arquitectura y revistas en toda la península.', cta: { label: 'Ver proyectos', href: '#trabajo' }, cta2: { label: 'Encargar un reportaje', href: '#contacto' } }),
    K.anchor(K.carousel('Proyectos', [{ title: 'Casa Olivar', text: 'Vivienda unifamiliar en Mallorca · 2026' }, { title: 'Biblioteca del Sur', text: 'Equipamiento público en Cádiz · 2025' }, { title: 'Muelle 3', text: 'Rehabilitación portuaria en Bilbao · 2025' }]), 'trabajo'),
    K.features({ title: 'Cómo trabajo', cols: 3, items: [{ title: 'Visita previa', text: 'Estudio el edificio a distintas horas antes del día de la sesión.' }, { title: 'Sesión', text: 'Una jornada con luz natural; nocturnas bajo petición.' }, { title: 'Entrega', text: 'Cuarenta imágenes editadas en una semana.' }] }),
    K.contact({ title: 'Encarga un reportaje', text: 'Cuéntame el proyecto, la ubicación y la fecha aproximada.', details: ['estudio@martairiondo.com', 'Madrid'], listVar: 'encargos' }),
    K.footer('Marta Iriondo', 'Fotografía de arquitectura.', [{ title: 'Sitio', links: nav }], '© 2026 Marta Iriondo')
  ]);
  return s;
}

export interface TemplateDef { id: string; name: string; category: Category; hint: string; make: () => Site; swatch: string[] }
export const BUSINESS_TEMPLATES: TemplateDef[] = [
  { id: 'brasa', name: 'Brasa y Sal', category: 'Restaurante', hint: 'Asador con carta, reservas, opiniones y anuncio superior.', make: brasaYSal, swatch: ['#fbf3e7', '#2a1a12', '#b4321f'] },
  { id: 'ambar', name: 'Ámbar Perfumes', category: 'Boutique', hint: 'Colección en carrusel, formatos con precio y preguntas.', make: ambar, swatch: ['#f7f3ee', '#1d1712', '#9a5b2e'] },
  { id: 'forma', name: 'Forma Estudio', category: 'Agencia', hint: 'Estudio de producto: servicios, cifras, trabajo y contacto.', make: formaEstudio, swatch: ['#0f1114', '#f2f4f5', '#c6ff3d'] },
  { id: 'iriondo', name: 'Marta Iriondo', category: 'Portafolio', hint: 'Portafolio fotográfico con proyectos y encargos.', make: iriondo, swatch: ['#f5f5f2', '#141414', '#c2410c'] },
  { id: 'raiz', name: 'Raíz Yoga', category: 'Bienestar', hint: 'Clases, tarifas, preguntas y primera clase gratis.', make: raizYoga, swatch: ['#f4f1ea', '#1f2a1f', '#4f7a4a'] },
  { id: 'sonora', name: 'Sonora Festival', category: 'Evento', hint: 'Cartel por días, entradas, cifras e información práctica.', make: sonora, swatch: ['#140d2b', '#f7f1ff', '#ff5aa5'] },
  { id: 'nodo', name: 'Nodo', category: 'Producto digital', hint: 'Landing SaaS con logos, ventajas, precios y testimonios.', make: nodo, swatch: ['#ffffff', '#0d1726', '#3a5bff'] }
];
