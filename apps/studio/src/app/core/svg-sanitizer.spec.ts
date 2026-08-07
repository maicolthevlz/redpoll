import { sanitizeSvg } from './svg-sanitizer';

/**
 * Un SVG subido es un documento con capacidad de ejecutar guion y de salir a la
 * red. Estas pruebas fijan qué entra y qué no; si mañana se amplía la lista
 * blanca, aquí se ve lo que se está abriendo.
 */
describe('Saneado de SVG', () => {
  const dibujo = (interior: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${interior}</svg>`;

  it('conserva el dibujo y sus atributos de forma', () => {
    const { svg, removed } = sanitizeSvg(dibujo('<path d="M4 4h16v16H4z" fill="#e52c4f" stroke-width="2"/>'));

    expect(svg).toContain('<path');
    expect(svg).toContain('d="M4 4h16v16H4z"');
    expect(svg).toContain('fill="#e52c4f"');
    expect(removed).toEqual([]);
  });

  it('descarta el guion incrustado', () => {
    const { svg, removed } = sanitizeSvg(dibujo('<script>fetch("https://ejemplo.com/robar")</script><circle cx="12" cy="12" r="8"/>'));

    expect(svg).not.toContain('script');
    expect(svg).toContain('<circle');
    expect(removed).toContain('<script>');
  });

  it('descarta los manejadores de evento, estén donde estén', () => {
    const { svg, removed } = sanitizeSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><rect onclick="alert(2)" width="10" height="10"/></svg>`,
    );

    expect(svg).not.toContain('onload');
    expect(svg).not.toContain('onclick');
    expect(svg).toContain('<rect');
    expect(removed).toContain('svg[onload]');
    expect(removed).toContain('rect[onclick]');
  });

  it('descarta HTML incrustado por foreignObject', () => {
    const { svg, removed } = sanitizeSvg(dibujo('<foreignObject><iframe src="https://ejemplo.com"></iframe></foreignObject>'));

    expect(svg).not.toContain('foreignObject');
    expect(svg).not.toContain('iframe');
    expect(removed).toContain('<foreignobject>');
  });

  it('permite reutilizar dentro del archivo y corta la referencia externa', () => {
    const interno = sanitizeSvg(dibujo('<defs><path id="icono" d="M0 0h4v4H0z"/></defs><use href="#icono"/>'));
    expect(interno.svg).toContain('href="#icono"');
    expect(interno.removed).toEqual([]);

    const externo = sanitizeSvg(dibujo('<use href="https://ejemplo.com/iconos.svg#robar"/>'));
    expect(externo.svg).not.toContain('ejemplo.com');
    expect(externo.removed).toContain('use[href]');
  });

  it('descarta un enlace con javascript:', () => {
    const { svg, removed } = sanitizeSvg(dibujo('<path d="M0 0h4v4H0z" fill="url(javascript:alert(1))"/>'));

    expect(svg).not.toContain('javascript');
    expect(removed).toContain('path[fill]');
  });

  it('un archivo que no es SVG no pasa como si lo fuera', () => {
    const { svg, removed } = sanitizeSvg('<html><body>no soy un svg</body></html>');

    expect(svg).toBe('');
    expect(removed).toEqual(['el archivo no es un SVG válido']);
  });
});
