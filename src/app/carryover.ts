import { fromLegacyStudio, isLegacyStudioDoc } from '../model/legacy';
import type { Site } from '../model/types';
import { sanitizeSite } from '../model/sanitize';

/** Clave donde la versión anterior de REDPOLL (Angular) guardaba sus sitios en este mismo origen. */
export const PREVIOUS_KEY = 'redpoll.site-documents.v7';
/** Marca de que ya se trajeron. La clave anterior nunca se borra ni se reescribe. */
export const CARRYOVER_MARK = 'redpoll.carryover.v7';

export interface CarryOverResult { imported: number; skipped: number; missingImages: number }

interface ProjectStore {
  all(store: 'projects'): Promise<any[]>;
  put(store: 'projects', v: any): Promise<void>;
}

const safeLocalStorage = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** Identificador estable: volver a ejecutar nunca duplica, y no choca con el documento original en el servidor. */
export const carriedId = (docId: unknown) => `lg-${String(docId ?? '').replace(/[^\w-]/g, '').slice(0, 64)}`;

/**
 * Trae una sola vez los proyectos que dejó la versión anterior en este dispositivo.
 * Solo marca la tarea como hecha cuando todo quedó guardado; si algo falla, se reintenta en el próximo arranque.
 */
export async function carryOverPrevious(store: ProjectStore, ls: Storage | null = safeLocalStorage()): Promise<CarryOverResult | null> {
  if (!ls || ls.getItem(CARRYOVER_MARK)) return null;
  const raw = ls.getItem(PREVIOUS_KEY);
  if (!raw) return null;
  let docs: unknown;
  try { docs = JSON.parse(raw); } catch { ls.setItem(CARRYOVER_MARK, 'ilegible'); return { imported: 0, skipped: 1, missingImages: 0 }; }
  if (!Array.isArray(docs)) { ls.setItem(CARRYOVER_MARK, 'ilegible'); return { imported: 0, skipped: 1, missingImages: 0 }; }
  const have = new Set((await store.all('projects')).map(p => p.id));
  const res: CarryOverResult = { imported: 0, skipped: 0, missingImages: 0 };
  for (const doc of docs) {
    if (!isLegacyStudioDoc(doc)) { res.skipped++; continue; }
    const id = carriedId((doc as any).id);
    if (id === 'lg-') { res.skipped++; continue; }
    if (have.has(id)) continue;
    let site: Site;
    try { const r = fromLegacyStudio(doc); site = sanitizeSite(r.site); res.missingImages += r.report.missingImages; } catch { res.skipped++; continue; }
    site.id = id;
    await store.put('projects', site);
    have.add(id); res.imported++;
  }
  ls.setItem(CARRYOVER_MARK, new Date().toISOString());
  return res;
}
