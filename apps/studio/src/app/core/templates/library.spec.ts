import {
  MAX_NODE_DEPTH, SITE_DOCUMENT_VERSION, brokenLinks, nodeChildren, siteNavigation,
  validateSiteDocument, validationErrors,
} from '@redpoll/site-model';
import type { SiteDocumentV3, SiteNode } from '@redpoll/site-model';

import { TEMPLATE_LIBRARY } from './index';
import { TEMPLATE_CATEGORIES, fingerprint, findClashes, heroReuse, identityOf } from '../template-manifest';

/**
 * Pruebas de la biblioteca entera.
 *
 * No comprueban que las plantillas «se vean bien» —eso no se puede afirmar desde
 * una prueba— sino lo que sí es verificable y es justo lo que se degrada solo:
 * que cada documento sea válido, que no enlace a páginas que no existen, que use
 * nodos que el renderer sabe dibujar, y que ninguna pareja sea la misma
 * plantilla repintada.
 */

/** Un documento por plantilla, construido una vez para toda la suite. */
const DOCUMENTS: ReadonlyMap<string, SiteDocumentV3> = new Map(
  TEMPLATE_LIBRARY.map((manifest) => [manifest.id, manifest.factory()] as const),
);

function documentOf(id: string): SiteDocumentV3 {
  const document = DOCUMENTS.get(id);
  if (!document) throw new Error(`La plantilla ${id} no produjo documento.`);
  return document;
}

function everyNode(document: SiteDocumentV3): SiteNode[] {
  const found: SiteNode[] = [];
  const walk = (node: SiteNode): void => {
    found.push(node);
    for (const child of nodeChildren(node)) walk(child);
  };
  for (const page of document.pages) for (const section of page.sections) walk(section);
  for (const piece of [document.shell.banner, document.shell.header, document.shell.footer]) {
    if (piece) walk(piece);
  }
  return found;
}

function depthOf(node: SiteNode, depth = 1): number {
  const children = nodeChildren(node);
  return children.length ? Math.max(...children.map((child) => depthOf(child, depth + 1))) : depth;
}

/**
 * Tipos que el lienzo del editor **no** sabe dibujar todavía y que el renderer
 * resuelve como caja genérica. Una plantilla que los use está enseñando algo que
 * el usuario no puede tocar, así que se prohíben.
 */
const UNRENDERABLE = new Set(['carousel', 'gallery']);

describe('Biblioteca de plantillas', () => {
  it('tiene nueve categorías con cuatro plantillas cada una', () => {
    expect(TEMPLATE_LIBRARY.length).toBe(36);
    for (const category of TEMPLATE_CATEGORIES) {
      const familia = TEMPLATE_LIBRARY.filter((manifest) => manifest.category === category);
      expect(`${category}: ${familia.length}`).toBe(`${category}: 4`);
    }
  });

  it('ningún identificador ni nombre se repite', () => {
    const ids = TEMPLATE_LIBRARY.map((manifest) => manifest.id);
    const nombres = TEMPLATE_LIBRARY.map((manifest) => manifest.name);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(nombres).size).toBe(nombres.length);
  });

  it('la ficha no construye el documento hasta que se le pide', () => {
    // `factory` es una función, no un documento ya montado: listar treinta y seis
    // fichas en la galería no debe armar treinta y seis árboles.
    for (const manifest of TEMPLATE_LIBRARY) expect(typeof manifest.factory).toBe('function');
  });
});

/**
 * Todo lo comprobable de una plantilla, en un solo recorrido.
 *
 * Se agrupa en una prueba por plantilla y no en once porque son treinta y seis:
 * cuatrocientas pruebas de un solo `expect` cargan el arranque de la suite lo
 * suficiente como para que las pruebas de componente, que sí necesitan jsdom,
 * empiecen a agotar su tiempo por contención. El diagnóstico no se pierde: la
 * prueba devuelve **todos** los defectos de esa plantilla a la vez, que además
 * es más útil que enterarse de uno por corrida.
 */
