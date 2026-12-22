// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { sanitizeSVG, safeUrl, safeColor, sanitizeSite } from '../src/model/sanitize';
import { fallbackNode } from '../src/runtime/scene';
import { Engine } from '../src/runtime/engine';
import { newSite, makeNode, defaultScene } from '../src/model/core';
import { toLocal } from '../src/app/sync';
import type { Site } from '../src/model/types';

/* Reproduce las cargas de la auditoría Omega (R1, R3) y la de la escena 3D, y comprueba que
   ya no ejecutan. "Ejecutar" se mide de verdad: el resultado se pinta en un documento jsdom
   con scripts activados y se disparan los eventos que usaría cada carga. */

// Copia literal del saneador anterior (src/runtime/engine.ts:13-19 en ea2c147), solo para
// demostrar que la prueba detecta la ejecución cuando el saneado es débil.
const oldSanitize = (s: string) => String(s || '')
  .replace(/<\s*(script|foreignObject|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
  .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*>/gi, '')
  .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, '')
  .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');

// Las 5 cargas de redpoll-sanitize_probe.mjs, con alert(...) cambiado por una marca observable.
const PWN = 'window.__pwned=(window.__pwned||0)+1';
const OMEGA = [
  `<img src="x"/onerror="${PWN}">`,
  `<svg><image href="x"/onerror="${PWN}"></image></svg>`,
  `<svg><a href=javascript:${PWN}><text y=20>x</text></a></svg>`,
  `<svg><a href="&#106;avascript:${PWN}"><text>x</text></a></svg>`,
  `<svg><animate attributeName=href values=javascript:${PWN} /></svg>`
];

/** Pinta `markup` en un documento con scripts y dispara cada evento posible; devuelve
    cuántas veces corrió código de la carga y los hallazgos estáticos. */
function detonate(markup: string) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'dangerously' });
  const w: any = dom.window; const d: Document = w.document;
  const host = d.createElement('div'); host.innerHTML = markup; d.body.appendChild(host);
  const issues: string[] = [];
  for (const el of Array.from(host.querySelectorAll('*'))) {
    for (const a of Array.from(el.attributes)) {
      if (/^on/i.test(a.name)) issues.push(`${el.tagName}[${a.name}]`);
      if (/href$/i.test(a.name) && /^\s*javascript:/i.test(a.value.replace(/[\u0000-\u0020]/g, ''))) issues.push(`${el.tagName}[${a.name}]=javascript:`);
    }
    if (/^(animate|set)$/i.test(el.tagName) && /href/i.test(el.getAttribute('attributeName') || '')) issues.push(`${el.tagName} reescribe href`);
    for (const type of ['error', 'load', 'click', 'mouseover', 'focus']) el.dispatchEvent(new w.Event(type));
    // Un enlace javascript: se ejecutaría al activarlo: lo evaluamos como lo haría el navegador.
    const href = el.getAttribute('href') || el.getAttribute('xlink:href') || '';
    const m = href.replace(/[\u0000-\u0020]/g, '').match(/^javascript:(.*)$/i);
    if (m) { try { w.eval(decodeURIComponent(m[1])); } catch {} }
  }
  return { ran: Number((w as any).__pwned || 0), issues };
}

describe('R1 · SVG importado (cargas de Omega)', () => {
  it('la prueba es sensible: con el saneador anterior las cargas sí ejecutan o quedan armadas', () => {
    const results = OMEGA.map(p => detonate(oldSanitize(p)));
    expect(results.filter(r => r.ran > 0 || r.issues.length).length).toBe(OMEGA.length);
  });

  for (const [i, payload] of OMEGA.entries()) {
    it(`carga ${i + 1} ya no ejecuta`, () => {
      const out = sanitizeSVG(payload);
      const r = detonate(out);
      expect(r.issues, out).toEqual([]);
      expect(r.ran, out).toBe(0);
      expect(out).not.toMatch(/javascript:|onerror|onload|<animate|<set/i);
    });
  }

  it('las cargas literales de la sonda (alert) tampoco dejan manejadores ni javascript:', () => {
    const literal = [
      '<img src="x"/onerror="alert(document.domain)">',
      '<svg><image href="x"/onerror="alert(1)"></image></svg>',
      '<svg><a href=javascript:alert(1)><text y=20>x</text></a></svg>',
      '<svg><a href="&#106;avascript:alert(1)"><text>x</text></a></svg>',
      '<svg><animate attributeName=href values=javascript:alert(1) /></svg>'
    ];
    for (const p of literal) expect(detonate(sanitizeSVG(p)).issues).toEqual([]);
  });

  it('conserva un SVG normal (iconos, degradados, currentColor, enlaces seguros)', () => {
    const ok = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><defs><linearGradient id="g"><stop offset="0" stop-color="#f00"/></linearGradient></defs><path d="M4 12h16"/><a href="https://example.com"><circle cx="12" cy="12" r="3" fill="url(#g)"/></a></svg>';
    const out = sanitizeSVG(ok);
    expect(out).toContain('<path d="M4 12h16"');
    expect(out).toContain('linearGradient');
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('stroke="currentColor"');
  });

  it('sin DOM no pinta nada (falla cerrado)', () => {
    expect(sanitizeSVG('<svg><circle r="2"/></svg>', { document: undefined } as any)).toBe('');
  });
});

