/* Recursos gráficos generados (SVG). Funcionan sin red y se pueden reemplazar por
   imágenes propias desde Recursos. */

const PATHS: Record<string, string> = {
  vase: 'M78 30h44l-4 30c40 22 52 92 24 170H58C30 152 42 82 82 60z',
  decanter: 'M88 18a12 12 0 1 1 24 0 12 12 0 1 1-24 0M92 32h16v46l38 46c12 22 8 84-46 106-54-22-58-84-46-106l38-46z',
  orb: 'M100 40a95 95 0 1 1 0 190 95 95 0 1 1 0-190',
  flacon: 'M82 22h36v34H82zM86 56h28v16l34 26v124a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10V98l34-26z',
  ring: 'M100 50a85 85 0 1 1 0 170 85 85 0 1 1 0-170m0 34a51 51 0 1 0 0 102 51 51 0 1 0 0-102',
  candle: 'M38 120h124v100a12 12 0 0 1-12 12H50a12 12 0 0 1-12-12zM100 70c14 16 14 32 0 42-14-10-14-26 0-42',
  tin: 'M30 120h140v22H30zM36 142h128v70a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z',
  knot: 'M100 50c50 0 80 40 60 80s-80 40-100 0 10-80 40-80m0 40a40 40 0 1 0 1 0'
};

export function artSVG(shape: string, hex: string, bg = 'none'): string {
  const d = PATHS[shape] || PATHS.vase;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${hex}" stop-opacity=".95"/><stop offset=".55" stop-color="${hex}" stop-opacity=".55"/><stop offset="1" stop-color="${hex}" stop-opacity=".9"/></linearGradient><radialGradient id="r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${hex}" stop-opacity=".55"/><stop offset="1" stop-color="${hex}" stop-opacity="0"/></radialGradient></defs>${bg !== 'none' ? `<rect width="200" height="260" fill="${bg}"/>` : ''}<ellipse cx="100" cy="150" rx="110" ry="120" fill="url(#r)"/><ellipse cx="100" cy="240" rx="62" ry="8" fill="#000" opacity=".28"/><path d="${d}" fill="url(#g)" fill-rule="evenodd" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/><path d="M76 90c-10 30-10 80 2 120" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}

/** Capas de montaña para parallax (editorial). */
export function ridgeSVG(fill: string, seed: number, h = 220): string {
  let r = seed; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let d = `M0 ${h}`; let y = 90 + rnd() * 60;
  for (let x = 0; x <= 1200; x += 40) { y = Math.max(20, Math.min(h - 30, y + (rnd() - 0.5) * 70)); d += ` L${x} ${y.toFixed(0)}`; }
  d += ` L1200 ${h} Z`;
  return `<svg viewBox="0 0 1200 ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="${fill}"/></svg>`;
}

export const ICONS: Record<string, string> = {
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg>'
};
