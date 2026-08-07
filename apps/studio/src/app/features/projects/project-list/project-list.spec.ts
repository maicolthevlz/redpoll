import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import type { Site } from '@redpoll/site-model';
import { of } from 'rxjs';

import { SiteWorkspaceService } from '../../../core/site-workspace.service';
import { ProjectList } from './project-list';

const createdSite: Site = {
  id: 'site-created',
  name: 'Casa Jacaranda',
  schemaVersion: 6,
  templateId: 'glass',
  theme: {
    primary: '#6558f5', secondary: '#78dcff', background: '#eef5ff', text: '#17203a',
    font: 'Inter', radius: 24, buttonStyle: 'pill', shadow: 'soft', spacing: 'comfortable',
  },
  homePageId: 'home',
  pages: [{ id: 'home', name: 'Inicio', slug: '/', sections: [] }],
  updatedAt: '2026-08-02T12:00:00.000Z',
};

describe('ProjectList', () => {
  async function render(view: 'home' | 'templates' | 'sites' = 'templates') {
    const sites = signal<Site[]>([]);
    const create = vi.fn((_name: string, templateId: Site['templateId']) => ({ ...createdSite, templateId }));
    const createFromTemplate = vi.fn((_name: string, _manifest: unknown) => createdSite);
    const workspace = { sites, saveState: signal('saved'), create, createFromTemplate };

    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [
        provideRouter([]),
        { provide: SiteWorkspaceService, useValue: workspace },
        { provide: ActivatedRoute, useValue: { data: of({ view }), snapshot: { data: { view } } } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectList);
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement, create, createFromTemplate, router: TestBed.inject(Router) };
  }

  /** Devuelve el botón cuyo texto contiene `label`, dentro de `selector`. */
  function buttonWith(element: HTMLElement, selector: string, label: string): HTMLButtonElement {
    const found = [...element.querySelectorAll<HTMLButtonElement>(selector)]
      .find((button) => button.textContent?.includes(label));
    if (!found) throw new Error(`No hay ningún botón "${label}" en ${selector}.`);
    return found;
  }

  it('filtra la biblioteca por categoría', async () => {
    const { fixture, element } = await render();
    const antes = element.querySelectorAll('.library-card').length;

    buttonWith(element, '.library-categories button', 'Restaurante').click();
    fixture.detectChanges();

    // Cada categoría tiene exactamente cuatro plantillas, y el resto desaparece.
    expect(element.querySelectorAll('.library-card')).toHaveLength(4);
    expect(antes).toBe(36);
    expect(element.textContent).toContain('Brasa y Sal');
    expect(element.textContent).not.toContain('Atelier Nueve');
  });

  it('busca por texto y avisa cuando no hay resultados', async () => {
    const { fixture, element } = await render();

    const input = element.querySelector<HTMLInputElement>('#library-search-input')!;
    input.value = 'perfumería';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(element.textContent).toContain('Ámbar');

    input.value = 'algo que no existe en ninguna ficha';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(element.querySelectorAll('.library-card')).toHaveLength(0);
    expect(element.textContent).toContain('Ninguna plantilla encaja');
  });

  it('la vista previa dibuja el documento real y deja cambiar de página y de dispositivo', async () => {
    const { fixture, element } = await render();

    buttonWith(element, '.library-card button', 'Ver plantilla').click();
    fixture.detectChanges();

    const preview = element.querySelector('app-template-library-preview')!;
    // Se dibuja con el renderer compartido, no con una maqueta propia.
    expect(preview.querySelector('app-site-document-renderer')).toBeTruthy();

    const paginas = preview.querySelectorAll('.preview-pages button');
    expect(paginas.length).toBeGreaterThanOrEqual(3);

    (paginas[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(preview.querySelectorAll('.preview-pages button')[1]!.classList).toContain('active');

    preview.querySelector<HTMLButtonElement>('.device-switch button[aria-label="Móvil"]')!.click();
    fixture.detectChanges();
    expect(preview.querySelector('.preview-stage')?.getAttribute('data-device')).toBe('mobile');
  });

  it('crea un sitio desde la biblioteca pidiendo sólo el nombre y navega al editor', async () => {
    const { fixture, element, createFromTemplate, router } = await render();
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    buttonWith(element, '.library-card button', 'Usar esta').click();
    fixture.detectChanges();

    const input = element.querySelector<HTMLInputElement>('#site-name')!;
    input.value = 'Casa Jacaranda';
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLFormElement>('.create-panel')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(createFromTemplate).toHaveBeenCalledOnce();
    expect(createFromTemplate.mock.calls[0]![0]).toBe('Casa Jacaranda');
    expect(navigate).toHaveBeenCalledWith(['/editor', 'site-created']);
    // La creación sigue sin pedir dominio ni publicación: sólo nombre.
    expect(element.textContent?.toLowerCase()).not.toContain('dominio');
    expect(element.textContent?.toLowerCase()).not.toContain('publicación');
  });

});
