/* REDPOLL — modelo de documento.
   Un sitio es JSON puro. El editor, el lienzo, la vista previa y la exportación
   leen exactamente esta estructura a través del mismo runtime. */

export const SCHEMA_VERSION = 3;

export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export const BREAKPOINTS: { id: Breakpoint; label: string; width: number; query: string }[] = [
  { id: 'desktop', label: 'Escritorio', width: 1280, query: '' },
  { id: 'tablet', label: 'Tableta', width: 834, query: '(max-width: 1024px)' },
  { id: 'mobile', label: 'Móvil', width: 390, query: '(max-width: 640px)' }
];

/** Valores CSS. Números = px salvo propiedades sin unidad. "token:<id>" apunta a un color o fuente del sistema. */
export type StyleValue = string | number;
export type Style = Record<string, StyleValue>;

export interface StyleSet {
  /** Escritorio (base). */
  base: Style;
  tablet?: Style;
  mobile?: Style;
  hover?: Style;
  press?: Style;
  focus?: Style;
  /** Estados con nombre: se activan con acciones o condiciones. */
  states?: Record<string, Style>;
}

export type NodeType =
  | 'box' | 'text' | 'button' | 'image' | 'video' | 'svg'
  | 'input' | 'scene3d' | 'repeat' | 'instance';

export interface Cond { var: string; op: '==' | '!=' | '>' | '<' | '>=' | '<=' | 'truthy' | 'falsy' | 'contains'; value?: string }

/** Enlace de datos: expresión con {{ }} o tabla de valores según una variable. */
export type Binding = string | { map: string; cases: Record<string, string>; fallback?: string };

export interface Bindings {
  text?: Binding;
  src?: Binding;
  href?: Binding;
  value?: Binding;
  visible?: Cond[];
  /** Estados activos mientras se cumpla la condición. */
  states?: { state: string; when: Cond[] }[];
  style?: Record<string, Binding>;
  /** Para escenas 3D: color, color del líquido, nivel, pose. */
  scene?: Record<string, Binding>;
}

export type Trigger =
  | 'click' | 'hoverIn' | 'hoverOut' | 'submit' | 'change'
  | 'inView' | 'outView' | 'load' | 'keyEsc';

export type Action =
  | { do: 'setVar'; var: string; op: 'set' | 'toggle' | 'inc' | 'dec'; value?: string; delay?: number }
  | { do: 'listAdd'; var: string; item: Record<string, string>; delay?: number }
  | { do: 'listRemove'; var: string; key: string; delay?: number }
  | { do: 'listQty'; var: string; key: string; by: number; delay?: number }
  | { do: 'listClear'; var: string; delay?: number }
  | { do: 'state'; target: string; state: string; mode: 'on' | 'off' | 'toggle'; delay?: number }
  | { do: 'visibility'; target: string; mode: 'show' | 'hide' | 'toggle'; delay?: number }
  | { do: 'scrollTo'; target: string; delay?: number }
  | { do: 'scrollBy'; target: string; amount: number; delay?: number }
  | { do: 'navigate'; page: string; delay?: number }
  | { do: 'openUrl'; url: string; newTab?: boolean; delay?: number }
  | { do: 'playMotion'; target: string; delay?: number }
  | { do: 'pose'; target: string; pose: string; delay?: number }
  | { do: 'toast'; text: string; delay?: number }
  | { do: 'saveForm'; var: string; delay?: number }
  | { do: 'resetForm'; delay?: number }
  | { do: 'copy'; text: string; delay?: number };

export interface Interaction {
  id: string;
  on: Trigger;
  if?: Cond[];
  actions: Action[];
}

export type Ease = 'linear' | 'ease' | 'out' | 'in' | 'inOut' | 'expo' | 'back' | 'spring' | string;

export interface MotionFrame {
  opacity?: number; x?: number | string; y?: number | string; scale?: number;
  rotate?: number; rotateX?: number; rotateY?: number; skewX?: number;
  blur?: number;
  /** Máscara de revelado: porcentaje recortado desde abajo (0–100). */
  clip?: number;
}

