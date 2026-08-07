import { SITE_DOCUMENT_VERSION } from '@redpoll/site-model';
import type { SiteDocumentV3, SiteNode } from '@redpoll/site-model';

import {
  findClashes, fingerprint, heroReuse, identityOf, matchesQuery, pageCount,
  searchTemplates, sortTemplates, type TemplateManifest,
} from './template-manifest';

const seccion = (id: string, role: string, children: SiteNode[] = []): SiteNode => ({
  id, type: 'section', name: role, role, children,
} as SiteNode);

function documento(extra: Partial<SiteDocumentV3> = {}, secciones = [seccion('s1', 'hero'), seccion('s2', 'features')]): SiteDocumentV3 {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'd1', name: 'Sitio', slug: 'sitio', templateId: 'minimal',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    theme: {}, assets: [], settings: { locale: 'es', navigationFromPages: true },
    shell: {
      header: { id: 'h', type: 'row', name: 'Header', children: [{ id: 'hb', type: 'heading', name: 'Marca', text: 'Marca', level: 2 }] },
      footer: { id: 'f', type: 'row', name: 'Footer', children: [] },
    },
    pages: [{
      id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0,
      navigation: { visible: true, label: 'Inicio' }, sections: secciones,
    }],
    ...extra,
  } as SiteDocumentV3;
}

const ficha = (extra: Partial<TemplateManifest> = {}): TemplateManifest => ({
  id: 't1', version: 1, name: 'Brasa', category: 'restaurante',
  industry: ['restaurante', 'hostelería'], styleTags: ['editorial', 'calido'],
  interactionTags: ['carrusel', 'formulario'],
  description: 'Carta, reservas y ambiente para un asador de barrio.',
  shortDescription: 'Asador de barrio.',
  pages: [
    { title: 'Inicio', slug: '/', purpose: 'La primera impresión.' },
    { title: 'Carta', slug: '/carta', purpose: 'Los platos por secciones.' },
  ],
  colorMode: 'light', complexity: 'professional', interactionLevel: 'dynamic',
  featured: false, isNew: false, themePresetId: 'clay',
  previewAsset: 'brasa.png', mobilePreviewAsset: 'brasa-movil.png',
  factory: () => documento(),
  ...extra,
});

describe('Manifiesto de plantilla', () => {
  it('la ficha no lleva el documento dentro: lo produce cuando se le pide', () => {
    let construido = 0;
    const manifiesto = ficha({ factory: () => { construido += 1; return documento(); } });

    // Listar la galería no debe construir treinta y seis árboles.
    expect(construido).toBe(0);
    expect(manifiesto.factory().schemaVersion).toBe(SITE_DOCUMENT_VERSION);
    expect(construido).toBe(1);
  });

  it('el número de páginas sale del manifiesto, no se escribe dos veces', () => {
    expect(pageCount(ficha())).toBe(2);
  });
});

describe('Huella estructural', () => {
  it('mira la anatomía, no el texto ni la paleta', () => {
    const claro = documento({ theme: { primary: '#fff' } as never });
    const oscuro = documento({ theme: { primary: '#000' } as never, templateId: 'brutal' });

    // Repintar no hace una plantilla nueva, y la huella lo dice.
    expect(fingerprint(claro)).toEqual(fingerprint(oscuro));
  });

  it('distingue dos portadas con distinta secuencia de secciones', () => {
    const uno = fingerprint(documento());
    const otro = fingerprint(documento({}, [seccion('s1', 'hero'), seccion('s2', 'testimonials'), seccion('s3', 'cta')]));

    expect(uno.homeSequence).not.toBe(otro.homeSequence);
  });

  it('recoge las rejillas y las interacciones de todo el sitio, sin repetir', () => {
    const print = fingerprint(documento({}, [
      seccion('s1', 'hero', [
        { id: 'g1', type: 'grid', name: 'Rejilla', columns: { mobile: 1, tablet: 2, desktop: 3 }, children: [] } as SiteNode,
        { id: 'tb', type: 'tabs', name: 'Pestañas', children: [] } as SiteNode,
      ]),
      seccion('s2', 'galeria', [{ id: 'tb2', type: 'tabs', name: 'Más pestañas', children: [] } as SiteNode]),
    ]));

    expect(print.interactions).toBe('tabs');
    expect(print.gridPattern).toContain('grid:');
  });

  it('la huella cuenta las páginas y su orden', () => {
    const print = fingerprint(documento({
      pages: [
        { id: 'p1', title: 'Inicio', slug: '/', home: true, order: 0, navigation: { visible: true, label: 'Inicio' }, sections: [seccion('s1', 'hero')] },
        { id: 'p2', title: 'Carta', slug: '/carta', home: false, order: 1, navigation: { visible: true, label: 'Carta' }, sections: [] },
      ],
    } as Partial<SiteDocumentV3>));

    expect(print.pages).toBe(2);
    expect(print.pageShape).toBe('/,/carta');
  });
});

