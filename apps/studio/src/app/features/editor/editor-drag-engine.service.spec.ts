import { TestBed } from '@angular/core/testing';

import { EditorDragEngineService } from './editor-drag-engine.service';

describe('EditorDragEngineService', () => {
  let service: EditorDragEngineService;

  beforeEach(() => {
    service = TestBed.inject(EditorDragEngineService);
    document.body.innerHTML = `
      <main class="canvas-area"></main>
      <div data-rp-drop-kind="block" data-rp-drop-id="zone-a" data-rp-drop-section="section-a" data-rp-drop-index="2" data-rp-drop-label="Entre textos"></div>
      <div data-rp-drop-kind="section" data-rp-drop-id="zone-section" data-rp-drop-index="1"></div>
    `;
    const block = document.querySelector<HTMLElement>('[data-rp-drop-id="zone-a"]')!;
    vi.spyOn(block, 'getBoundingClientRect').mockReturnValue({ left: 100, right: 200, top: 100, bottom: 130, width: 100, height: 30, x: 100, y: 100, toJSON: () => ({}) });
  });

  afterEach(() => {
    service.cancel();
    document.body.innerHTML = '';
  });

  it('atrae el puntero a la zona compatible y conserva el índice exacto', () => {
    service.start('block', 'Texto');
    const target = service.track(90, 115);
    expect(target?.id).toBe('zone-a');
    expect(service.blockTarget()?.target).toEqual({ sectionId: 'section-a', parentBlockId: undefined, slotIndex: undefined });
    expect(service.blockTarget()?.index).toBe(2);
    expect(document.querySelector('[data-rp-drop-id="zone-a"]')?.getAttribute('data-rp-magnetic-active')).toBe('true');
    expect(service.announcement()).toContain('Entre textos');
  });

  it('ignora zonas de otro tipo y permite cancelar con limpieza visual', () => {
    service.start('section', 'Hero');
    expect(service.track(110, 110)?.kind).not.toBe('block');
    service.cancel();
    expect(service.target()).toBeNull();
    expect(document.querySelector('[data-rp-magnetic-active]')).toBeNull();
  });
});
