import { SITE_DOCUMENT_VERSION, type BeforeAfterNode, type CarouselImage, type ImageCarouselNode, type ModalNode, type SiteDocumentV3, type SiteNode } from '@redpoll/site-model';

const assetId = 'builtin:fuego-y-sal:hero-food';

function heading(id: string, text: string, level: 1 | 2 | 3 = 2, role?: string): SiteNode {
  return { id, type: 'heading', name: text, text, level, ...(role ? { role } : {}) } as SiteNode;
}

function paragraph(id: string, text: string, role?: string): SiteNode {
  return { id, type: 'paragraph', name: text, text, ...(role ? { role } : {}) } as SiteNode;
}

function button(id: string, label: string, href: string): SiteNode {
  return { id, type: 'button', name: label, label, emphasis: 'primary', link: { kind: 'external', href } } as SiteNode;
}

function stack(id: string, name: string, children: SiteNode[]): SiteNode {
  return { id, type: 'stack', name, direction: 'vertical', children } as SiteNode;
}

function card(id: string, name: string, children: SiteNode[]): SiteNode {
  return { id, type: 'card', name, children } as SiteNode;
}

function image(id: string, alt: string, caption: string, focalX: number, focalY: number): CarouselImage {
  return { id, assetId, alt, caption, fit: 'cover', ratio: '16:9', focalX, focalY };
}

function slide(id: string, name: string, children: SiteNode[]): SiteNode {
  return { id, type: 'slide', name, children } as SiteNode;
}

function tab(id: string, label: string, children: SiteNode[], disabled = false): SiteNode {
  return { id, type: 'tab', name: label, label, ...(disabled ? { disabled: true } : {}), children } as SiteNode;
}

function accordionItem(id: string, title: string, children: SiteNode[]): SiteNode {
  return { id, type: 'accordionItem', name: title, title, children } as SiteNode;
}

function timelineItem(id: string, title: string, eyebrow: string, date: string, children: SiteNode[]): SiteNode {
  return { id, type: 'timelineItem', name: title, title, eyebrow, date, children } as SiteNode;
}

function modal(children: SiteNode[]): ModalNode {
  return {
    id: 'modal-showcase',
    type: 'modal',
    name: 'Modal',
    triggerLabel: 'Abrir modal',
    title: 'Modal funcional',
    size: 'wide',
    children,
  };
}

function beforeAfter(before: SiteNode[], after: SiteNode[]): BeforeAfterNode {
  return {
    id: 'before-after-showcase',
    type: 'beforeAfter',
    name: 'Antes y despues',
    beforeLabel: 'Antes',
    afterLabel: 'Despues',
    split: 56,
    direction: 'horizontal',
    children: [
      { id: 'before-panel', type: 'card', name: 'Antes', children: before } as SiteNode,
      { id: 'after-panel', type: 'card', name: 'Despues', children: after } as SiteNode,
    ],
  };
}

function stat(id: string, value: string, label: string): SiteNode {
  return { id, type: 'stat', name: label, value, label } as SiteNode;
}

