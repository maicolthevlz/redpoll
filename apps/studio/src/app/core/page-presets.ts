import {
  contactSeed, ctaSeed, heroSeed, listingSeed, storySeed,
  type TemplateSectionSeed,
} from './editor-catalog';

/**
 * Tipos de página que el usuario puede crear.
 *
 * Un preset **materializa secciones reales**, con la misma semilla que usan las
 * plantillas: nada de miniaturas ni de páginas vacías con un título. Lo que se
 * ve en el selector es lo que aparece en el lienzo.
 *
 * Ningún preset trae cabecera ni pie: eso vive en el shell del documento y se
 * dibuja en todas las páginas. Duplicarlo por página obligaría a repetir cada
 * cambio de la navbar tantas veces como páginas tenga el sitio.
 *
 * El texto es distinto en cada preset y en cada pieza a propósito. Un relleno
 * compartido delata la plantilla en la primera tarjeta y obliga al usuario a
 * reescribir antes de poder enseñar nada.
 */

export const PAGE_PRESET_IDS = [
  'inicio', 'nosotros', 'servicios', 'contacto', 'portafolio', 'precios', 'faq', 'menu',
  'reservas', 'coleccion', 'producto', 'blog', 'articulo', 'landing', 'legal', 'error-404', 'proximamente',
] as const;

export type PagePresetId = (typeof PAGE_PRESET_IDS)[number];

export interface PagePreset {
  id: PagePresetId;
  /** Nombre con el que nace la página; el usuario puede cambiarlo. */
  name: string;
  slug: string;
  description: string;
  icon: string;
  /** Si entra en el menú del sitio al crearse. */
  navigation: boolean;
  sections: readonly TemplateSectionSeed[];
}

