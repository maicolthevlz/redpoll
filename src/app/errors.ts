/* Registro local de errores. Sin servicios externos: guarda los últimos fallos en este
   navegador para que el usuario pueda descargarlos y enviarlos si algo va mal.
   Nunca guarda contenido de proyectos: solo el tipo, un mensaje acortado y limpio y dónde. */

export const ERRORS_KEY = 'redpoll.errors.v1';
export const MAX_ERRORS = 50;
export interface ErrorEntry { at: string; kind: string; message: string; where?: string }

const ls = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** Quita lo que podría ser personal o pesado: data URL, consultas de URL, correos y números largos. */
export function scrub(v: unknown): string {
  return String(v ?? '')
    .replace(/data:[^\s"'()]+/gi, 'data:…')
    .replace(/(https?:\/\/[^\s?#"'()]+)[?#][^\s"'()]*/gi, '$1?…')
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[correo]')
    .replace(/\d{6,}/g, '[número]')
    .slice(0, 300);
}

export function readErrors(): ErrorEntry[] {
  try { const v = JSON.parse(ls()?.getItem(ERRORS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function clearErrors() { try { ls()?.removeItem(ERRORS_KEY); } catch {} }

export function logError(kind: string, err: unknown, where?: string): void {
  const e: any = err;
  const message = scrub(e instanceof Error ? `${e.name}: ${e.message}` : typeof e === 'object' && e && 'message' in e ? e.message : e);
  const entry: ErrorEntry = { at: new Date().toISOString(), kind: scrub(kind).slice(0, 40), message, ...(where ? { where: scrub(where).slice(0, 120) } : {}) };
  try {
    const list = readErrors(); list.push(entry);
    ls()?.setItem(ERRORS_KEY, JSON.stringify(list.slice(-MAX_ERRORS)));
  } catch { /* almacenamiento lleno o no disponible: no hay dónde registrarlo */ }
  try { console.error(`[redpoll] ${entry.kind}: ${entry.message}`); } catch {}
}

/** Errores no capturados y promesas rechazadas de la página del editor. */
export function installErrorHandlers(w: Window) {
  w.addEventListener('error', (ev: ErrorEvent) => {
    const file = ev.filename ? `${ev.filename.split('/').pop()}:${ev.lineno}` : '';
    logError('error', ev.error || ev.message, file);
  });
  w.addEventListener('unhandledrejection', (ev: PromiseRejectionEvent) => logError('promesa', ev.reason));
}