describe('R3 · safeUrl con new URL() y lista de protocolos', () => {
  it('rechaza las variantes de Omega y otros esquemas peligrosos', () => {
    for (const u of ['java\tscript:alert(1)', '\u0000javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'java\nscript:alert(1)', 'vbscript:x', 'data:text/html,<script>alert(1)</script>'])
      expect(safeUrl(u), JSON.stringify(u)).toBe('');
  });
  it('"jav&#x09;ascript:" no es un esquema: queda como ruta relativa inofensiva', () => {
    const d = new JSDOM('').window.document; const a = d.createElement('a');
    a.href = safeUrl('jav&#x09;ascript:alert(1)'); expect(a.protocol).not.toBe('javascript:');
  });
  it('acepta enlaces normales', () => {
    for (const u of ['https://a.com/x?y=1', 'http://a.com', 'mailto:hola@a.com', 'tel:+34600000000', '#contacto', '/precios', 'pagina.html', '?q=1'])
      expect(safeUrl(u), u).toBe(u);
  });
  it('medios: admite data: y blob:, no javascript:', () => {
    expect(safeUrl('data:image/png;base64,AAAA', 'media')).toBe('data:image/png;base64,AAAA');
    expect(safeUrl('blob:https://a.com/1', 'media')).toBe('blob:https://a.com/1');
    expect(safeUrl('javascript:alert(1)', 'media')).toBe('');
    expect(safeUrl('data:image/png;base64,AAAA', 'link')).toBe('');
  });
});

describe('Escena 3D · alternativa sin interpolar texto', () => {
  const evil = '"/><img src=x onerror=window.__pwned=1>';
  it('un color malicioso no crea elementos ni manejadores', () => {
    const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'dangerously' });
    const d = dom.window.document;
    const host = d.createElement('div'); d.body.appendChild(host);
    const el = fallbackNode(d, { ...defaultScene(), color: evil, accent: evil, liquid: { color: evil, level: 0.5 }, fallback: '' })!;
    host.appendChild(el);
    expect(host.querySelectorAll('img').length).toBe(0);
    expect(host.querySelectorAll('*').length).toBe(3); // div, svg, path
    const path = host.querySelector('path')!;
    expect(path.getAttribute('fill')).toBe('#ffffff');
    expect(path.getAttribute('stroke')).toBe('#c9a24d');
    host.querySelectorAll('*').forEach((e: Element) => e.dispatchEvent(new dom.window.Event('error')));
    expect((dom.window as any).__pwned).toBeUndefined();
  });
  it('un fondo malicioso se descarta como CSS, no se interpreta como HTML', () => {
    const d = new JSDOM('').window.document;
    const el = fallbackNode(d, { ...defaultScene(), fallback: 'red"><img src=x onerror=alert(1)>' })!;
    expect(el.querySelector('img')).toBeNull();
    expect(el.children.length).toBe(1);
  });
  it('safeColor', () => {
    for (const c of ['#fff', '#FFB25E', '#ffffff80', 'rgb(1, 2, 3)', 'hsl(10 20% 30% / .5)', 'transparent', 'red']) expect(safeColor(c, 'X')).toBe(c);
    for (const c of [evil, 'url(x)', 'red;background:url(x)', '#12', 'expression(alert(1))', 12 as any]) expect(safeColor(c, 'X')).toBe('X');
  });
});

