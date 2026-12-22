import type { SceneProps, ScenePose } from '../model/types';
import { safeColor, SCENE_DEFAULTS } from '../model/sanitize';

/* Escenas 3D reutilizables. three.js se carga bajo demanda desde la CDN la primera vez
   que una página contiene una escena; si WebGL no existe o la carga falla, se muestra
   la alternativa configurada. */

export const threeBase = (w: Window) => (w as any).__RP_THREE__ || 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
let threeP: Promise<any> | null = null;
const dynImport = (u: string) => import(/* @vite-ignore */ u);
export function loadThree(w: Window): Promise<any> {
  if (!threeP) threeP = dynImport(threeBase(w) + 'build/three.module.js').catch(e => { threeP = null; throw e; });
  return threeP;
}
export function hasWebGL(doc: Document): boolean {
  try { const c = doc.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

const SIL: Record<string, string> = {
  flacon: 'M40 8h40v30H40zM44 38h32v14l24 20v104a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8V72l24-20z',
  decanter: 'M50 6a10 10 0 1 1 20 0 10 10 0 1 1-20 0M54 18h12v40l30 40c8 14 8 62-36 82-44-20-44-68-36-82l30-40z',
  tin: 'M14 70h92v14H14zM18 84h84v60a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z',
  vase: 'M44 10h32l-4 30c34 20 40 90 10 140H38C8 130 14 60 48 40z',
  orb: 'M60 30a60 60 0 1 1 0 120 60 60 0 1 1 0-120',
  knot: 'M60 40a50 50 0 1 1 0 100 50 50 0 1 1 0-100m0 24a26 26 0 1 0 0 52 26 26 0 1 0 0-52',
  ring: 'M60 40a50 50 0 1 1 0 100 50 50 0 1 1 0-100m0 18a32 32 0 1 0 0 64 32 32 0 1 0 0-64',
  box: 'M20 40h80v100H20z', capsule: 'M40 30a20 20 0 0 1 40 0v120a20 20 0 0 1-40 0z',
  candle: 'M14 90h92v64a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8zM60 52c8 10 8 20 0 26-8-6-8-16 0-26'
};
const SVG_NS = 'http://www.w3.org/2000/svg';
/** Alternativa sin WebGL (y miniaturas). Se construye con nodos del DOM, nunca con texto
    interpolado: un color o un fondo ajeno no pueden convertirse en HTML. */
export function fallbackNode(doc: Document, p: SceneProps): HTMLElement | null {
  const f = p.fallback || '';
  if (/^(https?:|data:|blob:|asset:)/.test(f)) return null;
  const accent = safeColor(p.accent, SCENE_DEFAULTS.accent);
  const fill = safeColor(p.liquid?.color || p.color, SCENE_DEFAULTS.color);
  const box = doc.createElement('div'); box.className = 'rp-scene-fb';
  // Asignar por la propiedad de estilo: un valor no válido se descarta, no se interpreta.
  box.style.background = f || `radial-gradient(60% 60% at 50% 45%, ${/^#[0-9a-f]{6}$/i.test(accent) ? accent + '33' : accent}, transparent 70%)`;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 120 190'); svg.setAttribute('style', 'width:min(40%,220px);height:auto;opacity:.85'); svg.setAttribute('aria-hidden', 'true');
  const path = doc.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', SIL[p.primitive] || SIL.orb); path.setAttribute('fill', fill); path.setAttribute('fill-opacity', '.55');
  path.setAttribute('stroke', accent); path.setAttribute('stroke-width', '2');
  svg.appendChild(path); box.appendChild(svg);
  return box;
}
const addFallback = (host: HTMLElement, p: SceneProps) => { const el = fallbackNode(host.ownerDocument, p); if (el) host.appendChild(el); };

const ENV: Record<string, [number, number, number]> = { studio: [0xffffff, 0xffffff, 0xcfe6ff], warm: [0xfff0d6, 0xffb860, 0xffd9a0], cool: [0xd6f4ff, 0x9fe8f0, 0xffffff], night: [0xffffff, 0xff3020, 0x5070ff] };

export class SceneView {
  canvas: HTMLCanvasElement;
  private T: any; private r: any; private scene: any; private cam: any; private root: any; private spin: any; private obj: any;
  private metals: any[] = []; private liquid: any = null; private liq = { min: 0, max: 1 }; private plane: any; private flame: any = null; private flameLight: any = null;
  private cur: ScenePose; private target: ScenePose;
  private spinY = 0; private vel = 0; private drag = false; private lastX = 0; private px = 0; private py = 0; private spx = 0; private spy = 0;
  private visible = true; private raf = 0; private last = 0; private key = ''; private destroyed = false;
  private io?: IntersectionObserver; private off: (() => void)[] = [];
  private over: Record<string, string> = {};
  constructor(private host: HTMLElement, public p: SceneProps, T: any, private mode: string, private reduced: boolean) {
    this.T = T;
    const doc = host.ownerDocument; const w = doc.defaultView!;
    this.canvas = doc.createElement('canvas'); this.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(this.canvas);
    const mobile = w.innerWidth < 760;
    this.r = new T.WebGLRenderer({ canvas: this.canvas, antialias: !mobile || p.quality === 'high', alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: mode === 'thumb' });
    const dpr = Math.min(w.devicePixelRatio || 1, p.quality === 'low' ? 1 : mobile ? 1.5 : 2);
    this.r.setPixelRatio(dpr); this.r.outputColorSpace = T.SRGBColorSpace; this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05 * (p.light || 1);
    this.r.localClippingEnabled = true; this.r.setClearColor(0, 0);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(p.fov, 1, 0.1, 100);
    this.root = new T.Group(); this.spin = new T.Group(); this.root.add(this.spin); this.scene.add(this.root);
    this.plane = new T.Plane(new T.Vector3(0, -1, 0), 0);
    const pose = p.poses.find(x => x.id === p.pose) || p.poses[0] || { id: '', name: '', x: 0, y: 0, scale: 1, rx: 0, ry: 0, rz: 0 };
    this.cur = { ...pose }; this.target = { ...pose };
    this.setEnv(); this.build(); this.resize();
    const ro = new (w as any).ResizeObserver(() => this.resize()); ro.observe(host); this.off.push(() => ro.disconnect());
    this.io = new (w as any).IntersectionObserver((es: any[]) => { this.visible = es[0].isIntersecting; }, { rootMargin: '120px' }); this.io!.observe(host);
    if (mode === 'live' && p.drag) this.bindDrag();
    if (mode === 'live' && p.pointer) { const mv = (e: PointerEvent) => { this.px = e.clientX / w.innerWidth * 2 - 1; this.py = e.clientY / w.innerHeight * 2 - 1; }; w.addEventListener('pointermove', mv); this.off.push(() => w.removeEventListener('pointermove', mv)); }
    const loop = (t: number) => { if (this.destroyed) return; this.raf = w.requestAnimationFrame(loop); this.frame(t); };
    this.raf = w.requestAnimationFrame(loop);
  }
  private get w() { return this.host.ownerDocument.defaultView!; }
  private bindDrag() {
    const c = this.host;
    const down = (e: PointerEvent) => { this.drag = true; this.lastX = e.clientX; this.vel = 0; };
    const move = (e: PointerEvent) => { if (!this.drag) return; const dx = e.clientX - this.lastX; this.lastX = e.clientX; this.vel = dx * 0.01; this.spinY += dx * 0.008; };
    const up = () => { this.drag = false; };
    c.addEventListener('pointerdown', down); this.w.addEventListener('pointermove', move); this.w.addEventListener('pointerup', up); this.w.addEventListener('pointercancel', up);
    c.style.cursor = 'grab'; c.style.touchAction = 'pan-y';
    this.off.push(() => { c.removeEventListener('pointerdown', down); this.w.removeEventListener('pointermove', move); this.w.removeEventListener('pointerup', up); });
  }
  private setEnv() {
    const T = this.T; const s = new T.Scene(); const [a, b, c] = ENV[this.p.environment] || ENV.studio;
    s.add(new T.Mesh(new T.BoxGeometry(40, 40, 40), new T.MeshBasicMaterial({ color: 0x060708, side: T.BackSide })));
    const panel = (w: number, h: number, pos: number[], col: number, k: number) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); s.add(m); };
    panel(12, 3, [0, 14, 2], a, 4); panel(3, 18, [-12, 0, 5], a, 5); panel(3, 18, [12, 1, -3], b, 5); panel(8, 8, [0, 2, -14], b, 2.5); panel(2, 14, [7, 2, 11], c, 2); panel(14, 3, [0, -8, 8], 0xffffff, .5);
    const pm = new T.PMREMGenerator(this.r); this.scene.environment = pm.fromScene(s, 0.02).texture; pm.dispose();
    s.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose(); });
    const key = new T.DirectionalLight(0xfff2e4, 1.6); key.position.set(4, 6, 7); this.scene.add(key);
    const rim = new T.DirectionalLight(b, 2); rim.position.set(-6, 3, -5); this.scene.add(rim);
    this.scene.add(new T.AmbientLight(0xffffff, 0.25));
  }
  private mat(kind: string, color: string): any {
    const T = this.T; const c = new T.Color(color);
    if (kind === 'glass') {
      // Vidrio translúcido: brillos del entorno + opacidad baja. Más estable que la transmisión
      // y una pasada de render menos, que en móviles se nota.
      const tint = c.getHSL({ h: 0, s: 0, l: 0 }).s > 0.15;
      const m = new T.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0, transparent: true, opacity: tint ? 0.5 : 0.26, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, specularIntensity: 1, depthWrite: false, side: T.DoubleSide });
      m.userData.glass = true; return m;
    }
    if (kind === 'metal') return new T.MeshStandardMaterial({ color: c, metalness: 1, roughness: 0.22, envMapIntensity: 1.6 });
    if (kind === 'gloss') return new T.MeshPhysicalMaterial({ color: c, metalness: 0.1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
    if (kind === 'clay') return new T.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0 });
    return new T.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0.05 });
  }
  private metal(color: string) { const m = new this.T.MeshStandardMaterial({ color: new this.T.Color(color), metalness: 1, roughness: 0.26, envMapIntensity: 1.5 }); this.metals.push(m); return m; }
  private lathe(pts: number[][], seg: number) { return new this.T.LatheGeometry(pts.map(p => new this.T.Vector2(p[0], p[1])), seg); }
  private smooth(ctrl: number[][]) { const T = this.T; const c = new T.SplineCurve(ctrl.map(p => new T.Vector2(p[0], p[1]))); const pts = c.getPoints(80).map((v: any) => [Math.max(v.x, 0.001), v.y]); return [[0, ctrl[0][1]], ...pts, [0, ctrl[ctrl.length - 1][1]]]; }
  private addLiquid(pts: number[][], seg: number, min: number, max: number, flat = false) {
    const p = this.p; if (!p.liquid) return;
    const T = this.T;
    const m = new T.MeshPhysicalMaterial({ color: new T.Color(this.over.liquidColor || p.liquid.color), emissive: new T.Color(this.over.liquidColor || p.liquid.color), emissiveIntensity: 0.25, roughness: 0.12, clearcoat: 1, side: T.DoubleSide, flatShading: flat, clippingPlanes: [this.plane] });
    this.liquid = new T.Mesh(this.lathe(pts, seg), m); this.liq = { min, max }; this.obj.add(this.liquid);
  }
  private build() {
    const T = this.T; let p = this.p;
    if (this.obj) { this.spin.remove(this.obj); this.obj.traverse((o: any) => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => m?.dispose()); }); }
    this.metals = []; this.liquid = null; this.flame = null; this.flameLight = null;
    const g = new T.Group(); this.obj = g;
    const color = this.over.color || p.color, accent = this.over.accent || p.accent;
    p = { ...p, primitive: (this.over.primitive as any) || p.primitive, material: (this.over.material as any) || p.material };
    const body = (geo: any) => { const m = new T.Mesh(geo, this.mat(p.material, color)); g.add(m); return m; };
    switch (p.primitive) {
      case 'flacon': {
        const m = this.mat(p.material, color); if (p.material === 'glass') m.flatShading = true;
        g.add(new T.Mesh(this.lathe([[0, 0], [0.9, 0], [1.02, 0.08], [1.02, 2.0], [0.9, 2.26], [0.44, 2.42], [0.42, 2.64], [0, 2.64]], 8), m));
        this.addLiquid([[0, 0.22], [0.88, 0.22], [0.88, 1.95], [0.76, 2.18], [0, 2.24]], 8, 0.22, 2.1, true);
        g.add(new T.Mesh(this.lathe([[0, 2.6], [0.52, 2.6], [0.52, 3.3], [0.44, 3.4], [0, 3.4]], 8), this.metal(accent)));
        break;
      }
      case 'decanter': {
        const b = this.smooth([[0.7, 0], [1.1, 0.16], [1.22, 0.95], [1.04, 1.75], [0.55, 2.4], [0.3, 2.85], [0.27, 3.4], [0.36, 3.56]]);
        body(this.lathe(b, 96));
        this.addLiquid(b.map(v => [v[0] * 0.9, v[1] * 0.96 + 0.1]), 96, 0.1, 2.5);
        const ring = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 64), this.metal(accent)); ring.position.y = 3.6; g.add(ring);
        const st = new T.Mesh(new T.SphereGeometry(0.55, 48, 32), this.mat(p.material, color)); st.position.y = 4.05; g.add(st);
        break;
      }
      case 'tin': {
        g.add(new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 0.9, 72), this.mat(p.material === 'glass' ? 'gloss' : p.material, color)));
        const lid = new T.Mesh(new T.CylinderGeometry(1.44, 1.44, 0.26, 72), this.metal(accent)); lid.position.y = 0.56; g.add(lid);
        const ring = new T.Mesh(new T.TorusGeometry(0.9, 0.03, 12, 72), this.metal(accent)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.7; g.add(ring);
        break;
      }
      case 'vase': {
        const v = this.smooth([[0.5, 0], [1.0, 0.3], [1.25, 1.2], [0.9, 2.3], [0.45, 2.9], [0.52, 3.4], [0.6, 3.5]]);
        body(this.lathe(v, 96));
        this.addLiquid(v.map(q => [q[0] * 0.9, q[1] * 0.95 + 0.08]), 96, 0.08, 3.2);
        break;
      }
      case 'orb': {
        body(new T.SphereGeometry(1.4, 96, 64));
        const pts: number[][] = []; for (let i = 0; i <= 48; i++) { const a = -Math.PI / 2 + (i / 48) * Math.PI; pts.push([Math.max(0.001, Math.cos(a) * 1.3), Math.sin(a) * 1.3]); }
        this.addLiquid(pts, 72, -1.3, 1.3);
        break;
      }
      case 'knot': body(new T.TorusKnotGeometry(1, 0.34, 260, 40)); break;
      case 'ring': { const m = new T.Mesh(new T.TorusGeometry(1.2, 0.36, 48, 128), p.material === 'glass' ? this.mat('glass', color) : this.metal(this.over.color || color)); g.add(m); break; }
      case 'capsule': body(new T.CapsuleGeometry(0.8, 1.6, 16, 48)); break;
      case 'box': {
        const s = new T.Shape(); const w = 1.1, h = 1.5, r = 0.3;
        s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
        const geo = new T.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 6, curveSegments: 24 }); geo.translate(0, 0, -0.6); body(geo);
        break;
      }
      case 'candle': {
        const vm = this.mat(p.material, color); vm.side = T.DoubleSide;
        g.add(new T.Mesh(this.lathe([[0, 0], [1.0, 0], [1.2, 0.18], [1.22, 1.4], [1.14, 1.5], [1.06, 1.44], [1.04, 0.34], [0, 0.34]], 72), vm));
        const wax = new T.Mesh(new T.CylinderGeometry(1.03, 1.03, 0.9, 72), new T.MeshStandardMaterial({ color: new T.Color(this.over.liquidColor || p.liquid?.color || '#f3eee2'), roughness: 0.6 })); wax.position.y = 0.86; g.add(wax);
        const ring = new T.Mesh(new T.TorusGeometry(1.16, 0.035, 12, 96), this.metal(accent)); ring.rotation.x = Math.PI / 2; ring.position.y = 1.5; g.add(ring);
        const wick = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 8), new T.MeshStandardMaterial({ color: 0x120f0c })); wick.position.y = 1.44; g.add(wick);
        this.flame = new T.Mesh(new T.SphereGeometry(0.085, 16, 16), new T.MeshBasicMaterial({ color: 0xffd98a })); this.flame.scale.set(1, 2.4, 1); this.flame.position.y = 1.78; g.add(this.flame);
        this.flameLight = new T.PointLight(0xffb15c, 5, 7); this.flameLight.position.y = 2; g.add(this.flameLight);
        break;
      }
    }
    if (p.source === 'model' && p.model) this.loadModel(p.model);
    g.traverse((o: any) => { if (o.material?.userData?.glass) o.renderOrder = 2; });
    if (this.liquid) this.liquid.renderOrder = 1;
    this.fitObj(g); this.spin.add(g); this.key = this.modelKey(p);
  }
  private fitObj(g: any) {
    const T = this.T; g.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(g); const size = box.getSize(new T.Vector3()); const c = box.getCenter(new T.Vector3());
    const k = 3 / Math.max(size.y, size.x * 1.2, 0.001);
    g.scale.setScalar(k); g.position.set(-c.x * k, -c.y * k, -c.z * k);
  }
  private async loadModel(url: string) {
    try {
      const base = threeBase(this.w);
      const mod = await dynImport(base + 'examples/jsm/loaders/GLTFLoader.js');
      const gltf: any = await new Promise((res, rej) => new mod.GLTFLoader().load(url, res, undefined, rej));
      if (this.destroyed) return;
      this.obj.clear(); this.obj.position.set(0, 0, 0); this.obj.scale.setScalar(1); this.obj.add(gltf.scene); this.fitObj(this.obj);
    } catch (e) { console.warn('REDPOLL: no se pudo cargar el modelo 3D', e); }
  }
  private modelKey(p: SceneProps) { return [p.source, p.primitive, p.model, p.material, !!p.liquid, p.environment].join('|'); }
  private resize() {
    const r = this.host.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = this.p.fov; this.cam.updateProjectionMatrix();
  }
  update(p: SceneProps, over: Record<string, string> = {}) {
    const prevEnv = this.p.environment; const changedOver = JSON.stringify(over) !== JSON.stringify(this.over);
    this.p = p; this.over = over;
    if (prevEnv !== p.environment) this.setEnv();
    if (this.modelKey(p) !== this.key || changedOver) this.build();
    else this.build();
    this.r.toneMappingExposure = 1.05 * (p.light || 1);
    const pose = p.poses.find(x => x.id === (over.pose || p.pose)); if (pose) this.target = { ...pose };
    this.resize();
  }
  setOverrides(over: Record<string, string>) {
    const before = this.over; this.over = over;
    const T = this.T;
    if (over.color !== before.color || over.accent !== before.accent || over.primitive !== before.primitive || over.material !== before.material) { this.build(); }
    else if (over.liquidColor !== before.liquidColor && this.liquid) { const c = new T.Color(over.liquidColor || this.p.liquid?.color); this.liquid.material.color = c; this.liquid.material.emissive = c.clone(); }
    if (over.pose && over.pose !== before.pose) this.setPose(over.pose);
  }
  setPose(id: string) { const pose = this.p.poses.find(x => x.id === id || x.name === id); if (pose) this.target = { ...pose }; }
  private frame(t: number) {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
    if (!this.visible || this.host.ownerDocument.hidden) return;
    const T = this.T; const p = this.p; const red = this.reduced;
    const k = 1 - Math.exp(-dt * 3.2);
    for (const key of ['x', 'y', 'scale', 'rx', 'ry', 'rz'] as const) (this.cur as any)[key] += ((this.target as any)[key] - (this.cur as any)[key]) * k;
    if (!this.drag) this.vel *= 0.94;
    this.spinY += (red ? 0 : dt * (p.autoRotate || 0)) + this.vel;
    this.spx += (this.px - this.spx) * 0.06; this.spy += (this.py - this.spy) * 0.06;
    const d2r = Math.PI / 180;
    const visH = 2 * Math.tan(p.fov * Math.PI / 360) * 10, visW = visH * this.cam.aspect;
    const fit = Math.min(visH * 0.62, visW * 0.8) / 3;
    this.cam.position.set(0, 0, 10); this.cam.lookAt(0, 0, 0);
    this.root.position.set(this.cur.x * visW / 2, this.cur.y * visH / 2 + (p.float && !red ? Math.sin(t * 0.0011) * 0.06 : 0), 0);
    this.root.scale.setScalar(fit * this.cur.scale);
    this.root.rotation.set(this.cur.rx * d2r + this.spy * 0.12, 0, this.cur.rz * d2r);
    this.spin.rotation.y = this.cur.ry * d2r + this.spinY + this.spx * 0.3;
    if (this.liquid) {
      this.liquid.updateMatrixWorld(true);
      const lvl = Math.min(1, Math.max(0, Number(this.over.liquidLevel ?? p.liquid?.level ?? 1)));
      const y = this.liq.min + lvl * (this.liq.max - this.liq.min);
      this.plane.set(new T.Vector3(0, -1, 0), y); this.plane.applyMatrix4(this.liquid.matrixWorld);
    }
    if (this.flame) { const f = 1 + Math.sin(t * 0.021) * 0.08 + Math.sin(t * 0.037) * 0.06; this.flame.scale.set(1 / f, 2.4 * f, 1 / f); this.flameLight.intensity = 5 + (f - 1) * 30; }
    this.r.render(this.scene, this.cam);
    if (this.mode === 'thumb' && t > 600) { this.w.cancelAnimationFrame(this.raf); }
  }
  reparent(host: HTMLElement) { this.host = host; host.appendChild(this.canvas); this.io?.disconnect(); this.io?.observe(host); this.resize(); }
  destroy() {
    this.destroyed = true; this.w.cancelAnimationFrame(this.raf); this.io?.disconnect(); this.off.forEach(f => f());
    this.scene.traverse((o: any) => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => m?.dispose?.()); });
    this.r.dispose(); this.r.forceContextLoss?.(); this.canvas.remove();
  }
}

