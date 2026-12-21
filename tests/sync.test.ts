import { describe, it, expect, beforeEach, vi } from 'vitest';
import { newSite } from '../src/model/core';

// localStorage mínimo para node.
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };

/** Servidor falso con la semántica de FileSiteRepository: versión por sitio y 409 si no coincide. */
function fakeApi() {
  const rows = new Map<string, any>();
  const handler = async (url: string, init: any = {}) => {
    const u = new URL(url); const m = u.pathname.match(/^\/api\/sites(?:\/([^/]+))?$/);
    const json = (status: number, body: any) => new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.pathname === '/api/health') return json(200, { status: 'ok' });
    if (!m) return json(404, {});
    const id = m[1] && decodeURIComponent(m[1]);
    if (init.method === 'GET' || !init.method) return id ? (rows.has(id) ? json(200, rows.get(id)) : json(404, {})) : json(200, [...rows.values()]);
    if (init.method === 'PUT') {
      const { document, expectedVersion } = JSON.parse(init.body); const cur = rows.get(id);
      const ok = expectedVersion == null ? true : expectedVersion === 0 ? !cur : cur?.version === expectedVersion;
      if (!ok) return json(409, { message: 'El sitio cambió en otro cliente.', current: cur ?? null });
      const row = { id, name: document.name, version: (cur?.version ?? 0) + 1, updatedAt: new Date().toISOString(), document };
      rows.set(id, row); return json(200, row);
    }
    if (init.method === 'DELETE') { const ev = Number(u.searchParams.get('expectedVersion')); const cur = rows.get(id); if (!cur) return json(404, {}); if (cur.version !== ev) return json(409, { current: cur }); rows.delete(id); return new Response(null, { status: 204 }); }
    return json(405, {});
  };
  return { rows, handler };
}

let sync: typeof import('../src/app/sync');
beforeEach(async () => { mem.clear(); vi.resetModules(); sync = await import('../src/app/sync'); });

describe('sincronización con la API de REDPOLL', () => {
  it('crea, actualiza con la versión conocida y avisa del conflicto sin pisar', async () => {
    const api = fakeApi(); vi.stubGlobal('fetch', vi.fn(api.handler));
    sync.saveConfig({ url: 'http://api.test/', enabled: true });
    expect(sync.config.value.url).toBe('http://api.test');
    const s = newSite('Mi sitio');
    expect((await sync.push(s)).ok).toBe(true);
    expect(sync.knownVersion(s.id)).toBe(1);
    s.name = 'Mi sitio 2';
    expect((await sync.push(s)).ok).toBe(true);
    expect(api.rows.get(s.id).version).toBe(2);
    // Otro dispositivo guarda una versión nueva.
    api.rows.get(s.id).version = 7; api.rows.get(s.id).document = { ...s, name: 'Desde el móvil' };
    const r = await sync.push(s);
    expect(r.ok).toBe(false);
    expect(r.conflict?.document.name).toBe('Desde el móvil');
    expect(sync.syncState.value).toBe('conflict');
    expect(api.rows.get(s.id).document.name).toBe('Desde el móvil');
    sync.adopt(r.conflict!);
    expect((await sync.push(s)).ok).toBe(true);
    expect(api.rows.get(s.id).version).toBe(8);
  });

  it('sin servidor queda en "offline" y no lanza', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    sync.saveConfig({ url: 'http://nadie.test', enabled: true });
    const r = await sync.push(newSite('x'));
    expect(r.ok).toBe(false);
    expect(sync.syncState.value).toBe('offline');
    expect(await sync.list()).toBeNull();
  });

  it('lista proyectos del servidor y distingue los de REDPOLL Studio', async () => {
    const api = fakeApi(); vi.stubGlobal('fetch', vi.fn(api.handler));
    sync.saveConfig({ url: 'http://api.test', enabled: true });
    const s = newSite('Actual'); await sync.push(s);
    api.rows.set('old', { id: 'old', name: 'Fuego y Sal', version: 3, updatedAt: '2026-08-03T00:00:00Z', document: { schemaVersion: 7, id: 'old', name: 'Fuego y Sal', theme: {}, pages: [{ id: 'p', title: 'Inicio', slug: '/', home: true, sections: [] }] } });
    const entries = (await sync.list())!;
    expect(entries.map(e => e.kind).sort()).toEqual(['legacy', 'site']);
    const legacy = entries.find(e => e.kind === 'legacy')!;
    const { site, converted } = sync.toLocal(legacy);
    expect(converted).toBe(true);
    expect(site.name).toBe('Fuego y Sal');
    expect(api.rows.get('old').version).toBe(3);
    const p = sync.plan([], entries);
    expect(p.download.map(e => e.remote.id)).toEqual([s.id]);
    expect(p.legacy.length).toBe(1);
  });

  it('borra en el servidor con la versión conocida', async () => {
    const api = fakeApi(); vi.stubGlobal('fetch', vi.fn(api.handler));
    sync.saveConfig({ url: 'http://api.test', enabled: true });
    const s = newSite('Borrar'); await sync.push(s);
    expect(await sync.remove(s.id)).toBe(true);
    expect(api.rows.has(s.id)).toBe(false);
  });

  it('solo acepta direcciones http(s)', () => {
    expect(sync.validUrl('http://192.168.1.20:5051')).toBe(true);
    expect(sync.validUrl('javascript:alert(1)')).toBe(false);
    expect(sync.validUrl('servidor')).toBe(false);
  });
});
