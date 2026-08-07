import { TestBed } from '@angular/core/testing';
import type { SiteNode } from '@redpoll/site-model';

import { NodeRenderer } from './node-renderer';

const tab = (id: string, label: string, disabled = false): SiteNode => ({
  id, type: 'tab', name: label, label, ...(disabled ? { disabled: true } : {}),
  children: [{ id: `${id}-p`, type: 'paragraph', name: 'Texto', text: `Contenido de ${label}` }],
} as SiteNode);

const item = (id: string, title: string): SiteNode => ({
  id, type: 'accordionItem', name: title, title,
  children: [{ id: `${id}-p`, type: 'paragraph', name: 'Texto', text: `Respuesta de ${title}` }],
} as SiteNode);

function render(node: SiteNode) {
  const fixture = TestBed.createComponent(NodeRenderer);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('mode', 'preview');
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

const tabsNode = (tabs: SiteNode[], defaultTab = 0): SiteNode => ({
  id: 'tabs1', type: 'tabs', name: 'Pestañas', defaultTab, children: tabs,
} as SiteNode);

const accordionNode = (items: SiteNode[], extra: Record<string, unknown> = {}): SiteNode => ({
  id: 'acc1', type: 'accordion', name: 'Acordeón', icon: 'chevron', children: items, ...extra,
} as SiteNode);

describe('Pestañas', () => {
  it('emite un tablist con los roles y las relaciones que un lector necesita', () => {
    const { element } = render(tabsNode([tab('t1', 'Resumen'), tab('t2', 'Detalles')]));

    const list = element.querySelector('[role="tablist"]')!;
    expect(list.getAttribute('aria-label')).toBe('Pestañas');
    const buttons = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(buttons.length).toBe(2);
    expect(buttons[0]!.getAttribute('aria-selected')).toBe('true');
    expect(buttons[1]!.getAttribute('aria-selected')).toBe('false');
    // Cada pestaña dice qué panel controla, y cada panel de quién es.
    expect(buttons[0]!.getAttribute('aria-controls')).toBe('panel-t1');
    const panel = element.querySelector('#panel-t1')!;
    expect(panel.getAttribute('role')).toBe('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe('tab-t1');
  });

  it('sólo la pestaña activa entra en el orden de tabulación', () => {
    const { element } = render(tabsNode([tab('t1', 'Uno'), tab('t2', 'Dos'), tab('t3', 'Tres')]));
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('[role="tab"]')];

    // Tab salta al panel en vez de recorrer una a una todas las pestañas.
    expect(buttons.map((button) => button.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
  });

  it('el panel que no está activo se oculta de verdad', () => {
    const { element } = render(tabsNode([tab('t1', 'Uno'), tab('t2', 'Dos')]));

    expect(element.querySelector('#panel-t1')!.hasAttribute('hidden')).toBe(false);
    expect(element.querySelector('#panel-t2')!.hasAttribute('hidden')).toBe(true);
    // El contenido del panel activo se dibuja con el renderer, no como texto.
    expect(element.querySelector('#panel-t1')!.textContent).toContain('Contenido de Uno');
  });

  it('el clic cambia de pestaña y la configuración inicial manda la primera vez', () => {
    const { fixture, element } = render(tabsNode([tab('t1', 'Uno'), tab('t2', 'Dos')], 1));
    expect(element.querySelectorAll('[role="tab"]')[1]!.getAttribute('aria-selected')).toBe('true');

    element.querySelectorAll<HTMLButtonElement>('[role="tab"]')[0]!.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('[role="tab"]')[0]!.getAttribute('aria-selected')).toBe('true');
    expect(element.querySelector('#panel-t1')!.hasAttribute('hidden')).toBe(false);
  });

  it('las flechas, Inicio y Fin recorren las pestañas', () => {
    const { fixture, element } = render(tabsNode([tab('t1', 'Uno'), tab('t2', 'Dos'), tab('t3', 'Tres')]));
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const press = (key: string) => {
      buttons[0]!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
    };

    press('ArrowRight');
    expect(element.querySelectorAll('[role="tab"]')[1]!.getAttribute('aria-selected')).toBe('true');

    press('End');
    expect(element.querySelectorAll('[role="tab"]')[2]!.getAttribute('aria-selected')).toBe('true');

    press('Home');
    expect(element.querySelectorAll('[role="tab"]')[0]!.getAttribute('aria-selected')).toBe('true');

    // Desde la primera, izquierda da la vuelta a la última.
    press('ArrowLeft');
    expect(element.querySelectorAll('[role="tab"]')[2]!.getAttribute('aria-selected')).toBe('true');
  });

  it('una pestaña deshabilitada ni se abre ni detiene la navegación', () => {
    const { fixture, element } = render(tabsNode([tab('t1', 'Uno'), tab('t2', 'Dos', true), tab('t3', 'Tres')]));
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    expect(buttons[1]!.disabled).toBe(true);

    buttons[1]!.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('[role="tab"]')[0]!.getAttribute('aria-selected')).toBe('true');

    // La flecha se la salta en vez de dejar al usuario atascado en ella.
    buttons[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(element.querySelectorAll('[role="tab"]')[2]!.getAttribute('aria-selected')).toBe('true');
  });
});

describe('Acordeón', () => {
  it('cada encabezado es un botón dentro de un encabezado real', () => {
    const { element } = render(accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')]));

    const headings = element.querySelectorAll('h3.accordion-heading');
    expect(headings.length).toBe(2);
    const button = element.querySelector<HTMLButtonElement>('#accordion-a1')!;
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('aria-controls')).toBe('region-a1');
    expect(element.querySelector('#region-a1')!.getAttribute('aria-labelledby')).toBe('accordion-a1');
  });

  it('nace cerrado salvo que el documento pida abrir el primero', () => {
    const cerrado = render(accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')]));
    expect(cerrado.element.querySelector('#accordion-a1')!.getAttribute('aria-expanded')).toBe('false');

    const abierto = render(accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')], { firstOpen: true }));
    expect(abierto.element.querySelector('#accordion-a1')!.getAttribute('aria-expanded')).toBe('true');
    expect(abierto.element.querySelector('#region-a1')!.hasAttribute('hidden')).toBe(false);
    expect(abierto.element.querySelector('#region-a2')!.hasAttribute('hidden')).toBe(true);
  });

  it('en apertura única, abrir uno cierra el resto', () => {
    const { fixture, element } = render(accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')], { firstOpen: true }));

    element.querySelector<HTMLButtonElement>('#accordion-a2')!.click();
    fixture.detectChanges();

    expect(element.querySelector('#accordion-a2')!.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('#accordion-a1')!.getAttribute('aria-expanded')).toBe('false');
  });

  it('en apertura múltiple conviven varios abiertos', () => {
    const { fixture, element } = render(accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')], { multiple: true, firstOpen: true }));

    element.querySelector<HTMLButtonElement>('#accordion-a2')!.click();
    fixture.detectChanges();

    expect(element.querySelector('#accordion-a1')!.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('#accordion-a2')!.getAttribute('aria-expanded')).toBe('true');

    // Y volver a pulsar cierra sólo ese.
    element.querySelector<HTMLButtonElement>('#accordion-a2')!.click();
    fixture.detectChanges();
    expect(element.querySelector('#accordion-a1')!.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('#accordion-a2')!.getAttribute('aria-expanded')).toBe('false');
  });

  it('lo que se abre no toca el documento: es estado de quien mira', () => {
    const node = accordionNode([item('a1', 'Primera'), item('a2', 'Segunda')], { firstOpen: true });
    const antes = JSON.stringify(node);
    const { fixture, element } = render(node);

    element.querySelector<HTMLButtonElement>('#accordion-a2')!.click();
    fixture.detectChanges();

    expect(JSON.stringify(node)).toBe(antes);
  });

  it('el contenido del ítem se dibuja con el renderer', () => {
    const { element } = render(accordionNode([item('a1', 'Primera')], { firstOpen: true }));
    expect(element.querySelector('#region-a1')!.textContent).toContain('Respuesta de Primera');
  });
});
