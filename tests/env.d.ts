/* Tipos mínimos para las pruebas, sin añadir @types/node ni @types/jsdom al proyecto. */
declare module 'jsdom' {
  export class JSDOM { constructor(html?: string, opts?: Record<string, unknown>); window: any }
}
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
  export function existsSync(path: string): boolean;
}
declare module 'node:child_process' {
  export function execSync(cmd: string, opts?: Record<string, unknown>): unknown;
}
declare module 'node:crypto' {
  export function createHash(alg: string): { update(s: string, enc?: string): { digest(enc: 'base64'): string } };
}
