import type { Binding, Cond, Variable } from '../model/types';

/* Lenguaje mínimo y seguro para enlaces: {{ ruta }}, números, 'texto', + - * / ( ),
   y filtros: {{ precio * qty | money:COP }}. No ejecuta código arbitrario. */

export type Scope = Record<string, any>;

export interface ListItem { key: string; qty: number; [k: string]: any }

/** Envoltura de listas para exponer cart.count, cart.total, cart.empty… */
export function listView(arr: ListItem[]) {
  const v: any = arr.slice();
  Object.defineProperties(v, {
    count: { get: () => arr.reduce((s, i) => s + (Number(i.qty) || 1), 0) },
    total: { get: () => arr.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0) },
    empty: { get: () => arr.length === 0 },
    size: { get: () => arr.length }
  });
  return v;
}

export function parseInitial(v: Variable): any {
  try {
    if (v.type === 'number') return Number(v.initial) || 0;
    if (v.type === 'bool') return v.initial === 'true';
    if (v.type === 'list') { const a = JSON.parse(v.initial || '[]'); return Array.isArray(a) ? a : []; }
  } catch { return v.type === 'list' ? [] : ''; }
  return v.initial ?? '';
}

/* ---------- Tokenizador y parser ---------- */
type Tok = { t: 'num' | 'str' | 'id' | 'op'; v: string };
function lex(src: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; out.push({ t: 'num', v: src.slice(i, j) }); i = j; continue; }
    if (c === "'" || c === '"') { let j = i + 1; while (j < src.length && src[j] !== c) j++; out.push({ t: 'str', v: src.slice(i + 1, j) }); i = j + 1; continue; }
    if (/[A-Za-z_$áéíóúñÁÉÍÓÚÑ]/.test(c)) { let j = i; while (j < src.length && /[\w$.áéíóúñÁÉÍÓÚÑ]/.test(src[j])) j++; out.push({ t: 'id', v: src.slice(i, j) }); i = j; continue; }
    if ('+-*/()'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    i++;
  }
  return out;
}
export function getPath(scope: Scope, path: string): any {
  if (path === 'true') return true; if (path === 'false') return false;
  let cur: any = scope;
  for (const part of path.split('.')) { if (cur == null) return undefined; cur = cur[part]; }
  return cur;
}
function evalArith(src: string, scope: Scope): any {
  const toks = lex(src); let p = 0;
  const peek = () => toks[p];
  const prim = (): any => {
    const t = toks[p++]; if (!t) return '';
    if (t.t === 'num') return Number(t.v);
    if (t.t === 'str') return t.v;
    if (t.t === 'id') return getPath(scope, t.v);
    if (t.v === '(') { const v = add(); p++; return v; }
    if (t.v === '-') return -Number(prim());
    return '';
  };
  const mul = (): any => { let v = prim(); while (peek()?.t === 'op' && '*/'.includes(peek().v)) { const o = toks[p++].v; const r = prim(); v = o === '*' ? Number(v) * Number(r) : Number(v) / Number(r); } return v; };
  const add = (): any => { let v = mul(); while (peek()?.t === 'op' && '+-'.includes(peek().v)) { const o = toks[p++].v; const r = mul(); v = o === '+' ? (typeof v === 'number' && typeof r === 'number' ? v + r : `${v ?? ''}${r ?? ''}`) : Number(v) - Number(r); } return v; };
  return add();
}

const FILTERS: Record<string, (v: any, ...a: string[]) => any> = {
  money: (v, cur = 'USD') => { try { return new Intl.NumberFormat(cur === 'COP' ? 'es-CO' : cur === 'EUR' ? 'es-ES' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: cur === 'COP' ? 0 : 0 }).format(Number(v) || 0); } catch { return String(v); } },
  upper: v => String(v ?? '').toUpperCase(),
  lower: v => String(v ?? '').toLowerCase(),
  round: v => Math.round(Number(v) || 0),
  fixed: (v, n = '2') => (Number(v) || 0).toFixed(Number(n)),
  pct: v => `${Math.round((Number(v) || 0) * 100)}%`,
  default: (v, d = '') => (v === undefined || v === null || v === '' ? d : v),
  plural: (v, one = '', many = '') => `${v} ${Number(v) === 1 ? one : many}`,
  pad: (v, n = '2') => String(v ?? '').padStart(Number(n), '0'),
  mul: (v, n = '1') => (Number(v) || 0) * (Number(n) || 0),
  add: (v, n = '0') => (Number(v) || 0) + (Number(n) || 0),
  count: v => (Array.isArray(v) ? v.length : 0)
};

export function evalExpr(src: string, scope: Scope): any {
  const parts = src.split(/\|(?!\|)/);
  let v = evalArith(parts[0], scope);
  for (const f of parts.slice(1)) {
    const [name, args = ''] = f.trim().split(':');
    const fname = name.trim();
    const argv = args.split(',').map(s => s.trim()).map(a => (/^['"]/.test(a) ? a.replace(/^['"]|['"]$/g, '') : a && /^[A-Za-z_][\w.]*$/.test(a) && getPath(scope, a) !== undefined && fname !== 'from' ? String(getPath(scope, a)) : a));
    if (fname === 'from') { const items = (scope.__cols || {})[argv[0]] || []; const it = items.find((i: any) => String(i.id) === String(v)); v = it ? it[argv[1] || 'name'] : ''; continue; }
    const fn = FILTERS[fname];
    if (fn) v = fn(v, ...argv);
  }
  return v;
}

export const hasTemplate = (s?: string) => !!s && s.includes('{{');
export function template(s: string, scope: Scope): string {
  if (!hasTemplate(s)) return s;
  return s.replace(/\{\{\s*([\s\S]+?)\s*\}\}/g, (_, e) => { const v = evalExpr(e, scope); return v === undefined || v === null ? '' : String(v); });
}

export function resolveBinding(b: Binding | undefined, scope: Scope): string | undefined {
  if (b === undefined) return undefined;
  if (typeof b === 'string') return template(b, scope);
  const key = String(getPath(scope, b.map) ?? '');
  const out = b.cases[key] ?? b.fallback ?? '';
  return template(out, scope);
}

export function testCond(c: Cond, scope: Scope): boolean {
  const a = getPath(scope, c.var);
  const b = template(c.value ?? '', scope);
  const num = (x: any) => Number(x);
  switch (c.op) {
    case '==': return String(a ?? '') === b;
    case '!=': return String(a ?? '') !== b;
    case '>': return num(a) > num(b);
    case '<': return num(a) < num(b);
    case '>=': return num(a) >= num(b);
    case '<=': return num(a) <= num(b);
    case 'truthy': return Array.isArray(a) ? a.length > 0 : !!a && a !== 'false' && a !== '0';
    case 'falsy': return Array.isArray(a) ? a.length === 0 : !a || a === 'false' || a === '0';
    case 'contains': return Array.isArray(a) ? a.some(x => x?.key === b || x === b) : String(a ?? '').toLowerCase().includes(b.toLowerCase());
  }
  return false;
}
export const testAll = (cs: Cond[] | undefined, scope: Scope) => !cs || cs.every(c => testCond(c, scope));
