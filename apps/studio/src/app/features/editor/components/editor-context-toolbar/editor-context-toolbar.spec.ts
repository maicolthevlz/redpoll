import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EditorContextToolbar, clippingCeiling, toolbarPlacement } from './editor-context-toolbar';

@Component({
  imports: [EditorContextToolbar],
  template: `<div class="rendered-block"><app-editor-context-toolbar kind="block" label="Título" /></div>`,
})
class Host {}

function rect(top: number): DOMRect {
  return { top, bottom: top + 10, left: 0, right: 10, width: 10, height: 10, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

describe('EditorContextToolbar', () => {
  it('coloca la barra arriba cuando ahí cabe', () => {
    expect(toolbarPlacement(300, 62, 0)).toBe('above');
    expect(toolbarPlacement(62, 62, 0)).toBe('above');
  });

  it('la voltea abajo cuando arriba la recortarían', () => {
    // El caso real: el h1 del hero, cuya sección lleva `overflow:hidden`.
    expect(toolbarPlacement(120, 62, 100)).toBe('below');
    expect(toolbarPlacement(40, 62, 0)).toBe('below');
  });

  it('toma como techo el primer ancestro que recorta', () => {
    document.body.innerHTML = `<section class="site-section"><div class="rendered-block"><i></i></div></section>`;
    const section = document.querySelector<HTMLElement>('.site-section')!;
    const toolbar = document.querySelector<HTMLElement>('i')!;
    section.style.overflowY = 'hidden';
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(rect(215));

    expect(clippingCeiling(toolbar)).toBe(215);
  });

  it('sin ancestro que recorte, el techo es el borde de la ventana', () => {
    document.body.innerHTML = `<section class="site-section"><div class="rendered-block"><i></i></div></section>`;

    expect(clippingCeiling(document.querySelector<HTMLElement>('i')!)).toBe(0);
  });

  it('publica su tipo en el host para que el CSS sepa dónde anclarla', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();

    const host = (fixture.nativeElement as HTMLElement).querySelector('app-editor-context-toolbar');
    expect(host?.getAttribute('data-kind')).toBe('block');
  });
});
