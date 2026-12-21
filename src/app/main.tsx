import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { route, openProject, toastMsg, site } from './store';
import * as store from './store';
import * as core from '../model/core';
import { Home } from './Home';
import { Editor } from './Editor';
import { Dialogs } from './ui';
import './styles.css';

function App() {
  const r = route.value;
  useEffect(() => { if (r.view === 'editor' && site.value?.id !== r.id) openProject(r.id); }, [r]);
  const t = toastMsg.value;
  useEffect(() => { if (!t) return; const h = setTimeout(() => (toastMsg.value = null), 2800); return () => clearTimeout(h); }, [t?.k]);
  return <>{r.view === 'home' ? <Home /> : <Editor />}<Dialogs /><div class={`toast ${t ? 'on' : ''}`} role="status" aria-live="polite">{t?.text}</div></>;
}

const fromHash = () => { const m = location.hash.match(/^#\/p\/([\w-]+)/); route.value = m ? { view: 'editor', id: m[1] } : { view: 'home' }; };
fromHash();
// Gancho de QA: solo con ?qa en la dirección. Permite medir y automatizar sin tocar la interfaz.
if (/[?&]qa\b/.test(location.search)) (window as any).__rp = { store, core };
render(<App />, document.getElementById('app')!);