function interactiveSections(): SiteDocumentV3['pages'][number]['sections'] {
  const imageCarousel: ImageCarouselNode = {
    id: 'image-carousel',
    type: 'imageCarousel',
    name: 'Carrusel de imagenes',
    lightbox: true,
    images: [
      image('img-1', 'Plato a la brasa', 'Imagen 1', 50, 35),
      image('img-2', 'Detalle del plato', 'Imagen 2', 36, 58),
      image('img-3', 'Mesa servida', 'Imagen 3', 54, 50),
    ],
    behaviour: { arrows: true, indicators: true, autoplay: true, interval: 4500, loop: true },
    children: [],
  };

  return [
    {
      id: 'intro',
      type: 'section',
      name: 'Intro',
      anchor: 'intro',
      children: [
        {
          id: 'intro-container',
          type: 'container',
          name: 'Contenido',
          children: [
            stack('intro-stack', 'Intro stack', [
              { id: 'intro-badge', type: 'badge', name: 'Etiqueta', text: 'COMPONENTES INTERACTIVOS' } as SiteNode,
              heading('intro-title', 'Interaccion real, no maqueta', 1),
              paragraph('intro-copy', 'Este recorrido muestra carruseles, slider, tabs, accordion, timeline, before/after, modal, lightbox y contadores dentro del mismo renderer unico.'),
            ]),
          ],
        },
      ],
    },
    {
      id: 'media',
      type: 'section',
      name: 'Media',
      anchor: 'media',
      children: [
        {
          id: 'media-container',
          type: 'container',
          name: 'Contenido',
          children: [
            stack('media-stack', 'Media stack', [
              heading('media-title', 'Carrusel de imagenes y lightbox', 2),
              paragraph('media-copy', 'Flechas, puntos, teclado, autoplay y visor ampliado conviven sin persistir el estado de ejecucion.'),
              imageCarousel,
            ]),
          ],
        },
      ],
    },
    {
      id: 'series',
      type: 'section',
      name: 'Series',
      anchor: 'series',
      children: [
        {
          id: 'series-container',
          type: 'container',
          name: 'Contenido',
          children: [
            stack('series-stack', 'Series stack', [
              heading('series-title', 'Carrusel de cards y slider de contenido', 2),
              paragraph('series-copy', 'La serie de cards reutiliza el layout carousel. El slider muestra diapositivas con nodos editables reales.'),
              {
                id: 'card-carousel',
                type: 'collection',
                name: 'Casos',
                layout: 'carousel',
                columns: 3,
                children: [
                  card('card-1', 'Card 1', [heading('card-1-h', 'Servicios', 3), paragraph('card-1-p', 'Ruta clara, contenido corto y accion visible.'), button('card-1-b', 'Ver mas', '#')]),
                  card('card-2', 'Card 2', [heading('card-2-h', 'Producto', 3), paragraph('card-2-p', 'Fotografia, descripcion y decision rapida.'), button('card-2-b', 'Elegir', '#')]),
                  card('card-3', 'Card 3', [heading('card-3-h', 'Proyecto', 3), paragraph('card-3-p', 'Historia, resultados y contexto de uso.'), button('card-3-b', 'Abrir caso', '#')]),
                ],
              } as SiteNode,
              {
                id: 'content-slider',
                type: 'slider',
                name: 'Slider de contenido',
                behaviour: { arrows: true, indicators: true, autoplay: false, loop: true, interval: 4000, perView: { mobile: 1, tablet: 1, desktop: 1 } },
                children: [
                  slide('slide-1', 'Primera diapositiva', [stack('slide-1-stack', 'Slide 1', [heading('slide-1-h', 'Paso 1', 3), paragraph('slide-1-p', 'Un hero editorial con texto, boton y una imagen real.'), button('slide-1-b', 'Abrir', '#intro')])]),
                  slide('slide-2', 'Segunda diapositiva', [stack('slide-2-stack', 'Slide 2', [heading('slide-2-h', 'Paso 2', 3), paragraph('slide-2-p', 'Cada panel es una composicion completa, no un bloque plano.'), button('slide-2-b', 'Siguiente', '#media')])]),
                  slide('slide-3', 'Tercera diapositiva', [stack('slide-3-stack', 'Slide 3', [heading('slide-3-h', 'Paso 3', 3), paragraph('slide-3-p', 'El teclado y el tactil siguen el mismo flujo.'), button('slide-3-b', 'Revisar', '#timeline')])]),
                ],
              } as SiteNode,
            ]),
          ],
        },
      ],
    },
    {
      id: 'content-layouts',
      type: 'section',
      name: 'Layouts',
      anchor: 'layouts',
      children: [
        {
          id: 'layout-container',
          type: 'container',
          name: 'Contenido',
          children: [
            stack('layout-stack', 'Layout stack', [
              heading('layout-title', 'Tabs, accordion y timeline', 2),
              paragraph('layout-copy', 'Panes con ARIA, teclado y contenido anidable. El timeline cambia de forma segun la variante, pero conserva el mismo contrato.'),
              {
                id: 'tabs-showcase',
                type: 'tabs',
                name: 'Tabs',
                defaultTab: 0,
                children: [
                  tab('tab-1', 'Resumen', [stack('tab-1-stack', 'Tab 1', [heading('tab-1-h', 'Resumen rapido', 3), paragraph('tab-1-p', 'Ideal para una presentacion breve con nodos reales dentro del panel.')])]),
                  tab('tab-2', 'Detalles', [stack('tab-2-stack', 'Tab 2', [heading('tab-2-h', 'Detalles', 3), paragraph('tab-2-p', 'Aqui cabe contenido largo, listas y botones sin perder accesibilidad.')])]),
                  tab('tab-3', 'Desactivada', [paragraph('tab-3-p', 'Esta pestaña está deshabilitada para probar teclado y navegación.')], true),
                ],
              } as SiteNode,
              {
                id: 'accordion-showcase',
                type: 'accordion',
                name: 'Accordion',
                multiple: true,
                firstOpen: true,
                icon: 'chevron',
                children: [
                  accordionItem('acc-1', 'Primera pregunta', [paragraph('acc-1-p', 'La apertura multiple convive con contenido anidable.')]),
                  accordionItem('acc-2', 'Segunda pregunta', [stack('acc-2-stack', 'Accordion inner', [heading('acc-2-h', 'Respuesta anidada', 3), paragraph('acc-2-p', 'Un item puede contener varios nodos reales.')])]),
                  accordionItem('acc-3', 'Tercera pregunta', [paragraph('acc-3-p', 'El estado de apertura no se guarda en el documento.')]),
                ],
              } as SiteNode,
              {
                id: 'timeline-showcase',
                type: 'timeline',
                name: 'Timeline',
                variant: 'vertical',
                children: [
                  timelineItem('time-1', 'Descubrir', 'Fase 01', 'Semana 1', [paragraph('time-1-p', 'Mapa de contenido y decisiones de estructura.')]),
                  timelineItem('time-2', 'Construir', 'Fase 02', 'Semana 2', [paragraph('time-2-p', 'Slider, tabs, accordion y cards con comportamiento real.')]),
                  timelineItem('time-3', 'Pulir', 'Fase 03', 'Semana 3', [paragraph('time-3-p', 'Accesibilidad, teclado y responsive en escritorio y tactil.')]),
                ],
              } as SiteNode,
              {
                id: 'timeline-horizontal',
                type: 'timeline',
                name: 'Timeline horizontal',
                variant: 'horizontal',
                children: [
                  timelineItem('time-h-1', 'Plan', 'Paso 1', '01', [paragraph('time-h-1-p', 'Horizontal en desktop y vertical en mobile.')]),
                  timelineItem('time-h-2', 'Diseño', 'Paso 2', '02', [paragraph('time-h-2-p', 'Los nodos hijos siguen siendo editables.')]),
                  timelineItem('time-h-3', 'Entrega', 'Paso 3', '03', [paragraph('time-h-3-p', 'El renderer conserva una sola fuente de verdad.')]),
                ],
              } as SiteNode,
            ]),
          ],
        },
      ],
    },
    {
      id: 'compare',
      type: 'section',
      name: 'Compare',
      anchor: 'compare',
      children: [
        {
          id: 'compare-container',
          type: 'container',
          name: 'Contenido',
          children: [
            stack('compare-stack', 'Compare stack', [
              heading('compare-title', 'Before / after, modal y contadores', 2),
              paragraph('compare-copy', 'El comparador usa un control range real. El modal se abre y se cierra sin contaminar la persistencia.'),
              beforeAfter(
                [stack('before-stack', 'Antes stack', [heading('before-h', 'Antes', 3), paragraph('before-p', 'Bloques sueltos, poco ritmo y sin jerarquia clara.'), button('before-b', 'Editar', '#')])],
                [stack('after-stack', 'After stack', [heading('after-h', 'Despues', 3), paragraph('after-p', 'Composicion editorial, mejor densidad y jerarquia visible.'), button('after-b', 'Revisar', '#')])],
              ),
              modal([
                stack('modal-stack', 'Modal content', [
                  heading('modal-h', 'Dialogo funcional', 3),
                  paragraph('modal-p', 'El overlay abre solo cuando el usuario pulsa el boton. Escape y el boton de cerrar lo recogen.'),
                ]),
              ]),
              {
                id: 'stats-grid',
                type: 'grid',
                name: 'Stats',
                columns: { mobile: 1, tablet: 2, desktop: 3 },
                children: [
                  stat('stat-1', '128', 'sitios creados'),
                  stat('stat-2', '96%', 'accesibilidad aprobada'),
                  stat('stat-3', '24h', 'tiempo de respuesta'),
                ],
              } as SiteNode,
            ]),
          ],
        },
      ],
    },
  ];
}

