import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { newSite, makeNode } from '../src/model/core';
import { exportHTML } from '../src/app/html';

/* R2: el runtime solo obedece a la ventana que lo contiene (el editor) y el sitio exportado
   no obedece a nadie. Se prueba con el runtime compilado de verdad (runtime-dist/runtime.js). */

let runtime = '';
beforeAll(() => { runtime = readFileSync('runtime-dist/runtime.js', 'utf8'); }); // compilado en tests/global-setup.ts

const siteWith = (text: string) => {
  const s = newSite(text); const pg = s.pages[0];
  const n = makeNode('text', { props: { tag: 'p', text } }); pg.nodes[n.id] = n; pg.nodes[pg.root].children.push(n.id);
  return s;
};
const tick = (ms = 30) => new Promise(r => setTimeout(r, ms));

/** Página padre con un iframe; dentro se arranca el runtime con el HTML dado. */
function framed(bodyHTML: string) {
  const parent = new JSDOM('<!doctype html><body></body>', { runScripts: 'dangerously', url: 'https://editor.test/' });
  const ifr = parent.window.document.createElement('iframe');
  parent.window.document.body.appendChild(ifr);
  const cw = ifr.contentWindow as any;
  cw.document.body.innerHTML = bodyHTML;
  cw.eval(runtime);
  return { parent: parent.window as any, child: cw, other: new JSDOM('', { url: 'https://evil.test/' }).window as any };
}
const post = (child: any, source: any, data: any) => child.dispatchEvent(new child.MessageEvent('message', { data: { rp: 1, ...data }, source }));
const text = (w: any) => w.document.getElementById('rp-root').textContent;

describe('R2 · postMessage del runtime', () => {
  it('el lienzo del editor sigue cargando lo que envía la ventana padre', async () => {
    const { parent, child } = framed('<div id="rp-root"></div>');
    post(child, parent, { type: 'load', site: siteWith('Desde el editor'), mode: 'live' });
    await tick();
    expect(text(child)).toContain('Desde el editor');
  });

  it('el lienzo ignora mensajes de cualquier otra ventana', async () => {
    const { parent, child, other } = framed('<div id="rp-root"></div>');
    post(child, parent, { type: 'load', site: siteWith('Original'), mode: 'live' });
    post(child, other, { type: 'load', site: siteWith('Reemplazado'), mode: 'live' });
    post(child, child, { type: 'load', site: siteWith('Desde sí mismo'), mode: 'live' });
    await tick();
    expect(text(child)).toContain('Original');
    expect(text(child)).not.toMatch(/Reemplazado|Desde sí mismo/);
  });

  it('el sitio exportado no acepta "load" ni siquiera de la página que lo enmarca', async () => {
    const html = exportHTML(siteWith('Sitio publicado'), runtime);
    const json = html.match(/<script type="application\/json" id="rp-site">([\s\S]*?)<\/script>/)![1];
    const { parent, child, other } = framed(`<div id="rp-root"></div><script type="application/json" id="rp-site">${json}</script>`);
    await tick();
    expect(text(child)).toContain('Sitio publicado');
    for (const src of [parent, other]) post(child, src, { type: 'load', site: siteWith('Secuestrado'), mode: 'live' });
    await tick();
    expect(text(child)).toContain('Sitio publicado');
    expect(text(child)).not.toContain('Secuestrado');
  });

  it('el sitio exportado no envía mensajes a quien lo enmarca', async () => {
    const parent = new JSDOM('<!doctype html><body></body>', { runScripts: 'dangerously', url: 'https://host.test/' });
    const got: any[] = []; parent.window.addEventListener('message', (e: any) => got.push(e.data));
    const ifr = parent.window.document.createElement('iframe'); parent.window.document.body.appendChild(ifr);
    const cw = ifr.contentWindow as any;
    const html = exportHTML(siteWith('Silencio'), runtime);
    const json = html.match(/id="rp-site">([\s\S]*?)<\/script>/)![1];
    cw.document.body.innerHTML = `<div id="rp-root"></div><script type="application/json" id="rp-site">${json}</script>`;
    cw.eval(runtime);
    await tick(60);
    expect(text(cw)).toContain('Silencio');
    expect(got).toEqual([]);
  });
});
