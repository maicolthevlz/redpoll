import { convertToParamMap } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { SiteWorkspaceService } from '../../../core/site-workspace.service';
import { EditorPage } from './editor-page';

/**
 * Presupuesto para las pruebas que montan el editor completo.
 *
 * Compilar `EditorPage` y dibujar las nueve secciones de una plantilla cuesta
 * ~1,5 s con la máquina libre, pero varias veces más cuando los trabajadores de
 * Vitest, una compilación o un navegador compiten por CPU. Con el presupuesto por
 * omisión de 5 s eso aparecía como fallo aunque ninguna aserción fallara.
 *
 * Se amplía el reloj, no las aserciones: siguen comprobándose exactamente las
 * mismas cosas, y el límite sigue acotado para que un cuelgue real siga fallando.
 */
const FULL_EDITOR_RENDER_TIMEOUT = 20_000;

/**
 * El doble toque se reconoce por reloj de pared: 380 ms entre un toque y el
 * siguiente. Entre los dos clics de una prueba hay un redibujado completo del
 * editor, que con la máquina cargada tarda más que eso, así que la prueba
 * fallaba por CPU ocupada y no por el gesto.
 *
 * Se congela el reloj mientras dura el gesto: se sigue comprobando que dos
 * toques seguidos abren la edición directa, sin medir de paso la máquina.
 */
function doubleTap(element: HTMLElement, redraw: () => void, betweenTaps: () => void = () => {}): void {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000);
  try {
    element.click();
    redraw();
    betweenTaps();
    element.click();
    redraw();
  } finally {
    clock.mockRestore();
  }
}

describe('EditorPage', () => {
  it('renderiza la composición restaurant sin perder la edición por bloque', async () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Fuego y Sal', 'maximal');
    await TestBed.configureTestingModule({
      imports: [EditorPage],
      providers: [
        provideRouter([]),
        { provide: SiteWorkspaceService, useValue: workspace },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ projectId: site.id }) } } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EditorPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const hero = element.querySelector<HTMLElement>('[data-variant="hero-restaurant"]')!;

    expect(element.querySelector('[data-variant="navbar-restaurant"]')).toBeTruthy();
    expect(hero).toBeTruthy();
    expect(hero.querySelectorAll('[data-role]').length).toBe(8);
    expect(hero.querySelector('[data-role="media"] app-media-image')).toBeTruthy();

    const title = hero.querySelector<HTMLElement>('[data-role="title"]')!;
    doubleTap(title, () => fixture.detectChanges());
    expect(title.querySelector('[contenteditable="true"]')).toBeTruthy();
  }, FULL_EDITOR_RENDER_TIMEOUT);

  it('presenta la superficie extraída, modo simple y edición directa reutilizable', async () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Sitio observable', 'clay');
    await TestBed.configureTestingModule({
      imports: [EditorPage],
      providers: [
        provideRouter([]),
        { provide: SiteWorkspaceService, useValue: workspace },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ projectId: site.id }) } } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EditorPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect((element.querySelector('.site-identity input') as HTMLInputElement).value).toBe('Sitio observable');
    expect(element.textContent).toContain('Añadir');
    expect(element.textContent).toContain('Páginas');
    expect(element.textContent).toContain('Modo simple');
    expect(element.querySelector('app-editor-top-bar')).toBeTruthy();
    expect(element.querySelector('app-editor-canvas')).toBeTruthy();
    expect(element.querySelector('app-editor-bottom-sheet .editor-bottom-sheet[data-sheet="peek"]')).toBeTruthy();
    expect(element.querySelector('.floating-add')).toBeTruthy();
    expect(element.querySelectorAll('.site-section').length).toBe(8);
    expect(element.querySelector('app-editor-device-switcher')).toBeTruthy();
    const headingBlock = element.querySelector('.site-section[data-section="hero"] [data-block="heading"]') as HTMLElement;
    doubleTap(headingBlock, () => fixture.detectChanges(), () => {
      expect(element.querySelector('app-editor-context-toolbar [data-kind="block"]')).toBeTruthy();
    });
    expect(element.querySelector('[contenteditable="true"]')).toBeTruthy();
    expect(element.querySelector('.inline-format .finish-edit')).toBeTruthy();
    expect(element.querySelector('.preview-device.desktop')).toBeTruthy();
  }, FULL_EDITOR_RENDER_TIMEOUT);

  it('cambia entre los tres estados y las cuatro categorías con multipágina real', async () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Editor táctil', 'glass');
    await TestBed.configureTestingModule({
      imports: [EditorPage],
      providers: [
        provideRouter([]),
        { provide: SiteWorkspaceService, useValue: workspace },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ projectId: site.id }) } } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EditorPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const sheetToggle = element.querySelector('.sheet-grabber button') as HTMLButtonElement;
    sheetToggle.click();
    fixture.detectChanges();
    expect(element.querySelector('.editor-bottom-sheet[data-sheet="half"]')).toBeTruthy();
    sheetToggle.click();
    fixture.detectChanges();
    expect(element.querySelector('.editor-bottom-sheet[data-sheet="full"]')).toBeTruthy();
    const search = element.querySelector<HTMLInputElement>('.panel-search input')!;
    search.value = 'FAQ';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(element.querySelectorAll('.catalog-card').length).toBe(1);
    expect(element.querySelector('[data-section-type="faq"]')).toBeTruthy();

    const tab = (label: string) => [...element.querySelectorAll<HTMLButtonElement>('.sheet-tabs button')].find((button) => button.textContent?.includes(label))!;
    tab('Componentes').click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.component-card').length).toBe(8);
    tab('Estilo').click();
    fixture.detectChanges();
    expect(element.querySelector('.mobile-style-controls')).toBeTruthy();
    tab('Páginas').click();
    fixture.detectChanges();
    expect(element.textContent).toContain('Páginas del sitio');
    // «Nueva página» ya no crea a ciegas: abre el selector de tipo, y es el tipo
    // el que decide con qué secciones nace la página.
    const addPage = [...element.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.includes('Nueva página'))!;
    addPage.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.preset-card').length).toBe(18);

    const servicios = [...element.querySelectorAll<HTMLButtonElement>('.preset-card')].find((card) => card.textContent?.includes('Servicios'))!;
    servicios.click();
    fixture.detectChanges();

    expect(workspace.byId(site.id)?.pages).toHaveLength(2);
    expect(element.querySelectorAll('.page-card')).toHaveLength(2);
    const creada = workspace.documentById(site.id)!.pages[1]!;
    expect(creada.slug).toBe('/servicios');
    expect(creada.sections.length).toBeGreaterThan(1);
  }, FULL_EDITOR_RENDER_TIMEOUT);
});
