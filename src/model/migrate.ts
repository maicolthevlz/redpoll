import { SCHEMA_VERSION } from './types';
import type { Site } from './types';
import { newSite, defaultScene } from './core';

/* Cada paso convierte la versión N en N+1. Los proyectos guardados o importados
   pasan por aquí antes de abrirse, así un archivo viejo nunca rompe el editor. */
type Step = (d: any) => any;

const steps: Record<number, Step> = {
  // v1: estilos planos (node.style = {...}) y "animations" sueltas.
  1: d => {
    for (const p of d.pages || []) for (const k in p.nodes) {
      const n = p.nodes[k];
      if (n.style && !n.style.base) n.style = { base: n.style };
      if (n.animations && !n.motion) { n.motion = n.animations; delete n.animations; }
    }
    d.schema = 2; return d;
  },
  // v2: responsive vivía en style.responsive.{tablet,mobile}; variables sin tipo.
  2: d => {
    for (const p of d.pages || []) for (const k in p.nodes) {
      const s = p.nodes[k].style;
      if (s?.base?.responsive) { s.responsive = s.base.responsive; delete s.base.responsive; }
      if (s?.responsive) { if (s.responsive.tablet) s.tablet = s.responsive.tablet; if (s.responsive.mobile) s.mobile = s.responsive.mobile; delete s.responsive; }
    }
    (d.vars || []).forEach((v: any) => { if (!v.type) v.type = Array.isArray(v.initial) ? 'list' : typeof v.initial === 'number' ? 'number' : 'text'; if (typeof v.initial !== 'string') v.initial = JSON.stringify(v.initial); });
    d.schema = 3; return d;
  }
};

export function migrate(input: any): Site {
  if (!input || typeof input !== 'object' || !Array.isArray(input.pages)) throw new Error('El archivo no es un proyecto de REDPOLL.');
  let d = JSON.parse(JSON.stringify(input));
  let v = typeof d.schema === 'number' ? d.schema : 1;
  if (v > SCHEMA_VERSION) throw new Error(`Este proyecto se creó con una versión más nueva de REDPOLL (formato ${v}).`);
  while (v < SCHEMA_VERSION) { d = steps[v](d); v = d.schema; }
  return fill(d);
}

/** Completa campos que faltan con valores por defecto. */
function fill(d: any): Site {
  const base = newSite(d.name);
  const out: Site = {
    ...base, ...d,
    tokens: { ...base.tokens, ...(d.tokens || {}) },
    settings: { ...base.settings, ...(d.settings || {}), cursor: { ...base.settings.cursor, ...(d.settings?.cursor || {}) } },
    components: d.components || [], vars: d.vars || [], collections: d.collections || [], assets: d.assets || []
  };
  for (const p of out.pages) for (const k in p.nodes) {
    const n: any = p.nodes[k];
    n.children ||= []; n.props ||= {}; n.style ||= { base: {} }; n.style.base ||= {};
    if (n.type === 'scene3d') n.props.scene = { ...defaultScene(), ...(n.props.scene || {}) };
  }
  return out;
}
