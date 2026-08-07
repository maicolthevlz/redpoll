/**
 * Saneado de SVG subido por el usuario.
 *
 * Un SVG no es una imagen: es un documento con capacidad de ejecutar guion,
 * cargar recursos remotos e incrustar HTML. Hoy el estudio los pinta dentro de
 * `<img src="blob:">`, donde el navegador ya bloquea el guion, pero basta con que
 * mañana alguien lo incruste en línea —para colorearlo con la paleta, que es la
 * razón de usar SVG— para que eso deje de ser cierto. Se limpia al entrar, una
 * vez, y no al dibujar: lo que se guarda ya está limpio.
 *
 * No se usa una librería: el subconjunto que aceptamos es pequeño y explícito, y
 * una lista blanca corta se audita de un vistazo.
 */

/** Elementos que dibujan. Todo lo demás se descarta. */
const ALLOWED_ELEMENTS = new Set([
  'svg', 'g', 'defs', 'title', 'desc', 'symbol', 'use',
  'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'textPath',
  'linearGradient', 'radialGradient', 'stop', 'pattern', 'clipPath', 'mask',
  'marker', 'filter', 'feGaussianBlur', 'feOffset', 'feBlend', 'feColorMatrix',
  'feComposite', 'feFlood', 'feMerge', 'feMergeNode', 'feMorphology', 'feTurbulence',
]);

/**
 * Atributos que no dibujan y sí abren puertas: eventos, enlaces externos y
 * scripts. Se comprueban por prefijo además de por nombre.
 */
const FORBIDDEN_ATTRIBUTE_PREFIXES = ['on'];
const FORBIDDEN_ATTRIBUTES = new Set(['xlink:href', 'href', 'formaction', 'action', 'ping', 'srcset', 'src']);

/** Un `url(...)` o un `href` sólo pueden apuntar dentro del propio documento. */
const INTERNAL_REFERENCE = /^#[A-Za-z_][\w.:-]*$/;

export interface SanitizedSvg {
  /** Documento ya limpio, listo para guardar. */
  svg: string;
  /** Qué se quitó, para poder decírselo al usuario en vez de callarlo. */
  removed: readonly string[];
}

function isDangerousValue(value: string): boolean {
  const normalized = value.replace(/\s+/g, '').toLowerCase();
  return normalized.includes('javascript:') || normalized.includes('data:text/html');
}

/**
 * `use` con destino externo (`href="otro.svg#icono"`) carga un documento ajeno.
 * Dentro del mismo archivo (`#icono`) es la forma normal de reutilizar.
 */
function keepsReference(name: string, value: string): boolean {
  if (name !== 'href' && name !== 'xlink:href') return true;
  return INTERNAL_REFERENCE.test(value.trim());
}

export function sanitizeSvg(source: string): SanitizedSvg {
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  const removed: string[] = [];

  if (parsed.querySelector('parsererror') || parsed.documentElement?.tagName?.toLowerCase() !== 'svg') {
    return { svg: '', removed: ['el archivo no es un SVG válido'] };
  }

  const walk = (node: Element): void => {
    for (const child of [...node.children]) {
      const tag = child.tagName;
      const bare = tag.includes(':') ? tag.split(':').pop()! : tag;
      if (!ALLOWED_ELEMENTS.has(bare)) {
        removed.push(`<${tag.toLowerCase()}>`);
        child.remove();
        continue;
      }
      for (const attribute of [...child.attributes]) {
        const name = attribute.name.toLowerCase();
        const forbidden = FORBIDDEN_ATTRIBUTES.has(name)
          || FORBIDDEN_ATTRIBUTE_PREFIXES.some((prefix) => name.startsWith(prefix));
        if (forbidden && !keepsReference(name, attribute.value)) {
          removed.push(`${tag.toLowerCase()}[${name}]`);
          child.removeAttribute(attribute.name);
          continue;
        }
        if (forbidden && (name === 'href' || name === 'xlink:href')) continue;
        if (forbidden || isDangerousValue(attribute.value)) {
          removed.push(`${tag.toLowerCase()}[${name}]`);
          child.removeAttribute(attribute.name);
        }
      }
      walk(child);
    }
  };

  const root = parsed.documentElement;
  for (const attribute of [...root.attributes]) {
    const name = attribute.name.toLowerCase();
    if (FORBIDDEN_ATTRIBUTE_PREFIXES.some((prefix) => name.startsWith(prefix)) || isDangerousValue(attribute.value)) {
      removed.push(`svg[${name}]`);
      root.removeAttribute(attribute.name);
    }
  }
  walk(root);

  return { svg: new XMLSerializer().serializeToString(root), removed };
}

/** Un SVG entra al almacén ya limpio; el resto de formatos pasa tal cual. */
export async function sanitizeIfSvg(blob: Blob, type: string): Promise<{ blob: Blob; removed: readonly string[] }> {
  if (type !== 'image/svg+xml') return { blob, removed: [] };
  const source = await blob.text();
  const { svg, removed } = sanitizeSvg(source);
  if (!svg) return { blob: new Blob([], { type }), removed };
  return { blob: new Blob([svg], { type }), removed };
}