/** Mantiene vivas las escenas entre re-renderizados del editor. */
export class SceneManager {
  private views = new Map<string, SceneView>();
  private seen = new Set<string>();
  constructor(private win: Window, private mode: string, private reduced: boolean, private resolveUrl: (s: string) => string) {}
  begin() { this.seen.clear(); }
  attach(key: string, host: HTMLElement, props: SceneProps, over: Record<string, string>) {
    host.classList.add('rp-scene');
    this.seen.add(key);
    const p = { ...props, model: props.model ? this.resolveUrl(props.model) : props.model, fallback: props.fallback ? this.resolveUrl(props.fallback) : props.fallback };
    if (p.fallback && /^(https?:|data:|blob:)/.test(p.fallback)) host.style.backgroundImage = `url(${JSON.stringify(p.fallback)})`;
    if (this.mode === 'thumb' || !hasWebGL(host.ownerDocument)) { addFallback(host, p); return; }
    const ex = this.views.get(key);
    if (ex) { ex.reparent(host); ex.update(p, over); return; }
    loadThree(this.win).then(T => {
      if (!host.isConnected || this.views.has(key)) return;
      try { this.views.set(key, new SceneView(host, p, T, this.mode, this.reduced)); host.style.backgroundImage = ''; }
      catch (e) { addFallback(host, p); }
    }).catch(() => { if (!host.querySelector('.rp-scene-fb')) addFallback(host, p); });
  }
  end() { for (const [k, v] of this.views) if (!this.seen.has(k)) { v.destroy(); this.views.delete(k); } }
  get(key: string) { return this.views.get(key); }
  overrides(key: string, over: Record<string, string>) { this.views.get(key)?.setOverrides(over); }
  pose(nodeId: string, pose: string) { for (const [k, v] of this.views) if (k === nodeId || k.startsWith(nodeId + ':')) v.setPose(pose); }
  destroy() { this.views.forEach(v => v.destroy()); this.views.clear(); }
}
