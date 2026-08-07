import type {
  BlockRole,
  BlockStyle,
  BlockType,
  HeroVariant,
  NavbarVariant,
  SectionVariant,
  SectionType,
  SiteTheme,
  TemplateId,
} from '@redpoll/site-model';

import { FUEGO_Y_SAL_PACK_ID, packAsset } from './content-pack-assets';

export interface TemplateBlockSeed {
  type: BlockType;
  role?: BlockRole;
  content: string;
  style?: Partial<BlockStyle>;
  assetId?: string | null;
  assetWidth?: number;
  assetHeight?: number;
  /** Antetítulo y cuerpo propios de una tarjeta; sin ellos todas dirían lo mismo. */
  eyebrow?: string;
  body?: string;
}

export interface TemplateSectionSeed {
  type: SectionType;
  content: readonly string[];
  variant?: SectionVariant;
  blocks?: readonly TemplateBlockSeed[];
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  categoryId: TemplateCategoryId;
  category: string;
  style: string;
  description: string;
  bestFor: string;
  theme: SiteTheme;
  starterSections: readonly TemplateSectionSeed[];
}

export const TEMPLATE_CATEGORY_IDS = [
  'restaurant',
  'boutique',
  'creative-studio',
  'saas',
  'portfolio',
  'agency',
] as const;

export type TemplateCategoryId = (typeof TEMPLATE_CATEGORY_IDS)[number];

export interface TemplateCategoryDefinition {
  id: TemplateCategoryId;
  label: string;
  description: string;
  icon: string;
}

export const TEMPLATE_CATEGORIES: readonly TemplateCategoryDefinition[] = [
  { id: 'restaurant', label: 'Restaurante', description: 'Menús, reservas y experiencias gastronómicas.', icon: '◒' },
  { id: 'boutique', label: 'Boutique', description: 'Colecciones, productos y marcas de autor.', icon: '◇' },
  { id: 'creative-studio', label: 'Estudio creativo', description: 'Portafolios expresivos para equipos creativos.', icon: '✦' },
  { id: 'saas', label: 'SaaS', description: 'Productos digitales explicados con claridad.', icon: '⌁' },
  { id: 'portfolio', label: 'Portafolio', description: 'Trabajo y trayectoria en primer plano.', icon: '▤' },
  { id: 'agency', label: 'Agencia', description: 'Servicios, casos y captación de clientes.', icon: '↗' },
] as const;

export interface SectionDefinition {
  type: SectionType;
  name: string;
  description: string;
  blocks: BlockType[];
}

export interface BlockDefinition {
  type: BlockType;
  name: string;
  icon: string;
  description: string;
}

const seed = (type: SectionType, ...content: string[]): TemplateSectionSeed => ({ type, content });
export const composedSeed = (
  type: SectionType,
  variant: SectionVariant,
  blocks: readonly TemplateBlockSeed[],
): TemplateSectionSeed => ({ type, variant, blocks, content: blocks.map((block) => block.content) });

const flat = { padding: 0, margin: 0 } as const;

/** Navbar compuesta: marca, navegación y acción, con la variante que la coloca. */
export const navbarSeed = (variant: NavbarVariant, brand: string, navigation: string, action: string, link = '#'): TemplateSectionSeed =>
  composedSeed('header', variant, [
    { type: 'heading', role: 'brand', content: brand, style: { ...flat } },
    { type: 'text', role: 'navigation', content: navigation, style: { ...flat } },
    { type: 'button', role: 'action', content: action, style: { ...flat, link } },
  ]);

interface CardSeed { eyebrow: string; title: string; body: string; icon?: string; }

const card = (role: BlockRole, item: CardSeed): TemplateBlockSeed =>
  ({ type: 'card', role, content: item.title, eyebrow: item.eyebrow, body: item.body, style: { ...flat } });