describe('Detección de plantillas clonadas', () => {
  const identidad = (id: string, extra: Partial<ReturnType<typeof identityOf>> = {}) => ({
    ...identityOf(ficha({ id }), documento()), ...extra,
  });

  it('dos plantillas iguales en los cinco rasgos se denuncian', () => {
    const choques = findClashes([identidad('a'), identidad('b')]);

    expect(choques.length).toBe(1);
    expect(choques[0]!.reason).toContain('mismo hero');
  });

  it('basta con que cambie uno de los cinco para que sean distintas', () => {
    expect(findClashes([identidad('a'), identidad('b', { themePresetId: 'brutal' })])).toEqual([]);
    expect(findClashes([identidad('a'), identidad('b', { homeSequence: 'hero>precios>faq' })])).toEqual([]);
    expect(findClashes([identidad('a'), identidad('b', { interactions: 'tabs|timeline' })])).toEqual([]);
  });

  it('cuenta cuántas plantillas repiten un mismo hero', () => {
    const cuenta = heroReuse([identidad('a'), identidad('b'), identidad('c', { hero: 'section>image' })]);

    expect(Math.max(...Object.values(cuenta))).toBe(2);
  });
});

describe('Galería', () => {
  const BIBLIOTECA = [
    ficha({ id: 'a', name: 'Brasa', featured: true, category: 'restaurante' }),
    ficha({
      id: 'b', name: 'Atelier', category: 'boutique', styleTags: ['minimal'],
      interactionTags: ['galeria'], colorMode: 'dark', complexity: 'immersive',
      interactionLevel: 'immersive', isNew: true,
      pages: [{ title: 'Inicio', slug: '/', purpose: 'Portada.' }],
      description: 'Una boutique de autor con galería a pantalla completa.',
    }),
    ficha({
      id: 'c', name: 'Zenit', category: 'agencia', styleTags: ['brutalista'],
      interactionTags: ['acordeon'], interactionLevel: 'calm',
      pages: [
        { title: 'Inicio', slug: '/', purpose: 'Portada.' },
        { title: 'Casos', slug: '/casos', purpose: 'Trabajo.' },
        { title: 'Contacto', slug: '/contacto', purpose: 'Hablar.' },
      ],
      description: 'Servicios y casos para una agencia independiente.',
    }),
  ];

  it('buscar mira nombre, descripción, industria y etiquetas, sin acentos', () => {
    expect(searchTemplates(BIBLIOTECA, { text: 'GALERIA' }).map((m) => m.id)).toEqual(['b']);
    expect(searchTemplates(BIBLIOTECA, { text: 'hosteleria' }).map((m) => m.id)).toContain('a');
    expect(searchTemplates(BIBLIOTECA, { text: 'agencia independiente' }).map((m) => m.id)).toEqual(['c']);
  });

  it('filtra por categoría, estilo, interacción, modo de color y complejidad', () => {
    expect(searchTemplates(BIBLIOTECA, { category: 'boutique' }).map((m) => m.id)).toEqual(['b']);
    expect(searchTemplates(BIBLIOTECA, { style: 'brutalista' }).map((m) => m.id)).toEqual(['c']);
    expect(searchTemplates(BIBLIOTECA, { interaction: 'acordeon' }).map((m) => m.id)).toEqual(['c']);
    expect(searchTemplates(BIBLIOTECA, { colorMode: 'dark' }).map((m) => m.id)).toEqual(['b']);
    expect(searchTemplates(BIBLIOTECA, { complexity: 'immersive' }).map((m) => m.id)).toEqual(['b']);
    expect(searchTemplates(BIBLIOTECA, { category: 'todas' }).length).toBe(3);
  });

  it('filtra por número de páginas, que es lo que separa una landing de un sitio', () => {
    expect(searchTemplates(BIBLIOTECA, { minPages: 2 }).map((m) => m.id).sort()).toEqual(['a', 'c']);
  });

  it('los filtros se combinan', () => {
    expect(searchTemplates(BIBLIOTECA, { text: 'brasa', category: 'boutique' })).toEqual([]);
    expect(searchTemplates(BIBLIOTECA, { minPages: 3, style: 'brutalista' }).map((m) => m.id)).toEqual(['c']);
  });

  it('ordena por destacadas, novedad, nombre, páginas e interacción', () => {
    expect(sortTemplates(BIBLIOTECA, 'destacadas')[0]!.id).toBe('a');
    expect(sortTemplates(BIBLIOTECA, 'nuevas')[0]!.id).toBe('b');
    expect(sortTemplates(BIBLIOTECA, 'nombre').map((m) => m.name)).toEqual(['Atelier', 'Brasa', 'Zenit']);
    expect(sortTemplates(BIBLIOTECA, 'paginas')[0]!.id).toBe('c');
    expect(sortTemplates(BIBLIOTECA, 'interaccion')[0]!.id).toBe('b');
  });

  it('sin consulta se devuelve la biblioteca entera', () => {
    expect(searchTemplates(BIBLIOTECA).length).toBe(3);
    expect(matchesQuery(BIBLIOTECA[0]!, { text: '   ' })).toBe(true);
  });
});
