import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { sha256Base64, runtimeCSP } from '../src/app/csp';
import { exportHTML, frameHTML } from '../src/app/html';
import { newSite } from '../src/model/core';

const ref = (s: string) => createHash('sha256').update(s, 'utf8').digest('base64');
const inlineScripts = (html: string) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const cspOf = (html: string) => html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)![1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');

describe('CSP del sitio exportado y de los iframes', () => {
  it('sha256Base64 coincide con node:crypto', () => {
    for (const s of ['', 'abc', 'ñandú · 漢字 · 🚀', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(100_000)]) expect(sha256Base64(s)).toBe(ref(s));
  });

  const runtime = readFileSync('runtime-dist/runtime.js', 'utf8');
  for (const [name, html] of [['exportado', exportHTML(newSite('Prueba'), runtime)], ['iframe del editor', frameHTML(runtime)]] as const) {
    it(`${name}: autoriza exactamente sus <script> en línea por hash, sin unsafe-inline ni unsafe-eval`, () => {
      const csp = cspOf(html);
      const scriptSrc = csp.split('; ').find(d => d.startsWith('script-src'))!;
      const scripts = inlineScripts(html);
      expect(scripts.length).toBe(2);
      for (const s of scripts) expect(scriptSrc).toContain(`'sha256-${ref(s)}'`);
      expect(scriptSrc).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'none'");
      // La meta va antes de cualquier script.
      expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'));
    });
  }

  it('incluye el origen de three.js cuando se sirve desde otro sitio (pruebas e2e)', () => {
    expect(runtimeCSP(['a'], 'http://localhost:8123/three/')).toContain('http://localhost:8123');
  });
});