/** Proyecto "ajeno" con todas las cargas a la vez. */
function hostile(): Site {
  const s = newSite('Ajeno');
  const pg = s.pages[0];
  const add = (type: any, props: any) => { const n = makeNode(type, { props }); pg.nodes[n.id] = n; pg.nodes[pg.root].children.push(n.id); return n; };
  OMEGA.forEach(svg => add('svg', { svg }));
  add('text', { text: 'x', href: 'java\tscript:alert(1)' });
  add('image', { src: 'javascript:alert(1)' });
  add('scene3d', { scene: { ...defaultScene(), color: '"/><img src=x onerror=alert(1)>', accent: 'red', liquid: { color: 'url(x)', level: 0.5 } } });
  const b = add('button', { text: 'Ir' });
  b.events = [{ on: 'click', actions: [{ do: 'openUrl', url: '\u0000javascript:alert(1)' }] }] as any;
  s.settings.favicon = 'javascript:alert(1)';
  return s;
}

describe('Entrada de proyectos: importar, sincronizar y convertir sanean', () => {
  const check = (s: Site) => {
    const json = JSON.stringify(s);
    expect(json).not.toMatch(/javascript:|onerror|<animate|<img/i);
    const sc = Object.values(s.pages[0].nodes).find(n => n.type === 'scene3d')!.props.scene!;
    expect(sc.color).toBe('#ffffff'); expect(sc.liquid!.color).toBe('#f2a93b'); expect(sc.accent).toBe('red');
  };
  it('sanitizeSite limpia SVG, enlaces, acciones, medios, favicon y colores 3D', () => check(sanitizeSite(hostile())));
  it('sincronización (toLocal) entrega el proyecto ya limpio', () => {
    const { site } = toLocal({ remote: { id: 'x', name: 'x', version: 1, updatedAt: '', document: hostile() } as any, kind: 'site' });
    check(site);
  });
  it('importar (parseImport) entrega el proyecto ya limpio', async () => {
    const { parseImport } = await import('../src/app/Home');
    const { sites } = parseImport(JSON.parse(JSON.stringify(hostile())));
    check(sites[0]);
  });
  it('convertir REDPOLL Studio pasa por sanitizeSite (importar, sincronizar y arrastre)', () => {
    for (const f of ['src/app/Home.tsx', 'src/app/sync.ts', 'src/app/carryover.ts'])
      expect(readFileSync(f, 'utf8'), f).toMatch(/sanitizeSite\((?:r\.)?site\)/);
  });
});

describe('Runtime · un proyecto pintado no ejecuta sus cargas', () => {
  beforeEach(() => { (window as any).__pwned = undefined; document.body.innerHTML = ''; document.head.innerHTML = ''; });
  for (const mode of ['live', 'thumb'] as const) it(`modo ${mode}`, () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const eng = new Engine(host, { mode });
    eng.mount(hostile());
    for (const el of Array.from(host.querySelectorAll('*'))) {
      for (const a of Array.from(el.attributes)) expect(/^on/i.test(a.name), `${el.tagName} ${a.name}`).toBe(false);
      if (el instanceof HTMLAnchorElement && el.getAttribute('href')) expect(el.protocol).not.toBe('javascript:');
    }
    expect(host.querySelectorAll('img[onerror], animate, set, foreignObject, script').length).toBe(0);
  });
});

describe('Aislamiento entre proyectos (un proyecto no puede leer ni borrar otro)', () => {
  it('los tres iframes del runtime usan sandbox="allow-scripts" sin allow-same-origin', async () => {
    const { FRAME_SANDBOX } = await import('../src/app/Canvas');
    expect(FRAME_SANDBOX.split(/\s+/)).toEqual(['allow-scripts']);
    let frames = 0;
    for (const f of ['src/app/Canvas.tsx', 'src/app/Editor.tsx', 'src/app/Home.tsx']) {
      const src = readFileSync(f, 'utf8');
      const tags = src.match(/<iframe\b[^>]*>/g) || [];
      for (const t of tags) { frames++; expect(t, f).toContain('sandbox={FRAME_SANDBOX}'); }
    }
    expect(frames).toBe(3);
  });

  // jsdom no aplica sandbox: la prueba en navegador real (un proyecto importado intenta leer
  // y borrar la base de otro) está en scripts/sandbox_check.py (Chromium + Playwright).
});