export const PAGE_PRESETS: readonly PagePreset[] = [
  {
    id: 'inicio',
    name: 'Inicio',
    slug: '/',
    description: 'Portada con propuesta, razones y cierre.',
    icon: '⌂',
    navigation: true,
    sections: [
      heroSeed('hero-centered', {
        eyebrow: 'BIENVENIDA',
        title: 'Lo que hacemos,',
        accent: 'contado sin rodeos.',
        body: 'Una frase que explique a quién sirves y por qué deberían quedarse a leer la siguiente.',
        actions: 'Empezar · Ver trabajo',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'POR QUÉ NOSOTROS',
        title: 'Tres razones concretas',
        body: 'Cámbialas por las tuyas: cuanto más específicas, más creíbles.',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'CERCA', title: 'Trato directo', body: 'Hablas siempre con quien hace el trabajo, no con un intermediario.' },
          { icon: '❋', eyebrow: 'CLARO', title: 'Presupuesto cerrado', body: 'Sabes lo que cuesta antes de empezar, y no cambia por el camino.' },
          { icon: '◍', eyebrow: 'A TIEMPO', title: 'Plazos que se cumplen', body: 'Una fecha de entrega y avisos si algo se mueve, sin sorpresas.' },
        ],
      }),
      ctaSeed('cta-banner', {
        eyebrow: 'SIGUIENTE PASO',
        title: '¿Empezamos?',
        body: 'Cuéntanos qué necesitas y te respondemos con una propuesta concreta.',
        actions: 'Escribir ahora · Ver precios',
      }),
    ],
  },
  {
    id: 'nosotros',
    name: 'Nosotros',
    slug: '/nosotros',
    description: 'Historia, cifras y equipo.',
    icon: '◐',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'QUIÉNES SOMOS',
        title: 'Empezamos por una razón',
        body: 'Un párrafo honesto sobre cómo nació esto y qué seguís haciendo igual desde entonces.',
        actions: 'Hablar con el equipo · Ver trabajo',
      }),
      storySeed({
        eyebrow: 'NUESTRA HISTORIA',
        title: 'De un encargo suelto a un oficio',
        body: 'Cuenta el momento en que dejó de ser algo ocasional. Las fechas concretas convencen más que los adjetivos.',
        stats: [
          { eyebrow: '2018', title: 'el primer encargo', body: 'Un proyecto pequeño que salió mejor de lo esperado.' },
          { eyebrow: '40+', title: 'proyectos entregados', body: 'La mayoría llegaron por recomendación de otro cliente.' },
          { eyebrow: '6', title: 'personas en el equipo', body: 'Suficientes para responder rápido, pocas para no perdernos.' },
        ],
        actions: 'Conocer el equipo · Ver trabajo',
      }),
      listingSeed('testimonials', 'testimonials-quotes', {
        eyebrow: 'QUIÉN LO DICE',
        title: 'Lo cuentan quienes trabajaron con nosotros',
        role: 'quote',
        items: [
          { eyebrow: '★★★★★', title: '“Entendieron el problema antes que nosotros y lo dijeron sin adornos.”', body: 'Ana P. · dirección de producto' },
          { eyebrow: '★★★★★', title: '“Cumplieron la fecha con un cambio de alcance a mitad. Eso no lo hace nadie.”', body: 'Luis M. · operaciones' },
        ],
      }),
    ],
  },
  {
    id: 'servicios',
    name: 'Servicios',
    slug: '/servicios',
    description: 'Qué ofreces, cómo trabajas y cierre.',
    icon: '❖',
    navigation: true,
    sections: [
      heroSeed('hero-dark-glow', {
        eyebrow: 'SERVICIOS',
        title: 'En qué podemos ayudarte',
        body: 'Tres formas de trabajar juntos. Si no encaja ninguna, escríbenos y lo hablamos.',
        actions: 'Pedir propuesta · Ver precios',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'LO QUE HACEMOS',
        title: 'Servicios',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'DESDE CERO', title: 'Proyecto completo', body: 'Del primer boceto a la entrega final, con revisiones acordadas de antemano.' },
          { icon: '❋', eyebrow: 'POR HORAS', title: 'Acompañamiento', body: 'Nos sumamos a tu equipo el tiempo que haga falta, sin permanencia.' },
          { icon: '◍', eyebrow: 'PUNTUAL', title: 'Revisión experta', body: 'Miramos lo que ya tienes y te decimos qué cambiarías primero.' },
        ],
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'CÓMO TRABAJAMOS',
        title: 'El proceso, paso a paso',
        role: 'item',
        items: [
          { eyebrow: '01', title: 'Conversación', body: 'Una llamada para entender el problema real, que casi nunca es el que se escribe en el correo.' },
          { eyebrow: '02', title: 'Propuesta cerrada', body: 'Alcance, plazo y precio por escrito. Si algo cambia, se habla antes de tocarlo.' },
          { eyebrow: '03', title: 'Entrega y traspaso', body: 'Te lo dejamos funcionando y explicado, para que no dependas de nosotros.' },
        ],
      }),
      ctaSeed('cta-split', {
        title: 'Cuéntanos qué necesitas',
        body: 'Respondemos en menos de 24 horas laborables.',
        actions: 'Pedir propuesta · Ver casos',
      }),
    ],
  },
  {
    id: 'contacto',
    name: 'Contacto',
    slug: '/contacto',
    description: 'Canal directo, datos y horario.',
    icon: '✉',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'CONTACTO',
        title: 'Hablemos',
        body: 'Escríbenos con lo que tengas, aunque sea media idea. De ahí sale la primera conversación.',
        actions: 'Escribir ahora · Llamar',
      }),
      contactSeed('contact-split', {
        eyebrow: 'DÓNDE ESTAMOS',
        title: 'Encuéntranos',
        body: 'Atendemos con cita previa. Si vienes de fuera, avísanos y organizamos el día.',
        action: 'Cómo llegar',
        detail: 'Calle Ejemplo 14 · Centro\nLunes a viernes · 9:00 a 18:00\n+34 600 000 000\nhola@tusitio.com',
      }),
    ],
  },
  {
    id: 'portafolio',
    name: 'Portafolio',
    slug: '/portafolio',
    description: 'Trabajos con contexto y resultado.',
    icon: '▤',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'TRABAJO',
        title: 'Proyectos, no capturas',
        body: 'Cada pieza cuenta qué se pedía, qué se hizo y qué cambió después. Es lo que distingue un portafolio de una galería.',
        actions: 'Pedir un proyecto · Ver servicios',
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'SELECCIÓN',
        title: 'Algunos encargos recientes',
        role: 'item',
        items: [
          { eyebrow: 'MARCA', title: 'Identidad para una panadería de barrio', body: 'Nombre, logotipo y envases. Subieron un 30 % las ventas de mostrador el primer trimestre.' },
          { eyebrow: 'WEB', title: 'Tienda para un taller de cerámica', body: 'Catálogo de 40 piezas y envíos. Pasaron de vender sólo en ferias a vender todo el año.' },
          { eyebrow: 'CAMPAÑA', title: 'Lanzamiento de una app de reservas', body: 'Landing, anuncios y correos. 1.200 altas en las dos primeras semanas.' },
        ],
      }),
      ctaSeed('cta-banner', {
        title: '¿Te imaginas el tuyo aquí?',
        body: 'Cuéntanos el proyecto y te decimos cómo lo abordaríamos.',
        actions: 'Empezar · Ver precios',
      }),
    ],
  },
  {
    id: 'precios',
    name: 'Precios',
    slug: '/precios',
    description: 'Planes claros y preguntas de compra.',
    icon: '◇',
    navigation: true,
    sections: [
      heroSeed('hero-centered', {
        eyebrow: 'PRECIOS',
        title: 'Sin letra pequeña',
        body: 'Tres formas de trabajar. Todas incluyen la primera conversación y el presupuesto por escrito.',
        actions: 'Empezar · Preguntar',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'PLANES',
        title: 'Elige cómo empezar',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'DESDE 900 €', title: 'Puntual', body: 'Un encargo concreto con alcance cerrado y una única entrega.' },
          { icon: '❋', eyebrow: 'DESDE 1.800 €/MES', title: 'Continuo', body: 'Disponibilidad reservada cada mes, sin permanencia y con aviso de 30 días.' },
          { icon: '◍', eyebrow: 'A MEDIDA', title: 'Proyecto grande', body: 'Varios meses, equipo dedicado y plan de fases. Se presupuesta caso a caso.' },
        ],
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'ANTES DE CONTRATAR',
        title: 'Lo que suelen preguntarnos',
        role: 'item',
        items: [
          { eyebrow: 'PAGOS', title: '¿Cómo se paga?', body: 'Mitad al empezar y mitad a la entrega. En planes continuos, mensual por adelantado.' },
          { eyebrow: 'CAMBIOS', title: '¿Y si cambia el alcance?', body: 'Se habla antes de tocarlo y se ajusta por escrito. Nunca aparece en la factura final.' },
          { eyebrow: 'PLAZOS', title: '¿Cuánto se tarda?', body: 'Un encargo puntual, entre dos y seis semanas según agenda.' },
        ],
      }),
      ctaSeed('cta-split', {
        title: '¿Dudas con el plan?',
        body: 'Escríbenos y te decimos cuál encaja, aunque sea el más barato.',
        actions: 'Preguntar · Empezar',
      }),
    ],
  },
  {
    id: 'faq',
    name: 'Preguntas frecuentes',
    slug: '/preguntas-frecuentes',
    description: 'Respuestas a las dudas que frenan la compra.',
    icon: '?',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'AYUDA',
        title: 'Preguntas frecuentes',
        body: 'Si lo tuyo no está aquí, escríbenos: añadimos a esta página lo que nos preguntáis dos veces.',
        actions: 'Escribir · Ver precios',
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'LO MÁS PREGUNTADO',
        title: 'Antes de escribirnos',
        role: 'item',
        items: [
          { eyebrow: 'EMPEZAR', title: '¿Cómo arranca un proyecto?', body: 'Con una llamada de media hora. De ahí sale la propuesta, sin compromiso ni coste.' },
          { eyebrow: 'ENTREGA', title: '¿Qué recibo exactamente?', body: 'Los archivos originales, el resultado publicado y una guía breve para mantenerlo.' },
          { eyebrow: 'DESPUÉS', title: '¿Hay soporte al terminar?', body: 'Un mes incluido para ajustes. A partir de ahí, por horas o con plan continuo.' },
        ],
      }),
    ],
  },
  {
    id: 'menu',
    name: 'Menú',
    slug: '/menu',
    description: 'Carta tipográfica con precios.',
    icon: '☰',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'LA CARTA',
        title: 'Lo que hay hoy',
        body: 'Cambia con la temporada. Si algo se acaba, se acaba: se cocina lo que entra por la mañana.',
        actions: 'Reservar mesa · Cómo llegar',
      }),
      listingSeed('products', 'menu-list', {
        eyebrow: 'PARA COMPARTIR',
        title: 'Entrantes',
        role: 'item',
        items: [
          { eyebrow: '9 €', title: 'Pan, aceite y tomate', body: 'Hogaza de masa madre tostada al momento.' },
          { eyebrow: '12 €', title: 'Verdura de la huerta', body: 'Lo que llegue esa mañana, a la brasa y con sal en escamas.' },
          { eyebrow: '14 €', title: 'Croquetas de la casa', body: 'Doce horas de reposo antes de freírse. Seis unidades.' },
        ],
      }),
      listingSeed('products', 'menu-list', {
        eyebrow: 'PLATOS PRINCIPALES',
        title: 'Fondo',
        role: 'item',
        items: [
          { eyebrow: '22 €', title: 'Pescado del día', body: 'Según lonja. Pregunta al pasar, que cambia a diario.' },
          { eyebrow: '24 €', title: 'Carne madurada', body: 'Corte de 45 días sobre brasa de encina, para compartir entre dos.' },
          { eyebrow: '18 €', title: 'Arroz de temporada', body: 'Mínimo dos personas y veinte minutos de espera. Merece la pena.' },
        ],
      }),
    ],
  },
  {
    id: 'reservas',
    name: 'Reservas',
    slug: '/reservas',
    description: 'Cómo reservar, condiciones y contacto.',
    icon: '◷',
    navigation: true,
    sections: [
      heroSeed('hero-centered', {
        eyebrow: 'RESERVAS',
        title: 'Guarda tu mesa',
        body: 'Reservamos por teléfono y por correo. Para grupos de más de ocho, escríbenos con antelación.',
        actions: 'Llamar ahora · Escribir',
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'CONDICIONES',
        title: 'Lo que conviene saber',
        role: 'item',
        items: [
          { eyebrow: 'HORARIO', title: 'Dos turnos por servicio', body: 'Comidas a las 13:30 y 15:00. Cenas a las 20:30 y 22:00.' },
          { eyebrow: 'GRUPOS', title: 'Más de ocho personas', body: 'Menú cerrado acordado con antelación y confirmación 48 horas antes.' },
          { eyebrow: 'CANCELAR', title: 'Avisa si no puedes venir', body: 'Con cuatro horas basta. La mesa vuela y siempre hay quien la espera.' },
        ],
      }),
      contactSeed('contact-centered', {
        eyebrow: 'RESERVAR',
        title: 'Escríbenos o llama',
        body: 'Dinos día, hora y cuántos sois. Confirmamos en el mismo día.',
        action: 'Escribir ahora',
        detail: '+34 600 000 000\nreservas@tusitio.com\nMartes a domingo',
      }),
    ],
  },
  {
    id: 'coleccion',
    name: 'Colección',
    slug: '/coleccion',
    description: 'Piezas de una colección con su relato.',
    icon: '◇',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'TEMPORADA',
        title: 'La colección',
        body: 'Piezas hechas en series cortas. Cuando se acaban, no se repiten.',
        actions: 'Ver piezas · Pedir cita',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'PIEZAS',
        title: 'De esta temporada',
        role: 'item',
        items: [
          { eyebrow: '180 €', title: 'Abrigo de lana cruda', body: 'Lana sin teñir de un rebaño de la sierra. Doce unidades.' },
          { eyebrow: '95 €', title: 'Camisa de lino lavado', body: 'Lino europeo lavado a piedra, más suave con cada uso.' },
          { eyebrow: '240 €', title: 'Chaqueta de patrón único', body: 'Se corta sobre medida. Cuatro semanas desde el encargo.' },
        ],
      }),
      ctaSeed('cta-banner', {
        title: 'Pide cita para verla',
        body: 'En el taller, sin prisa y con la colección puesta.',
        actions: 'Pedir cita · Escribir',
      }),
    ],
  },
  {
    id: 'producto',
    name: 'Producto',
    slug: '/producto',
    description: 'Una pieza en detalle, con razones y cierre.',
    icon: '▣',
    navigation: false,
    sections: [
      heroSeed('hero-centered', {
        eyebrow: 'PRODUCTO',
        title: 'El nombre de la pieza',
        body: 'Una frase que diga qué es, para quién y por qué cuesta lo que cuesta.',
        actions: 'Comprar · Preguntar',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'DETALLES',
        title: 'Lo que la hace distinta',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'MATERIAL', title: 'De dónde viene', body: 'Nombra el material y su origen. La procedencia justifica el precio mejor que un adjetivo.' },
          { icon: '❋', eyebrow: 'HECHURA', title: 'Cómo se hace', body: 'Cuántas manos, cuánto tiempo y qué paso es el que no se puede acelerar.' },
          { icon: '◍', eyebrow: 'CUIDADO', title: 'Cómo dura', body: 'Qué hacer para que aguante años. Quien lo lee, compra con más confianza.' },
        ],
      }),
      listingSeed('testimonials', 'testimonials-feature', {
        eyebrow: 'QUIEN LA TIENE',
        title: 'Una opinión real',
        role: 'quote',
        items: [
          { eyebrow: '★★★★★', title: '“La uso a diario desde hace dos años y sigue como el primer día.”', body: 'Marta L. · compra verificada' },
        ],
      }),
      ctaSeed('cta-split', {
        title: '¿Te la llevas?',
        body: 'Envío en 48 horas y devolución sin preguntas durante 30 días.',
        actions: 'Comprar ahora · Preguntar',
      }),
    ],
  },
  {
    id: 'blog',
    name: 'Blog',
    slug: '/blog',
    description: 'Índice de artículos con entradilla.',
    icon: '❐',
    navigation: true,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'ESCRIBIMOS',
        title: 'Notas de trabajo',
        body: 'Lo que aprendemos haciendo, publicado sin esperar a que sea perfecto.',
        actions: 'Suscribirse · Ver servicios',
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'ÚLTIMAS ENTRADAS',
        title: 'Lo más reciente',
        role: 'item',
        items: [
          { eyebrow: 'MARZO', title: 'Por qué dejamos de cobrar por horas', body: 'Cambiamos a precio cerrado y pasó algo que no esperábamos con los plazos.' },
          { eyebrow: 'FEBRERO', title: 'Tres errores que cometimos con el primer cliente', body: 'Los tres eran evitables y los tres nos costaron dinero.' },
          { eyebrow: 'ENERO', title: 'Cómo preparamos un presupuesto', body: 'El desglose exacto que enviamos, con números reales de un proyecto cerrado.' },
        ],
      }),
    ],
  },
  {
    id: 'articulo',
    name: 'Artículo',
    slug: '/articulo',
    description: 'Un texto largo con entradilla y cierre.',
    icon: '¶',
    navigation: false,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'MARZO 2026 · 6 MIN',
        title: 'El titular del artículo',
        body: 'La entradilla resume la idea en dos frases para que se decida a seguir leyendo quien tenga prisa.',
        actions: 'Compartir · Ver todos',
      }),
      storySeed({
        eyebrow: 'LA IDEA',
        title: 'El punto que quieres defender',
        body: 'Desarrolla aquí el argumento. Un párrafo por idea y un ejemplo concreto por párrafo: es lo que separa un artículo de una nota suelta.',
        stats: [
          { eyebrow: '01', title: 'El contexto', body: 'De dónde viene el problema y por qué importa ahora.' },
          { eyebrow: '02', title: 'Lo que hicimos', body: 'La decisión concreta, con sus números.' },
          { eyebrow: '03', title: 'Qué cambiaríamos', body: 'Lo honesto: qué no funcionó.' },
        ],
      }),
      ctaSeed('cta-banner', {
        title: '¿Te ha servido?',
        body: 'Publicamos una nota al mes. Sin promociones de por medio.',
        actions: 'Suscribirse · Leer más',
      }),
    ],
  },
  {
    id: 'landing',
    name: 'Landing',
    slug: '/landing',
    description: 'Página de campaña con una sola acción.',
    icon: '↗',
    navigation: false,
    sections: [
      heroSeed('hero-dark-glow', {
        eyebrow: 'OFERTA DE LANZAMIENTO',
        title: 'Una promesa,',
        accent: 'una sola acción.',
        body: 'Una landing gana cuando no ofrece dos caminos. Di qué se lleva y qué tiene que hacer para llevárselo.',
        actions: 'Quiero empezar · Ver detalles',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'QUÉ INCLUYE',
        title: 'Lo que te llevas',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'HOY', title: 'Acceso inmediato', body: 'Lo tienes funcionando el mismo día que lo contratas.' },
          { icon: '❋', eyebrow: 'SIEMPRE', title: 'Sin permanencia', body: 'Cancelas cuando quieras desde tu cuenta, sin llamar a nadie.' },
          { icon: '◍', eyebrow: 'GARANTÍA', title: '30 días o devolución', body: 'Si no te sirve, te devolvemos el importe sin preguntar.' },
        ],
      }),
      listingSeed('testimonials', 'testimonials-quotes', {
        eyebrow: 'PRUEBA SOCIAL',
        title: 'Ya lo están usando',
        role: 'quote',
        items: [
          { eyebrow: '★★★★★', title: '“Lo contraté un martes y el jueves ya había recuperado el coste.”', body: 'Diego R. · autónomo' },
          { eyebrow: '★★★★★', title: '“Esperaba pelearme con la configuración y no hubo nada que configurar.”', body: 'Sara V. · tienda online' },
        ],
      }),
      ctaSeed('cta-banner', {
        eyebrow: 'ÚLTIMA LLAMADA',
        title: 'Empieza hoy',
        body: 'El precio de lanzamiento se mantiene sólo este mes.',
        actions: 'Quiero empezar · Preguntar antes',
      }),
    ],
  },
  {
    id: 'legal',
    name: 'Aviso legal',
    slug: '/aviso-legal',
    description: 'Texto legal con secciones numeradas.',
    icon: '§',
    navigation: false,
    sections: [
      heroSeed('hero-editorial', {
        eyebrow: 'ACTUALIZADO EN MARZO DE 2026',
        title: 'Aviso legal y privacidad',
        body: 'Sustituye este texto por el tuyo. Lo que aparece aquí es una estructura de ejemplo, no asesoramiento legal.',
        actions: 'Escribir · Volver al inicio',
      }),
      listingSeed('benefits', 'benefits-rows', {
        eyebrow: 'CONDICIONES',
        title: 'Apartados',
        role: 'item',
        items: [
          { eyebrow: '1', title: 'Titularidad del sitio', body: 'Nombre o razón social, identificación fiscal, domicilio y correo de contacto.' },
          { eyebrow: '2', title: 'Datos personales', body: 'Qué datos recoges, con qué base legal, cuánto los guardas y cómo se ejercen los derechos.' },
          { eyebrow: '3', title: 'Cookies', body: 'Qué cookies usa el sitio, para qué sirven y cómo se pueden rechazar.' },
        ],
      }),
    ],
  },
  {
    id: 'error-404',
    name: 'Página no encontrada',
    slug: '/404',
    description: 'Error 404 con salida hacia el sitio.',
    icon: '⚠',
    navigation: false,
    sections: [
      heroSeed('hero-centered', {
        eyebrow: 'ERROR 404',
        title: 'Esta página no existe',
        body: 'Puede que el enlace esté mal escrito o que la página haya cambiado de sitio. Desde aquí vuelves al principio.',
        actions: 'Volver al inicio · Escribirnos',
      }),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'QUIZÁ BUSCABAS',
        title: 'Atajos',
        role: 'item',
        items: [
          { icon: '⌂', eyebrow: 'INICIO', title: 'La portada', body: 'Todo el sitio empieza ahí, y desde ahí se llega a lo demás.' },
          { icon: '❖', eyebrow: 'SERVICIOS', title: 'Lo que hacemos', body: 'Las tres formas de trabajar juntos, con sus precios.' },
          { icon: '✉', eyebrow: 'CONTACTO', title: 'Hablar con alguien', body: 'Si no encuentras algo, es más rápido preguntarlo.' },
        ],
      }),
    ],
  },
  {
    id: 'proximamente',
    name: 'Próximamente',
    slug: '/proximamente',
    description: 'Anuncio previo con captación.',
    icon: '◔',
    navigation: false,
    sections: [
      heroSeed('hero-dark-glow', {
        eyebrow: 'EN PREPARACIÓN',
        title: 'Estamos en ello',
        accent: 'Falta poco.',
        body: 'Deja tu correo y te avisamos el día que abramos. Ni un mensaje antes.',
        actions: 'Avisadme · Saber más',
      }),
      ctaSeed('cta-split', {
        eyebrow: 'MIENTRAS TANTO',
        title: '¿Quieres ver lo que estamos preparando?',
        body: 'Contamos el avance por correo una vez al mes.',
        actions: 'Avisadme · Escribir',
      }),
    ],
  },
];

const BY_ID = new Map(PAGE_PRESETS.map((preset) => [preset.id, preset] as const));

export function pagePreset(id: PagePresetId): PagePreset {
  const preset = BY_ID.get(id);
  if (!preset) throw new Error(`No existe el tipo de página ${id}.`);
  return preset;
}
