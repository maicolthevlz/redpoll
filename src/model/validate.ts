import type { Site, Action } from './types';

/** Revisa que todo lo que un sitio referencia exista: destinos, variables, colecciones,
    componentes, páginas y poses 3D. Devuelve mensajes legibles. */
export function validateSite(site: Site): string[] {
  const out: string[] = [];
  const vars = new Set(site.vars.map(v => v.name));
  const cols = new Set(site.collections.map(c => c.id));
  const comps = new Set(site.components.map(c => c.id));
  const pages = new Set(site.pages.map(p => p.id));
  for (const pg of [...site.pages, ...site.components.map(c => ({ name: c.name, nodes: c.nodes, root: c.root }))]) {
    const ids = new Set(Object.keys(pg.nodes));
    if (!ids.has(pg.root)) out.push(`${pg.name}: falta la raíz`);
    for (const n of Object.values(pg.nodes)) {
      const where = `${pg.name} › ${n.name}`;
      n.children.forEach(c => { if (!ids.has(c)) out.push(`${where}: hijo inexistente ${c}`); });
      for (const ev of n.events || []) {
        ev.if?.forEach(c => { if (!vars.has(c.var.split('.')[0])) out.push(`${where}: condición sobre variable inexistente "${c.var}"`); });
        for (const a of ev.actions as (Action & { target?: string; var?: string; pose?: string; page?: string })[]) {
          if (a.target && !a.target.startsWith('$') && !ids.has(a.target)) out.push(`${where}: acción ${a.do} apunta a un elemento inexistente`);
          if (a.var && !vars.has(a.var)) out.push(`${where}: acción ${a.do} usa la variable inexistente "${a.var}"`);
          if (a.do === 'pose' && a.target && ids.has(a.target)) { const sc = pg.nodes[a.target].props.scene; if (!sc || !sc.poses.some(p => p.id === a.pose || p.name === a.pose)) out.push(`${where}: pose "${a.pose}" no existe`); }
          if (a.do === 'navigate' && !pages.has(a.page!)) out.push(`${where}: página de destino inexistente`);
        }
      }
      const b = n.bind;
      [...(b?.visible || []), ...(b?.states || []).flatMap(s => s.when)].forEach(c => { if (!vars.has(c.var.split('.')[0])) out.push(`${where}: enlace con variable inexistente "${c.var}"`); });
      b?.states?.forEach(s => { if (!n.style.states?.[s.state]) out.push(`${where}: estado "${s.state}" sin estilo definido`); });
      if (n.type === 'repeat' && n.props.collection) { const c = n.props.collection; if (c.startsWith('var:') ? !vars.has(c.slice(4)) : !cols.has(c)) out.push(`${where}: el repetidor usa datos inexistentes "${c}"`); }
      if (n.props.filterVar && !vars.has(n.props.filterVar)) out.push(`${where}: filtro con variable inexistente`);
      if (n.props.bindVar && !vars.has(n.props.bindVar)) out.push(`${where}: campo enlazado a variable inexistente`);
      if (n.type === 'instance' && !comps.has(n.props.component || '')) out.push(`${where}: componente inexistente`);
      for (const m of n.motion || []) { const src = m.scroll?.source; if (src && src !== 'self' && src !== 'parent' && !ids.has(src)) out.push(`${where}: el scroll se mide sobre un elemento inexistente`); }
      const json = JSON.stringify({ p: n.props.text, b });
      for (const mm of json.matchAll(/from:([\w-]+)/g)) if (!cols.has(mm[1])) out.push(`${where}: busca en la colección inexistente "${mm[1]}"`);
    }
  }
  return out;
}