export interface Motion {
  id: string;
  name?: string;
  trigger: 'load' | 'inView' | 'scroll' | 'hover' | 'press' | 'loop' | 'manual';
  from: MotionFrame;
  to: MotionFrame;
  duration: number;
  delay: number;
  ease: Ease;
  repeat?: number;
  yoyo?: boolean;
  /** Retraso entre hijos o fragmentos. */
  stagger?: number;
  /** Divide el texto en palabras o letras. 'children' anima cada hijo. */
  split?: 'none' | 'words' | 'chars' | 'children';
  once?: boolean;
  /** Para scroll: tramo del recorrido (0–100) y elemento que lo mide. */
  scroll?: { start: number; end: number; source?: 'self' | 'parent' | string };
}

export interface Effects {
  magnetic?: number;
  tilt?: number;
  cursorLabel?: string;
  cursorSize?: number;
}

export interface ScenePose { id: string; name: string; x: number; y: number; scale: number; rx: number; ry: number; rz: number }

export interface SceneProps {
  source: 'primitive' | 'model';
  primitive: 'flacon' | 'decanter' | 'tin' | 'vase' | 'orb' | 'knot' | 'ring' | 'box' | 'capsule' | 'candle';
  model?: string;
  material: 'glass' | 'metal' | 'gloss' | 'matte' | 'clay';
  color: string;
  accent: string;
  liquid?: { color: string; level: number } | null;
  environment: 'studio' | 'warm' | 'cool' | 'night';
  light: number;
  fov: number;
  autoRotate: number;
  drag: boolean;
  float: boolean;
  pointer: boolean;
  poses: ScenePose[];
  pose: string;
  /** Imagen o color cuando WebGL no está disponible. */
  fallback?: string;
  quality: 'auto' | 'low' | 'high';
}

export interface NodeProps {
  tag?: string;
  text?: string;
  href?: string;
  newTab?: boolean;
  src?: string;
  alt?: string;
  poster?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  svg?: string;
  inputType?: 'text' | 'email' | 'tel' | 'number' | 'textarea' | 'select' | 'checkbox' | 'range' | 'date';
  name?: string;
  placeholder?: string;
  label?: string;
  options?: string;
  required?: boolean;
  min?: number; max?: number; step?: number;
  /** El campo escribe en esta variable al cambiar. */
  bindVar?: string;
  anchor?: string;
  ariaLabel?: string;
  collection?: string;
  limit?: number;
  filterVar?: string;
  filterField?: string;
  component?: string;
  overrides?: Record<string, { text?: string; src?: string }>;
  variant?: string;
  scene?: SceneProps;
}

export interface RNode {
  id: string;
  type: NodeType;
  name: string;
  children: string[];
  props: NodeProps;
  style: StyleSet;
  motion?: Motion[];
  events?: Interaction[];
  bind?: Bindings;
  fx?: Effects;
  hidden?: boolean;
  locked?: boolean;
}

export interface Page {
  id: string;
  name: string;
  slug: string;
  root: string;
  nodes: Record<string, RNode>;
  title?: string;
  description?: string;
}

export interface ComponentDef {
  id: string;
  name: string;
  root: string;
  nodes: Record<string, RNode>;
  variants: string[];
}

export interface Variable {
  name: string;
  type: 'number' | 'text' | 'bool' | 'list';
  initial: string;
  persist?: boolean;
}

export interface Collection {
  id: string;
  name: string;
  fields: string[];
  items: Record<string, string>[];
}

export interface Asset {
  id: string;
  name: string;
  kind: 'image' | 'video' | 'model' | 'svg';
  url: string;
  size?: number;
}

export interface ColorToken { id: string; name: string; value: string }
export interface FontToken { id: string; name: string; family: string }

export interface SiteSettings {
  lang: string;
  smoothScroll: boolean;
  cursor: { enabled: boolean; size: number; color: string; blend: 'normal' | 'difference'; ring: boolean };
  reducedMotion: 'respect' | 'ignore';
  favicon?: string;
}

export interface Site {
  schema: number;
  id: string;
  name: string;
  created: number;
  updated: number;
  tokens: { colors: ColorToken[]; fonts: FontToken[]; radius: number; spacing: number };
  pages: Page[];
  components: ComponentDef[];
  vars: Variable[];
  collections: Collection[];
  assets: Asset[];
  settings: SiteSettings;
}

/** Fragmento reutilizable (bloque guardado, composición de biblioteca, portapapeles). */
export interface Fragment {
  root: string;
  nodes: Record<string, RNode>;
  vars?: Variable[];
  collections?: Collection[];
  components?: ComponentDef[];
}
