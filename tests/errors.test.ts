// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { logError, readErrors, clearErrors, installErrorHandlers, scrub, MAX_ERRORS } from '../src/app/errors';

describe('registro local de errores', () => {
  beforeEach(() => { clearErrors(); vi.spyOn(console, 'error').mockImplementation(() => {}); });

  it('guarda tipo y mensaje, y se puede borrar', () => {
    logError('guardado', new Error('QuotaExceededError'));
    const [e] = readErrors();
    expect(e.kind).toBe('guardado'); expect(e.message).toBe('Error: QuotaExceededError'); expect(e.at).toMatch(/^\d{4}-/);
    clearErrors(); expect(readErrors()).toEqual([]);
  });

  it('no guarda datos sensibles ni contenido pesado', () => {
    const msg = scrub('falló data:image/png;base64,AAAABBBB en https://api.x.com/a?token=secreto para ana@correo.com cuenta 1234567890 ' + 'x'.repeat(500));
    expect(msg).not.toMatch(/AAAABBBB|token=|secreto|ana@correo|1234567890/);
    expect(msg).toContain('https://api.x.com/a?…');
    expect(msg.length).toBeLessThanOrEqual(300);
  });

  it(`conserva solo los últimos ${MAX_ERRORS}`, () => {
    for (let i = 0; i < MAX_ERRORS + 10; i++) logError('x', `fallo ${i}`);
    const list = readErrors();
    expect(list.length).toBe(MAX_ERRORS); expect(list.at(-1)!.message).toBe(`fallo ${MAX_ERRORS + 9}`);
  });

  it('captura errores no controlados y promesas rechazadas', () => {
    installErrorHandlers(window);
    window.dispatchEvent(new ErrorEvent('error', { message: 'boom', error: new TypeError('boom'), filename: 'https://app/x/main.js', lineno: 7 }));
    const ev = new Event('unhandledrejection') as any; ev.reason = new Error('rechazada'); window.dispatchEvent(ev);
    const list = readErrors();
    expect(list.map(e => e.kind)).toEqual(['error', 'promesa']);
    expect(list[0]).toMatchObject({ message: 'TypeError: boom', where: 'main.js:7' });
  });
});