/**
 * Encabezado común de las secciones posteriores al primer viewport, más sus
 * piezas repetidas. Cada pieza trae su propio texto: si compartieran uno, el
 * sitio delataría la plantilla en la primera tarjeta.
 */
export const listingSeed = (
  type: SectionType,
  variant: SectionVariant,
  parts: { eyebrow?: string; title: string; body?: string; role: BlockRole; items: readonly CardSeed[] },
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [];
  if (parts.eyebrow) blocks.push({ type: 'badge', role: 'eyebrow', content: parts.eyebrow, style: { ...flat } });
  blocks.push({ type: 'heading', role: 'title', content: parts.title, style: { ...flat, bold: true } });
  if (parts.body) blocks.push({ type: 'text', role: 'body', content: parts.body, style: { ...flat } });
  for (const item of parts.items) {
    // El icono precede a su pieza: la composición los empareja por orden, sin
    // que la tarjeta tenga que anidarlo.
    if (item.icon) blocks.push({ type: 'icon', role: 'icon', content: item.icon, style: { ...flat } });
    blocks.push(card(parts.role, item));
  }
  return composedSeed(type, variant, blocks);
};

/**
 * Relato del sitio sobre fondo oscuro. Las piezas repetidas son cifras —
 * antetítulo grande, etiqueta y matiz— y la sección se sostiene sin ellas.
 */
export const storySeed = (
  parts: { eyebrow?: string; title: string; body: string; stats?: readonly CardSeed[]; actions?: string },
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [];
  if (parts.eyebrow) blocks.push({ type: 'badge', role: 'eyebrow', content: parts.eyebrow, style: { ...flat } });
  blocks.push({ type: 'heading', role: 'title', content: parts.title, style: { ...flat, bold: true } });
  blocks.push({ type: 'text', role: 'body', content: parts.body, style: { ...flat } });
  for (const stat of parts.stats ?? []) blocks.push(card('item', stat));
  if (parts.actions) blocks.push({ type: 'button-group', role: 'actions', content: parts.actions, style: { ...flat } });
  return composedSeed('about', 'story-dark', blocks);
};

export const ctaSeed = (
  variant: SectionVariant,
  parts: { eyebrow?: string; title: string; body?: string; actions: string },
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [];
  if (parts.eyebrow) blocks.push({ type: 'badge', role: 'eyebrow', content: parts.eyebrow, style: { ...flat } });
  blocks.push({ type: 'heading', role: 'title', content: parts.title, style: { ...flat, bold: true } });
  if (parts.body) blocks.push({ type: 'text', role: 'body', content: parts.body, style: { ...flat } });
  blocks.push({ type: 'button-group', role: 'actions', content: parts.actions, style: { ...flat } });
  return composedSeed('cta', variant, blocks);
};

export const contactSeed = (
  variant: SectionVariant,
  parts: { eyebrow?: string; title: string; body?: string; action?: string; detail?: string },
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [];
  if (parts.eyebrow) blocks.push({ type: 'badge', role: 'eyebrow', content: parts.eyebrow, style: { ...flat } });
  blocks.push({ type: 'heading', role: 'title', content: parts.title, style: { ...flat, bold: true } });
  if (parts.body) blocks.push({ type: 'text', role: 'body', content: parts.body, style: { ...flat } });
  if (parts.action) blocks.push({ type: 'button', role: 'action', content: parts.action, style: { ...flat } });
  if (parts.detail) blocks.push({ type: 'text', role: 'detail', content: parts.detail, style: { ...flat } });
  return composedSeed('contact', variant, blocks);
};

/**
 * Footer editorial completo: marca y nota a la izquierda, enlaces y datos
 * prácticos en columnas, y una acción de cierre. `detail` es la columna que
 * antes faltaba y obligaba a buscar el horario en Contacto.
 */
