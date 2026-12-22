import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { route, openProject, toastMsg, site, flushSave, go, picking, previewOpen, exportOpen, sheet, testMode } from './store';
import * as store from './store';
import * as core from '../model/core';
import { Home, homeBack, homeTab, tabFromHash } from './Home';
import { Editor } from './Editor';
import { Dialogs, dismissDialog } from './ui';
import { installErrorHandlers } from './errors';
import './styles.css';

installErrorHandlers(window);

function App() {
  const r = route.value;
  useEffect(() => { if (r.view === 'editor' && site.value?.id !== r.id) openProject(r.id); }, [r]);
  const t = toastMsg.value;
  useEffect(() => { if (!t) return; const h = setTimeout(() => (toastMsg.value = null), 2800); return () => clearTimeout(h); }, [t?.k]);
  return <>{r.view === 'home' ? <Home /> : <Editor />}<Dialogs /><div class={`toast ${t ? 'on' : ''}`} role="status" aria-live="polite">{t?.text}</div></>;
}

const fromHash = () => { const m = location.hash.match(/^#\/p\/([\w-]+)/); route.value = m ? { view: 'editor', id: m[1] } : { view: 'home' }; };
fromHash();
// Enlaces a un proyecto o a una pestaña con la app ya abierta (marcadores, otra pestaña, el sistema).
addEventListener('hashchange', () => {
  const was = route.value;
  fromHash();
  const now = route.value;
  if (now.view === 'home') homeTab.value = tabFromHash();
  if (was.view === 'editor' && (now.view !== 'editor' || now.id !== was.id)) void flushSave();
});
// Puente con la app de Android: guardar al pasar a segundo plano y el botón Atrás del sistema.
const w = window as any;
w.redpollFlush = () => { void flushSave(); };
w.redpollBack = () => {
  if (dismissDialog()) return true;
  if (picking.value) { picking.value = null; return true; }
  if (previewOpen.value) { previewOpen.value = false; return true; }
  if (exportOpen.value) { exportOpen.value = false; return true; }
  if (sheet.value) { sheet.value = null; return true; }
  if (route.value.view === 'editor') {
    if (testMode.value) { testMode.value = false; return true; }
    void flushSave().finally(() => go({ view: 'home' }));
    return true;
  }
  return homeBack();
};
// Gancho de QA: solo con ?qa en la dirección. Permite medir y automatizar sin tocar la interfaz.
if (/[?&]qa\b/.test(location.search)) (window as any).__rp = { store, core };
render(<App />, document.getElementById('app')!);
