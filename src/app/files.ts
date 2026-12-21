import { toast } from './store';

type AndroidExportBridge = { postMessage: (data: string) => void; onmessage: ((event: { data: string }) => void) | null };
declare global { interface Window { RedpollAndroid?: { saveFile(name: string, mime: string, text: string): string }; RedpollAndroidExport?: AndroidExportBridge } }
let androidExportPending = false;

/** Descarga: usa la capacidad del visor si existe; si no, un enlace normal; si falla, copia al portapapeles. */
export async function download(name: string, text: string, type: string) {
  // En la app de Android el WebView no descarga blobs: el puente nativo guarda en Descargas.
  const android = window.RedpollAndroid;
  if (android?.saveFile) { try { const r = android.saveFile(name, type, text); if (r === 'ok') toast(`Guardado en Descargas/Redpoll: ${name}`); else if (r !== 'pending') toast('No se pudo guardar el archivo.'); return; } catch { toast('No se pudo guardar el archivo.'); return; } }
  // Contenedor Android con selector de documentos (WebMessageListener RedpollAndroidExport).
  const picker = window.RedpollAndroidExport;
  if (picker) {
    if (androidExportPending) { toast('Termina la exportación en curso.'); return; }
    androidExportPending = true;
    const done = (data: string) => {
      androidExportPending = false;
      picker.onmessage = null;
      if (data === 'saved') toast('Archivo guardado');
      else if (data === 'too-large') toast('El archivo supera el tamaño admitido en Android.');
      else if (data !== 'cancelled') toast('No se pudo guardar el archivo.');
    };
    picker.onmessage = ({ data }) => done(data);
    try { picker.postMessage(JSON.stringify({ name, text, type })); } catch { done('error'); }
    return;
  }
  const c = (window as any).claude;
  if (c?.use) { try { const d = await Promise.race([c.use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]) as any; if (d) { await d.save({ filename: name, data: new Blob([text], { type }) }); toast('Archivo listo'); return; } } catch { /* sigue con el respaldo */ } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Archivo listo'); }
  catch { copyText(text); }
}
export async function copyText(text: string) { try { await navigator.clipboard.writeText(text); toast('Copiado al portapapeles'); } catch { toast('No se pudo copiar. Prueba la descarga.'); } }
export const fileName = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'sitio';