export function interactiveDemoDocument(): SiteDocumentV3 {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'interactive-demo',
    name: 'Componentes interactivos',
    slug: 'componentes-interactivos',
    templateId: 'maximal',
    createdAt: '2026-08-06T00:00:00.000Z',
    updatedAt: '2026-08-06T00:00:00.000Z',
    theme: {
      primary: '#0f766e',
      secondary: '#f97316',
      background: '#f7f5ef',
      text: '#14213d',
      font: 'Space Grotesk',
      radius: 18,
      buttonStyle: 'pill',
      shadow: 'strong',
      spacing: 'airy',
    },
    shell: {
      banner: {
        id: 'banner', type: 'group', name: 'Banner',
        children: [{ id: 'banner-text', type: 'paragraph', name: 'Aviso', text: 'Bloque 09: componentes interactivos en una sola pagina.' }],
      },
      header: {
        id: 'header', type: 'row', name: 'Header',
        children: [
          { id: 'brand', type: 'heading', name: 'Marca', text: 'Redpoll Lab', level: 2, role: 'brand' },
          { id: 'header-note', type: 'badge', name: 'Estado', text: 'EVIDENCIA VISUAL' },
        ],
      },
      footer: {
        id: 'footer', type: 'stack', name: 'Footer',
        children: [
          { id: 'footer-title', type: 'heading', name: 'Titulo', text: 'Componentes interactivos', level: 2 },
          { id: 'footer-copy', type: 'paragraph', name: 'Copia', text: 'Las interacciones no viven en la persistencia. Solo el contenido y la configuracion.' },
        ],
      },
    },
    pages: [{
      id: 'page-home',
      title: 'Interactivos',
      slug: '/',
      home: true,
      order: 0,
      navigation: { visible: true, label: 'Interactivos', order: 0 },
      sections: interactiveSections(),
    }],
    assets: [{ id: assetId, kind: 'image', alt: 'Corte a la parrilla con tomates asados, papas y romero' }],
    settings: { locale: 'es', navigationFromPages: true },
  };
}
