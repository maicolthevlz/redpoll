import { signal } from '@preact/signals';
import type { Site } from '../model/types';
import { migrate } from '../model/migrate';
import { isLegacyStudioDoc, fromLegacyStudio } from '../model/legacy';
import { sanitizeSite } from '../model/sanitize';
export { isLegacyStudioDoc };

/* Sincronización opcional con la API de REDPOLL (ASP.NET Core, `apps/api` del estudio anterior).
   Contrato: GET/POST/PUT/DELETE /api/sites con { id, name, version, updatedAt, document } y
   concurrencia optimista por `expectedVersion` (409 si otro cliente guardó antes).
   El navegador sigue siendo la fuente principal: sin servidor, REDPOLL funciona igual. */

export interface RemoteSite { id: string; name: string; version: number; updatedAt: string; document: any }
export interface SyncConfig { url: string; enabled: boolean }
export type SyncState = 'off' | 'idle' | 'syncing' | 'ok' | 'offline' | 'error' | 'conflict';

const CFG_KEY = 'redpoll.server.v1'; const VER_KEY = 'redpoll.server.versions.v1';
const ls = (): Storage | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

export function loadConfig(): SyncConfig {
  try { const c = JSON.parse(ls()?.getItem(CFG_KEY) || 'null'); if (c && typeof c.url === 'string') return { url: c.url, enabled: !!c.enabled }; } catch {}
  return { url: 'http://localhost:5051', enabled: false };
}
export const config = signal<SyncConfig>(loadConfig());
export const syncState = signal<SyncState>(config.value.enabled ? 'idle' : 'off');
export const syncMessage = signal('');

export function saveConfig(c: SyncConfig) {
  const url = c.url.trim().replace(/\/+$/, '');
  config.value = { url, enabled: c.enabled };
  ls()?.setItem(CFG_KEY, JSON.stringify(config.value));
  syncState.value = c.enabled ? 'idle' : 'off'; syncMessage.value = '';
}

/** Última versión del servidor que conoce este navegador, por proyecto. */
function versions(): Record<string, number> { try { return JSON.parse(ls()?.getItem(VER_KEY) || '{}'); } catch { return {}; } }
function setVersion(id: string, v: number | null) { const m = versions(); if (v === null) delete m[id]; else m[id] = v; ls()?.setItem(VER_KEY, JSON.stringify(m)); }
export const knownVersion = (id: string) => versions()[id];

export function validUrl(u: string) { try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; } catch { return false; } }

async function call(path: string, init: RequestInit = {}, timeout = 8000): Promise<Response> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  try { return await fetch(config.value.url + path, { ...init, signal: ctl.signal, headers: { 'Content-Type': 'application/json', ...(init.headers || {}) } }); }
  finally { clearTimeout(t); }
}
const offline = (e: any) => { syncState.value = 'offline'; syncMessage.value = e?.name === 'AbortError' ? 'El servidor no respondió a tiempo.' : 'No se pudo conectar con el servidor.'; };

/** Comprueba el servidor: /api/health. */
export async function ping(): Promise<boolean> {
  try { const r = await call('/api/health', { method: 'GET' }, 4000); return r.ok; } catch { return false; }
}

export interface PushResult { ok: boolean; conflict?: RemoteSite }

/** Sube un proyecto. Si otro cliente guardó antes, no se pisa: devuelve la copia del servidor. */
export async function push(site: Site): Promise<PushResult> {
  if (!config.value.enabled) return { ok: false };
  syncState.value = 'syncing';
  const expected = knownVersion(site.id);
  try {
    const r = await call(`/api/sites/${encodeURIComponent(site.id)}`, { method: 'PUT', body: JSON.stringify({ document: site, expectedVersion: expected ?? 0 }) });
    if (r.ok) { const body: RemoteSite = await r.json(); setVersion(site.id, body.version); syncState.value = 'ok'; syncMessage.value = ''; return { ok: true }; }
    if (r.status === 409) { const body = await r.json().catch(() => ({})); syncState.value = 'conflict'; syncMessage.value = 'Este sitio cambió en otro dispositivo.'; return { ok: false, conflict: body.current }; }
    syncState.value = 'error'; syncMessage.value = `El servidor respondió ${r.status}.`; return { ok: false };
  } catch (e) { offline(e); return { ok: false }; }
}

/** Acepta la versión del servidor como base: la próxima subida reemplaza esa versión. */
export function adopt(remote: RemoteSite) { setVersion(remote.id, remote.version); }

export async function remove(id: string): Promise<boolean> {
  if (!config.value.enabled) return false;
  const v = knownVersion(id); if (v === undefined) return true;
  try {
    const r = await call(`/api/sites/${encodeURIComponent(id)}?expectedVersion=${v}`, { method: 'DELETE' });
    if (r.ok || r.status === 404) { setVersion(id, null); return true; }
    return false;
  } catch (e) { offline(e); return false; }
}

export interface RemoteEntry { remote: RemoteSite; kind: 'site' | 'legacy' | 'unknown' }
export async function list(): Promise<RemoteEntry[] | null> {
  if (!config.value.enabled) return null;
  syncState.value = 'syncing';
  try {
    const r = await call('/api/sites', { method: 'GET' });
    if (!r.ok) { syncState.value = 'error'; syncMessage.value = `El servidor respondió ${r.status}.`; return null; }
    const rows: RemoteSite[] = await r.json();
    syncState.value = 'ok'; syncMessage.value = '';
    return rows.map(remote => ({ remote, kind: isLegacyStudioDoc(remote.document) ? 'legacy' : remote.document && typeof remote.document.schema === 'number' && Array.isArray(remote.document.pages) ? 'site' : 'unknown' }));
  } catch (e) { offline(e); return null; }
}

/** Convierte una entrada del servidor en un proyecto de este editor. Los de REDPOLL Studio se
    convierten a una copia nueva y el original del servidor no se toca. */
export function toLocal(e: RemoteEntry): { site: Site; converted: boolean } {
  if (e.kind === 'legacy') { const { site } = fromLegacyStudio(structuredClone(e.remote.document)); site.name = e.remote.name || site.name; return { site: sanitizeSite(site), converted: true }; }
  const site = sanitizeSite(migrate(structuredClone(e.remote.document))); setVersion(site.id, e.remote.version); return { site, converted: false };
}

/** Plan de reconciliación entre lo local y el servidor (función pura, probada aparte). */
export function plan(local: Site[], remote: RemoteEntry[]): { download: RemoteEntry[]; upload: Site[]; legacy: RemoteEntry[] } {
  const byId = new Map(local.map(s => [s.id, s]));
  const download: RemoteEntry[] = []; const legacy: RemoteEntry[] = []; const seen = new Set<string>();
  for (const e of remote) {
    if (e.kind === 'legacy') { legacy.push(e); continue; }
    if (e.kind !== 'site') continue;
    seen.add(e.remote.id);
    const l = byId.get(e.remote.id);
    const remoteUpdated = Number(e.remote.document.updated) || Date.parse(e.remote.updatedAt) || 0;
    if (!l || (remoteUpdated > l.updated && knownVersion(l.id) !== e.remote.version)) download.push(e);
  }
  const upload = local.filter(s => !seen.has(s.id) || (knownVersion(s.id) === undefined));
  return { download, upload: upload.filter(s => !download.some(d => d.remote.id === s.id)), legacy };
}