function defectsOf(id: string, manifest: (typeof TEMPLATE_LIBRARY)[number]): string[] {
  const document = documentOf(id);
  const defects: string[] = [];
  const note = (condition: boolean, message: string): void => { if (!condition) defects.push(message); };

  const validation = validateSiteDocument(document);
  note(validation.valid, `documento inválido: ${validationErrors(validation).join(' | ')}`);
  note(document.schemaVersion === SITE_DOCUMENT_VERSION, `versión de esquema ${document.schemaVersion}`);

  // Una sola página es una landing, no un sitio: el bloque pide sitios.
  note(document.pages.length >= 3, `sólo ${document.pages.length} páginas`);
  note(document.pages.filter((page) => page.home).length === 1, 'no hay exactamente una portada');
  note(siteNavigation(document).length >= 3, 'la navegación derivada tiene menos de tres entradas');

  note(Boolean(document.shell.header), 'sin cabecera en el shell');
  note(Boolean(document.shell.footer), 'sin pie en el shell');
  // Si la cabecera viviera en la portada, una página nueva nacería descabezada.
  for (const page of document.pages) {
    note(!page.sections.some((section) => section.role === 'header'), `${page.slug} lleva la cabecera dentro de la página`);
    note(page.sections.length > 0, `${page.slug} no tiene ninguna sección`);
  }

  const roto = brokenLinks(document);
  note(roto.length === 0, `enlaces internos rotos: ${roto.length}`);

  const nodes = everyNode(document);
  const noDibujables = nodes.filter((node) => UNRENDERABLE.has(node.type)).map((node) => node.type);
  note(noDibujables.length === 0, `usa nodos que el renderer no dibuja: ${[...new Set(noDibujables)].join(', ')}`);

  const profundos = document.pages.flatMap((page) =>
    page.sections.filter((section) => depthOf(section) > MAX_NODE_DEPTH).map((section) => `${page.slug}:${section.name}`));
  note(profundos.length === 0, `secciones que superan ${MAX_NODE_DEPTH} niveles: ${profundos.join(', ')}`);

  const declarados = new Set(document.assets.map((asset) => asset.id));
  const huerfanos = nodes
    .filter((node): node is SiteNode & { assetId: string } => typeof (node as { assetId?: unknown }).assetId === 'string')
    .map((node) => node.assetId)
    .filter((assetId) => !declarados.has(assetId));
  note(huerfanos.length === 0, `medios sin declarar en el catálogo: ${[...new Set(huerfanos)].join(', ')}`);

  note(manifest.pages.length === document.pages.length, 'la ficha promete un número de páginas distinto del que trae');
  note(
    manifest.pages.map((page) => page.slug).join(',') === document.pages.map((page) => page.slug).join(','),
    'las direcciones de la ficha no coinciden con las del documento',
  );

  const textos = nodes
    .map((node) => (node as { text?: string; label?: string; title?: string }).text
      ?? (node as { label?: string }).label
      ?? (node as { title?: string }).title
      ?? '')
    .filter(Boolean);
  note(textos.length > 30, `sólo ${textos.length} textos escritos`);
  const relleno = textos.filter((texto) => /lorem ipsum|dolor sit amet|texto de ejemplo|placeholder/i.test(texto));
  note(relleno.length === 0, `contiene texto de relleno: ${relleno.slice(0, 2).join(' / ')}`);

  return defects;
}

describe('Cada plantilla por separado', () => {
  it.each(TEMPLATE_LIBRARY.map((manifest) => [manifest.id, manifest] as const))(
    '%s abre como sitio completo, válido y editable',
    (id, manifest) => {
      expect(defectsOf(id, manifest)).toEqual([]);
    },
  );
});

describe('Regla contra plantillas clonadas', () => {
  const identidades = TEMPLATE_LIBRARY.map((manifest) => identityOf(manifest, documentOf(manifest.id)));

  it('ninguna pareja coincide en los cinco rasgos a la vez', () => {
    expect(findClashes(identidades)).toEqual([]);
  });

  it('ningún hero se repite en más de cuatro plantillas', () => {
    const repeticiones = heroReuse(identidades);
    // El informe nombra a las culpables: con treinta y seis plantillas, saber
    // que «algún hero se repite cinco veces» no sirve para arreglarlo.
    const excesos = Object.entries(repeticiones)
      .filter(([, veces]) => veces > 4)
      .map(([hero, veces]) => `${veces} plantillas comparten «${hero}»: ${identidades.filter((identidad) => identidad.hero === hero).map((identidad) => identidad.id).join(', ')}`);

    expect(excesos).toEqual([]);
  });

  it('la anatomía de la portada no se repite entre dos plantillas', () => {
    // Es más estricto que la regla de los cinco rasgos: dos portadas con la
    // misma secuencia de secciones ya se parecen demasiado, aunque cambien el
    // tema y la cabecera.
    const portadas = TEMPLATE_LIBRARY.map((manifest) => ({
      id: manifest.id,
      secuencia: fingerprint(documentOf(manifest.id)).homeSequence,
    }));
    const repetidas = portadas.filter((portada, index) =>
      portadas.findIndex((otra) => otra.secuencia === portada.secuencia) !== index);

    expect(repetidas.map((portada) => portada.id)).toEqual([]);
  });

  it('la cabecera y el pie no son los mismos en toda una categoría', () => {
    for (const category of TEMPLATE_CATEGORIES) {
      const familia = TEMPLATE_LIBRARY.filter((manifest) => manifest.category === category);
      const cabeceras = new Set(familia.map((manifest) => fingerprint(documentOf(manifest.id)).header));
      const pies = new Set(familia.map((manifest) => fingerprint(documentOf(manifest.id)).footer));

      expect(`${category} cabeceras: ${cabeceras.size}`).toBe(`${category} cabeceras: ${familia.length}`);
      expect(`${category} pies: ${pies.size}`).toBe(`${category} pies: ${familia.length}`);
    }
  });

  it('la biblioteca no usa una sola tipografía ni una sola paleta', () => {
    const documentos = TEMPLATE_LIBRARY.map((manifest) => documentOf(manifest.id));
    const tipografias = new Set(documentos.map((document) => `${document.theme.headingFont}/${document.theme.bodyFont}`));
    const paletas = new Set(documentos.map((document) => `${document.theme.primary}${document.theme.background}`));

    expect(tipografias.size).toBeGreaterThanOrEqual(4);
    // Repintar no hace una plantilla nueva, pero repetir paleta tampoco ayuda.
    expect(paletas.size).toBe(documentos.length);
  });

  it('reparte modos de color, complejidad y nivel de interacción', () => {
    const modos = new Set(TEMPLATE_LIBRARY.map((manifest) => manifest.colorMode));
    const complejidades = new Set(TEMPLATE_LIBRARY.map((manifest) => manifest.complexity));
    const interacciones = new Set(TEMPLATE_LIBRARY.map((manifest) => manifest.interactionLevel));

    expect(modos.size).toBeGreaterThanOrEqual(2);
    expect(complejidades.size).toBe(3);
    expect(interacciones.size).toBe(3);
  });
});