export const footerSeed = (
  brand: string,
  note: string,
  links: string,
  extra: { detail?: string; action?: string } = {},
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [
    { type: 'heading', role: 'brand', content: brand, style: { ...flat } },
    { type: 'text', role: 'body', content: note, style: { ...flat } },
    { type: 'text', role: 'navigation', content: links, style: { ...flat } },
  ];
  if (extra.detail) blocks.push({ type: 'text', role: 'detail', content: extra.detail, style: { ...flat } });
  if (extra.action) blocks.push({ type: 'button', role: 'action', content: extra.action, style: { ...flat, link: '#reservas' } });
  return composedSeed('footer', 'footer-editorial', blocks);
};

/**
 * Hero compuesto. Sólo se emiten los papeles con contenido, de modo que una
 * variante sin fotografía no quede con un hueco de medio esperando.
 */
export const heroSeed = (
  variant: HeroVariant,
  parts: {
    eyebrow?: string;
    title: string;
    accent?: string;
    body: string;
    actions: string;
    proof?: string;
    seal?: string;
    media?: TemplateBlockSeed;
  },
): TemplateSectionSeed => {
  const blocks: TemplateBlockSeed[] = [];
  if (parts.eyebrow) blocks.push({ type: 'badge', role: 'eyebrow', content: parts.eyebrow, style: { ...flat } });
  blocks.push({ type: 'heading', role: 'title', content: parts.title, style: { ...flat, bold: true } });
  if (parts.accent) blocks.push({ type: 'heading', role: 'title-accent', content: parts.accent, style: { ...flat, bold: true } });
  blocks.push({ type: 'text', role: 'body', content: parts.body, style: { ...flat } });
  blocks.push({ type: 'button-group', role: 'actions', content: parts.actions, style: { ...flat } });
  if (parts.media) blocks.push(parts.media);
  if (parts.proof) blocks.push({ type: 'text', role: 'social-proof', content: parts.proof, style: { ...flat } });
  if (parts.seal) blocks.push({ type: 'badge', role: 'seal', content: parts.seal, style: { ...flat } });
  return composedSeed('hero', variant, blocks);
};

/**
 * Toma el medio de un slot del ContentPack de la plantilla. El texto alternativo y
 * las dimensiones viajan con el asset, así que una plantilla no vuelve a repetirlos
 * ni a quedar desincronizada cuando el medio se reemplaza.
 */
const packImage = (
  packId: string,
  slot: string,
  role: BlockRole,
  style: Partial<BlockStyle> = {},
): TemplateBlockSeed => {
  const asset = packAsset(packId, slot);
  return {
    type: 'image',
    role,
    content: asset.alt,
    assetId: asset.id,
    assetWidth: asset.width,
    assetHeight: asset.height,
    style: { padding: 0, margin: 0, radius: 0, alt: asset.alt, ...style },
  };
};

export const TEMPLATES: readonly TemplateDefinition[] = [
  {
    id: 'maximal', name: 'Fuego y Sal', categoryId: 'restaurant', category: 'Restaurante moderno', style: 'Editorial vibrante',
    description: 'Una experiencia cálida y contemporánea para mostrar platos, ambiente y reservas.', bestFor: 'restaurantes y cafés',
    theme: { primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f', font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'airy' },
    starterSections: [
      composedSeed('header', 'navbar-restaurant', [
        { type: 'heading', role: 'brand', content: 'Fuego y Sal', style: { padding: 0, margin: 0 } },
        { type: 'text', role: 'navigation', content: 'Inicio · Menú · Nosotros · Reservas', style: { padding: 0, margin: 0 } },
        { type: 'button', role: 'action', content: 'Reservar mesa', style: { padding: 0, margin: 0, link: '#reservas' } },
      ]),
      composedSeed('hero', 'hero-restaurant', [
        { type: 'badge', role: 'eyebrow', content: 'COCINA DE FUEGO · INGREDIENTES REALES', style: { padding: 0, margin: 0 } },
        { type: 'heading', role: 'title', content: 'Sabor que se siente,', style: { padding: 0, margin: 0, bold: true } },
        { type: 'heading', role: 'title-accent', content: 'momentos que se recuerdan.', style: { padding: 0, margin: 0, bold: true } },
        { type: 'text', role: 'body', content: 'Platos irresistibles, producto local y una experiencia cálida para compartir.', style: { padding: 0, margin: 0 } },
        { type: 'button-group', role: 'actions', content: 'Ver menú · Reservar mesa', style: { padding: 0, margin: 0 } },
        packImage(FUEGO_Y_SAL_PACK_ID, 'hero-food', 'media', { imageAspectRatio: '4:3', imagePosition: 'center', imageShadow: 'none' }),
        { type: 'text', role: 'social-proof', content: 'Más de 2K comensales · ★★★★★', style: { padding: 0, margin: 0 } },
        { type: 'badge', role: 'seal', content: '100% AL FUEGO', style: { padding: 0, margin: 0 } },
      ]),
      listingSeed('benefits', 'benefits-cards', {
        eyebrow: 'POR QUÉ VOLVER',
        title: 'Fuego, producto y tiempo',
        body: 'Tres cosas que no negociamos, y que se notan desde el primer plato.',
        role: 'item',
        items: [
          { icon: '◈', eyebrow: 'BRASA', title: 'Encina y paciencia', body: 'Cocinamos sobre brasa viva de encina. Nada de gas: el humo es parte de la receta, no un truco.' },
          { icon: '❋', eyebrow: 'MERCADO', title: 'Carta corta, carta viva', body: 'Doce platos que cambian cada estación según lo que traen nuestros productores esa semana.' },
          { icon: '◍', eyebrow: 'MESA', title: 'Para compartir sin prisa', body: 'Raciones pensadas para el centro de la mesa y un servicio que no te apura entre platos.' },
        ],
      }),
      listingSeed('products', 'menu-list', {
        eyebrow: 'CARTA DE ESTA SEMANA',
        title: 'Favoritos de la casa',
        body: 'Cambia cada estación. Lo que no cambia es de dónde viene.',
        role: 'item',
        items: [
          { eyebrow: '24 €', title: 'Brasa de temporada', body: 'Corte madurado 45 días sobre encina, con sal de escamas y limón asado.' },
          { eyebrow: '19 €', title: 'Arroz del mercado', body: 'De lo que traiga la lonja esa mañana. Socarrat garantizado, para dos.' },
          { eyebrow: '11 €', title: 'Alcachofas al rescoldo', body: 'Enterradas en brasa, abiertas en mesa, con alioli de ajo negro.' },
          { eyebrow: '9 €', title: 'Postre para compartir', body: 'Torrija de brioche caramelizada al momento con helado de leche quemada.' },
        ],
      }),
      storySeed({
        eyebrow: 'DESDE 2011',
        title: 'Cocina de barrio, mirada contemporánea',
        body: 'Empezamos con seis mesas y un fuego. Seguimos con la misma brasa, los mismos productores y la costumbre de escribir la carta el mismo día que se cocina.',
        stats: [
          { eyebrow: '14', title: 'años sobre la misma brasa', body: 'El horno de encina no se ha apagado desde el primer servicio.' },
          { eyebrow: '9', title: 'productores de la comarca', body: 'Huerta, lonja y ganadería a menos de sesenta kilómetros.' },
          { eyebrow: '12', title: 'platos en carta', body: 'Corta a propósito: lo que entra, sale ese día.' },
        ],
        actions: 'Conocer la casa · Ver la carta',
      }),
      listingSeed('testimonials', 'testimonials-quotes', {
        eyebrow: 'LO QUE SE LLEVAN',
        title: 'Lo cuentan nuestros comensales',
        role: 'quote',
        items: [
          { eyebrow: '★★★★★', title: '“Pedimos la brasa del día sin saber qué era y acabamos repitiendo. Salimos oliendo a humo y felices.”', body: 'Marina R. · cena de viernes' },
          { eyebrow: '★★★★★', title: '“Reservé para seis un martes y nos trataron como si fuera Nochebuena. El arroz vale el viaje solo.”', body: 'Andrés T. · comida de equipo' },
        ],
      }),
      ctaSeed('cta-banner', {
        eyebrow: 'RESERVAS ABIERTAS',
        title: 'Esta noche puede ser especial',
        body: 'Elige tu hora y nosotros preparamos la mesa, la brasa y el resto.',
        actions: 'Reservar ahora · Ver la carta',
      }),
      contactSeed('contact-split', {
        eyebrow: 'DÓNDE ENCONTRARNOS',
        title: 'Visítanos',
        body: 'Estamos en el centro histórico, a dos calles de la plaza. Mesas para grupos con reserva previa.',
        action: 'Cómo llegar',
        detail: 'Martes a domingo · 13:00 a 16:00 y 20:00 a 23:30\nCalle del Horno 14 · Centro histórico\nReservas al +34 600 123 456\nhola@fuegoysal.com',
      }),
      footerSeed('Fuego y Sal', 'Cocina de temporada y barrio, sobre brasa de encina.', 'Carta · Reservas · Grupos · Instagram', {
        detail: 'Calle del Horno 14 · Centro histórico\nMartes a domingo · 13:00–16:00 y 20:00–23:30\n+34 600 123 456 · hola@fuegoysal.com',
        action: 'Reservar mesa',
      }),
    ],
  },
  {
    id: 'clay', name: 'Luna Atelier', categoryId: 'boutique', category: 'Boutique elegante', style: 'Editorial cálido',
    description: 'Una tienda refinada para presentar colección, oficio y atención personalizada.', bestFor: 'boutiques y marcas de moda',
    theme: { primary: '#b85d52', secondary: '#e9c67a', background: '#fff7ef', text: '#382a30', font: 'Manrope', radius: 26, buttonStyle: 'rounded', shadow: 'soft', spacing: 'comfortable' },
    starterSections: [
      navbarSeed('navbar-editorial', 'Luna Atelier', 'Colección · Atelier · Cuidados · Contacto', 'Ver colección', '#coleccion'),
      heroSeed('hero-editorial', {
        eyebrow: 'EDICIÓN LIMITADA · SERIES CORTAS',
        title: 'Prendas que se sienten',
        accent: 'como tuyas desde el primer día.',
        body: 'Piezas serenas, materiales honestos y producción en pequeñas series.',
        actions: 'Explorar colección · Guía de talla',
        proof: 'Más de 800 piezas entregadas · ★★★★★',
      }),
      seed('products', 'La colección esencial', 'Vestido Alba', 'Chaqueta Bruma', 'Bolso Linde'),
      seed('about', 'Hecho despacio, pensado para durar', 'Diseñamos y confeccionamos localmente con trazabilidad en cada material.', 'Mesa de trabajo de Luna Atelier'),
      seed('testimonials', 'Quienes ya hicieron suyo el estilo', '“La calidad se nota desde el primer uso.”', '“Una compra cercana y muy cuidada.”'),
      seed('cta', 'Encuentra tu próxima pieza favorita', 'Recibe una guía personal de talla y estilo.', 'Hablar con el atelier'),
      seed('contact', 'Visita el atelier', 'Citas de martes a sábado · Envíos a todo el país.', 'Agendar visita'),
      seed('footer', '', 'Luna Atelier · Diseño local, series pequeñas.'),
    ],
  },
  {
    id: 'brutal', name: 'RUIDO®', categoryId: 'creative-studio', category: 'Estudio creativo', style: 'Brutalismo expresivo',
    description: 'Tipografía directa y contrastes firmes para un estudio con una voz propia.', bestFor: 'agencias y estudios creativos',
    theme: { primary: '#ff3b00', secondary: '#d8ff00', background: '#f7f3eb', text: '#050505', font: 'Space Grotesk', radius: 0, buttonStyle: 'square', shadow: 'strong', spacing: 'compact' },
    starterSections: [
      navbarSeed('navbar-dark', 'RUIDO®', 'Trabajo · Estudio · Manifiesto · Contacto', 'Ver trabajo', '#trabajo'),
      heroSeed('hero-dark-glow', {
        eyebrow: 'SIN RELLENO',
        title: 'Ideas que entran',
        accent: 'rompiendo la puerta.',
        body: 'Identidad, campañas y experiencias digitales para marcas con algo que decir.',
        actions: 'Empezar proyecto · Manifiesto',
        proof: '14 años · 90 marcas · 0 plantillas',
      }),
      seed('services', 'Lo que hacemos', 'Estrategia de marca', 'Identidad visual', 'Dirección digital'),
      seed('gallery', 'Trabajo reciente', 'Galería de identidades y campañas'),
      seed('testimonials', 'Clientes sin discurso preparado', '“Encontraron la idea que llevábamos meses buscando.”', '“El sistema funciona tan fuerte como la campaña.”'),
      seed('cta', 'Tu próxima idea necesita espacio', 'Cuéntanos qué quieres cambiar y por qué importa ahora.', 'Empezar proyecto'),
      seed('contact', 'Hablemos sin presentación', 'Bogotá · Proyectos en toda Latinoamérica.', 'Escribir al estudio'),
      seed('footer', '', 'RUIDO® · Independiente desde Bogotá.'),
    ],
  },
  {
    id: 'glass', name: 'Nimbo', categoryId: 'saas', category: 'SaaS tecnológico', style: 'Glassmorphism claro',
    description: 'Capas luminosas y jerarquía precisa para explicar un producto digital.', bestFor: 'SaaS y startups',
    theme: { primary: '#6558f5', secondary: '#78dcff', background: '#eef5ff', text: '#17203a', font: 'Inter', radius: 24, buttonStyle: 'pill', shadow: 'soft', spacing: 'comfortable' },
    starterSections: [
      navbarSeed('navbar-simple', 'Nimbo', 'Producto · Precios · Clientes · Recursos', 'Solicitar demo', '#demo'),
      heroSeed('hero-centered', {
        eyebrow: 'NUEVA VERSIÓN',
        title: 'Tu equipo, sincronizado',
        accent: 'de verdad.',
        body: 'Planifica, conversa y entrega desde un espacio que todos entienden.',
        actions: 'Probar gratis · Ver recorrido',
        proof: '2 400 equipos ya trabajan así · ★★★★★',
      }),
      seed('features', 'Todo el trabajo en una vista', 'Proyectos claros\nConversaciones con contexto\nMétricas en tiempo real', 'Panel de producto Nimbo'),
      seed('benefits', 'Menos seguimiento. Más avance.', 'Decisiones visibles para todos', 'Automatizaciones sin código', 'Un ritmo sostenible'),
      seed('testimonials', 'Equipos que recuperaron el foco', '“Ahora todos sabemos qué sigue y por qué.”', '“Reducimos las reuniones de estado a la mitad.”'),
      seed('cta', 'Haz espacio para el trabajo importante', 'Configura tu primer proyecto en menos de cinco minutos.', 'Crear espacio'),
      seed('contact', '¿Quieres verlo con tu equipo?', 'Una demo breve, adaptada a tu forma de trabajar.', 'Reservar demo'),
      seed('footer', '', 'Nimbo · Producto digital para equipos modernos.'),
    ],
  },
] as const;

export const SECTIONS: readonly SectionDefinition[] = [
  { type: 'header', name: 'Navbar', description: 'Marca, navegación y acción principal.', blocks: ['heading', 'button'] },
  { type: 'hero', name: 'Hero', description: 'Mensaje principal con llamada a la acción.', blocks: ['badge', 'heading', 'text', 'button-group'] },
  { type: 'benefits', name: 'Beneficios', description: 'Tres razones claras para elegirte.', blocks: ['subheading', 'card', 'card', 'card'] },
  { type: 'services', name: 'Servicios', description: 'Servicios organizados en tarjetas editables.', blocks: ['heading', 'card', 'card', 'card'] },
  { type: 'products', name: 'Productos', description: 'Productos destacados listos para personalizar.', blocks: ['heading', 'card', 'card', 'card'] },
  { type: 'about', name: 'Sobre nosotros', description: 'Historia, propósito y una imagen cercana.', blocks: ['heading', 'text', 'image'] },
  { type: 'features', name: 'Características', description: 'Capacidades con lista y apoyo visual.', blocks: ['heading', 'list', 'image'] },
  { type: 'gallery', name: 'Galería', description: 'Selección visual de trabajos o productos.', blocks: ['heading', 'gallery'] },
  { type: 'testimonials', name: 'Testimonios', description: 'Prueba social en tarjetas breves.', blocks: ['heading', 'card', 'card'] },
  { type: 'pricing', name: 'Precios', description: 'Oferta y precio sin tablas complejas.', blocks: ['heading', 'card', 'button'] },
  { type: 'faq', name: 'FAQ', description: 'Preguntas frecuentes en una lista.', blocks: ['heading', 'list'] },
  { type: 'contact', name: 'Contacto', description: 'Canal de contacto y siguiente paso.', blocks: ['heading', 'text', 'button'] },
  { type: 'cta', name: 'CTA', description: 'Cierre enfocado en una acción.', blocks: ['heading', 'text', 'button'] },
  { type: 'footer', name: 'Footer', description: 'Cierre, enlaces y nota de marca.', blocks: ['divider', 'text'] },
] as const;

export const BLOCKS: readonly BlockDefinition[] = [
  { type: 'heading', name: 'Título', icon: 'T', description: 'Título principal' },
  { type: 'subheading', name: 'Subtítulo', icon: 'S', description: 'Título secundario' },
  { type: 'text', name: 'Texto', icon: '¶', description: 'Párrafo de contenido' },
  { type: 'image', name: 'Imagen', icon: '▧', description: 'Imagen reemplazable' },
  { type: 'button', name: 'Botón', icon: '↗', description: 'Acción con enlace' },
  { type: 'button-group', name: 'Grupo botones', icon: '⇥', description: 'Dos acciones juntas' },
  { type: 'card', name: 'Tarjeta', icon: '▢', description: 'Contenido destacado' },
  { type: 'icon', name: 'Ícono', icon: '✦', description: 'Símbolo visual' },
  { type: 'badge', name: 'Etiqueta', icon: '●', description: 'Etiqueta breve' },
  { type: 'list', name: 'Lista', icon: '☷', description: 'Lista de puntos' },
  { type: 'divider', name: 'Separador', icon: '—', description: 'Línea divisoria' },
  { type: 'spacer', name: 'Espaciador', icon: '↕', description: 'Espacio vertical' },
  { type: 'container', name: 'Contenedor', icon: '□', description: 'Grupo que acepta elementos' },
  { type: 'columns', name: 'Columnas', icon: '▥', description: 'Dos columnas con contenido' },
  { type: 'gallery', name: 'Galería', icon: '▦', description: 'Cuadrícula visual' },
] as const;

/**
 * El estilo por omisión lo define el modelo compartido: la traducción de ida y
 * vuelta con el documento v3 depende de saber cuál es el valor omitido, así que
 * tener dos copias haría que la proyección discrepara del catálogo.
 */
export { DEFAULT_BLOCK_STYLE } from '@redpoll/site-model';

export function templateById(id: TemplateId): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES.find((template) => template.id === 'glass')!;
}

export function sectionByType(type: SectionType): SectionDefinition {
  return SECTIONS.find((section) => section.type === type) ?? SECTIONS[1]!;
}

export function blockByType(type: BlockType): BlockDefinition {
  return BLOCKS.find((block) => block.type === type) ?? BLOCKS[0]!;
}
