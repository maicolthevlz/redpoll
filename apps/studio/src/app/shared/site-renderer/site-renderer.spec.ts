import { convertToParamMap } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { HERO_VARIANTS, NAVBAR_VARIANTS, fontStack, missingRoles, resolvedDecor, variantContract } from '@redpoll/site-model';
import type { SectionVariant, BlockCard } from '@redpoll/site-model';

import { TEMPLATES, templateById } from '../../core/editor-catalog';
import { createStarterPage } from '../../core/site-factory';
import { SiteWorkspaceService } from '../../core/site-workspace.service';
import { EditorPage } from '../../features/editor/editor-page/editor-page';
import { SiteRenderer } from './site-renderer';

/** Estructura visual comparable: secciones, variantes, papeles y tipos de bloque. */
function shape(root: HTMLElement): string {
  return [...root.querySelectorAll('.site-section')]
    .map((section) => {
      const roles = [...section.querySelectorAll('.rendered-block')]
        .map((block) => `${block.getAttribute('data-block')}:${block.getAttribute('data-role') ?? '-'}`)
        .join(',');
      return `${section.getAttribute('data-section')}|${section.getAttribute('data-variant') ?? '-'}|${roles}`;
    })
    .join('\n');
}

/**
 * Presupuesto para las pruebas que montan el editor completo.
 *
 * Compilar `EditorPage` y dibujar las nueve secciones de Fuego y Sal cuesta ~1,5 s
 * con la máquina libre, pero varias veces más cuando los trabajadores de Vitest,
 * una compilación o un navegador compiten por CPU. Con el presupuesto por omisión
 * de 5 s eso aparecía como fallo aunque ninguna aserción fallara.
 *
 * Se amplía el reloj, no las aserciones: siguen comprobándose exactamente las
 * mismas cosas, y el límite sigue acotado para que un cuelgue real siga fallando.
 */
const FULL_EDITOR_RENDER_TIMEOUT = 20_000;

describe('SiteRenderer', () => {
  it('produce la misma estructura visual que el lienzo del editor', async () => {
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
    const editor = TestBed.createComponent(EditorPage);
    editor.detectChanges();
    await editor.whenStable();
    const editorShape = shape(editor.nativeElement as HTMLElement);

    TestBed.resetTestingModule();
    const renderer = TestBed.createComponent(SiteRenderer);
    renderer.componentRef.setInput('page', site.pages[0]!);
    renderer.componentRef.setInput('theme', site.theme);
    renderer.componentRef.setInput('templateId', site.templateId);
    // Cabecera y pie viven en el shell del documento y se dibujan en toda
    // página: sin pasárselos, el renderer enseñaría el sitio descabezado.
    renderer.componentRef.setInput('shell', workspace.shellOf(site.id));
    renderer.detectChanges();
    await renderer.whenStable();
    const rendererShape = shape(renderer.nativeElement as HTMLElement);

    expect(rendererShape).toBe(editorShape);
    // Sin esto, un renderer que no emite ningún bloque también pasaría la igualdad.
    expect(rendererShape).toContain(
      'hero|hero-restaurant|badge:eyebrow,heading:title,heading:title-accent,text:body,button-group:actions,image:media,text:social-proof,badge:seal',
    );
    expect((renderer.nativeElement as HTMLElement).querySelectorAll('.rendered-block').length)
      .toBe((editor.nativeElement as HTMLElement).querySelectorAll('.rendered-block').length);
  }, FULL_EDITOR_RENDER_TIMEOUT);

  it('no emite ningún adorno de edición', async () => {
    const template = templateById('maximal');
    const renderer = TestBed.createComponent(SiteRenderer);
    renderer.componentRef.setInput('page', createStarterPage(template));
    renderer.componentRef.setInput('theme', template.theme);
    renderer.componentRef.setInput('templateId', template.id);
    renderer.detectChanges();
    await renderer.whenStable();
    const element = renderer.nativeElement as HTMLElement;

    expect(element.querySelector('[contenteditable]')).toBeNull();
    expect(element.querySelector('app-editor-context-toolbar')).toBeNull();
    expect(element.querySelector('.magnetic-drop-marker')).toBeNull();
    expect(element.querySelector('.site-page')).toBeTruthy();
  });
});

describe('Decoraciones controladas', () => {
  it('la variante aporta sus adornos de fábrica y el renderer los dibuja', async () => {
    const template = templateById('maximal');
    const renderer = TestBed.createComponent(SiteRenderer);
    renderer.componentRef.setInput('page', createStarterPage(template));
    renderer.componentRef.setInput('theme', template.theme);
    renderer.componentRef.setInput('templateId', template.id);
    renderer.detectChanges();
    await renderer.whenStable();

    const hero = (renderer.nativeElement as HTMLElement).querySelector('[data-variant="hero-restaurant"]')!;
    expect([...hero.querySelectorAll('.site-decor')].map((node) => `${node.getAttribute('data-slot')}:${node.getAttribute('data-kind')}`))
      .toEqual(['behind-media:blob', 'edge:texture']);
  });

  it('el usuario cambia tipo e intensidad sin tocar la colocación', () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Adornos', 'maximal');
    const hero = site.pages[0]!.sections.find((section) => section.variant === 'hero-restaurant')!;

    workspace.setSectionDecor(site.id, hero.id, { slot: 'behind-media', kind: 'ring', intensity: 'subtle' });
    const updated = workspace.byId(site.id)!.pages[0]!.sections.find((section) => section.id === hero.id)!;
    const active = resolvedDecor(updated.variant, updated.decor);

    expect(active.find((decor) => decor.slot === 'behind-media')).toEqual({ slot: 'behind-media', kind: 'ring', intensity: 'subtle' });
    // La otra ranura conserva lo que la variante traía.
    expect(active.find((decor) => decor.slot === 'edge')?.kind).toBe('texture');
  });

  it('rechaza una ranura que la variante no reserva', () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Adornos', 'maximal');
    const hero = site.pages[0]!.sections.find((section) => section.variant === 'hero-restaurant')!;

    workspace.setSectionDecor(site.id, hero.id, { slot: 'behind-content', kind: 'glow', intensity: 'bold' });
    const updated = workspace.byId(site.id)!.pages[0]!.sections.find((section) => section.id === hero.id)!;

    expect(resolvedDecor(updated.variant, updated.decor).map((decor) => decor.slot)).toEqual(['behind-media', 'edge']);
  });

  it('cambiar de variante no deja adornos huérfanos', () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Adornos', 'maximal');
    const hero = site.pages[0]!.sections.find((section) => section.variant === 'hero-restaurant')!;

    workspace.setSectionDecor(site.id, hero.id, { slot: 'edge', kind: 'grain', intensity: 'bold' });
    workspace.setSectionVariant(site.id, hero.id, 'hero-centered');
    const updated = workspace.byId(site.id)!.pages[0]!.sections.find((section) => section.id === hero.id)!;

    expect(updated.variant).toBe('hero-centered');
    expect(resolvedDecor(updated.variant, updated.decor).map((decor) => decor.slot)).toEqual(['behind-content']);
  });

  it('los adornos elegidos sobreviven a una recarga', () => {
    localStorage.clear();
    const workspace = new SiteWorkspaceService();
    const site = workspace.create('Adornos', 'maximal');
    const hero = site.pages[0]!.sections.find((section) => section.variant === 'hero-restaurant')!;
    workspace.setSectionDecor(site.id, hero.id, { slot: 'behind-media', kind: 'beam', intensity: 'medium' });

    const reloaded = new SiteWorkspaceService().byId(site.id)!;
    const section = reloaded.pages[0]!.sections.find((item) => item.id === hero.id)!;
    expect(resolvedDecor(section.variant, section.decor).find((decor) => decor.slot === 'behind-media'))
      .toEqual({ slot: 'behind-media', kind: 'beam', intensity: 'medium' });
  });
});

describe('Contenido de las tarjetas', () => {
  it('ninguna tarjeta de Fuego y Sal comparte antetítulo, título ni cuerpo con otra', () => {
    const page = createStarterPage(templateById('maximal'));
    const cards = page.sections
      .flatMap((section) => section.blocks)
      .filter((block): block is BlockCard => block.type === 'card');

    expect(cards.length).toBeGreaterThan(0);
    for (const field of ['content', 'body'] as const) {
      const values = cards.map((card) => card[field]);
      expect(new Set(values).size).toBe(values.length);
    }
    // Ninguna conserva el relleno que el renderer dibujaba fijo.
    expect(cards.some((card) => card.body.includes('Una explicación breve'))).toBe(false);
  });

  it('el renderer dibuja los tres textos de la tarjeta y omite los vacíos', async () => {
    const template = templateById('maximal');
    const renderer = TestBed.createComponent(SiteRenderer);
    renderer.componentRef.setInput('page', createStarterPage(template));
    renderer.componentRef.setInput('theme', template.theme);
    renderer.componentRef.setInput('templateId', template.id);
    renderer.detectChanges();
    await renderer.whenStable();

    const card = (renderer.nativeElement as HTMLElement).querySelector('[data-variant="benefits-cards"] .content-card')!;
    expect(card.querySelector('small')?.textContent).toBe('BRASA');
    expect(card.querySelector('strong')?.textContent).toBe('Encina y paciencia');
    expect(card.querySelector('p')?.textContent).toContain('brasa viva de encina');
  });

  it('una tarjeta guardada antes del cambio recupera los textos que el renderer dibujaba fijos', () => {
    // La recuperación ocurre en la migración desde el almacenamiento anterior,
    // que sólo se lee cuando todavía no hay documento v7.
    localStorage.clear();
    localStorage.setItem('redpoll.demo-sites.v1', JSON.stringify([{
      id: 'migracion', name: 'Migración', schemaVersion: 6, templateId: 'maximal',
      updatedAt: '2026-01-01T00:00:00.000Z', homePageId: 'page',
      pages: [{
        id: 'page', name: 'Inicio', slug: '/',
        sections: [{
          id: 'sec', name: 'Beneficios', type: 'benefits',
          blocks: [{ id: 'card-1', type: 'card', content: 'Una ventaja concreta' }],
        }],
      }],
    }]));

    const reloaded = new SiteWorkspaceService().byId('migracion')!;
    const card = reloaded.pages[0]!.sections.flatMap((section) => section.blocks).find((block) => block.type === 'card')!;
    expect(card.content).toBe('Una ventaja concreta');
    expect((card as BlockCard).eyebrow).toBe('DESTACADO');
    expect((card as BlockCard).body).toBe('Una explicación breve que puedes personalizar.');
  });
});

describe('Secciones posteriores al primer viewport', () => {
  it('Fuego y Sal abre con sus nueve secciones compuestas', () => {
    const page = createStarterPage(templateById('maximal'));
    const composed = page.sections.filter((section) => section.variant);
    expect(composed.map((section) => section.variant)).toEqual([
      'navbar-restaurant', 'hero-restaurant', 'benefits-cards', 'menu-list', 'story-dark', 'testimonials-quotes', 'cta-banner', 'contact-split', 'footer-editorial',
    ]);
    // Ninguna sección queda con el aspecto de reserva: `about` era la última.
    expect(composed.length).toBe(page.sections.length);
  });

  it('cada variante nueva declara un contrato con sus papeles', () => {
    for (const variant of ['benefits-cards', 'testimonials-quotes', 'cta-banner', 'contact-split', 'footer-editorial'] as const) {
      const contract = variantContract(variant);
      expect(contract).toBeDefined();
      expect(contract!.required.length).toBeGreaterThan(0);
    }
  });

  it('las secciones compuestas traen todos los papeles que su contrato exige', () => {
    const page = createStarterPage(templateById('maximal'));
    for (const section of page.sections.filter((item) => item.variant)) {
      expect(missingRoles(section.variant!, section.blocks.map((block) => block.role))).toEqual([]);
    }
  });

  it('cada beneficio trae su icono, emparejado por orden con su pieza', () => {
    const page = createStarterPage(templateById('maximal'));
    const benefits = page.sections.find((section) => section.variant === 'benefits-cards')!;
    // La composición empareja icono y pieza por su posición, así que la
    // alternancia es parte del contrato, no una casualidad de la siembra.
    const repeated = benefits.blocks.filter((block) => block.role === 'icon' || block.role === 'item');
    expect(repeated.map((block) => block.role)).toEqual(['icon', 'item', 'icon', 'item', 'icon', 'item']);
    expect(repeated.filter((block) => block.role === 'icon').every((block) => block.type === 'icon')).toBe(true);
    expect(new Set(repeated.map((block) => block.content)).size).toBe(repeated.length);
  });

  it('el relato en oscuro trae cifras propias y una acción', () => {
    const page = createStarterPage(templateById('maximal'));
    const story = page.sections.find((section) => section.variant === 'story-dark')!;
    expect(story.type).toBe('about');
    const stats = story.blocks.filter((block) => block.role === 'item');
    expect(stats.length).toBe(3);
    // Cada cifra dice algo distinto: un texto compartido delataría la plantilla.
    expect(new Set(stats.map((block) => (block as BlockCard).eyebrow)).size).toBe(3);
    expect(story.blocks.some((block) => block.role === 'actions')).toBe(true);
  });

  it('el footer cierra con enlaces, datos prácticos y una acción', () => {
    const page = createStarterPage(templateById('maximal'));
    const footer = page.sections.find((section) => section.variant === 'footer-editorial')!;
    const roles = footer.blocks.map((block) => block.role);
    expect(roles).toEqual(['brand', 'body', 'navigation', 'detail', 'action']);
    const detail = footer.blocks.find((block) => block.role === 'detail')!;
    expect(detail.content.split('\n').length).toBe(3);
  });
});

describe('Tipografía', () => {
  it('toda fuente del tema publica una pila con respaldo real', () => {
    for (const font of ['Inter', 'Manrope', 'Georgia', 'Space Grotesk'] as const) {
      const stack = fontStack(font);
      expect(stack.startsWith(font.includes(' ') ? `"${font}"` : font)).toBe(true);
      expect(stack.split(',').length).toBeGreaterThan(2);
      expect(/sans-serif|serif$/.test(stack)).toBe(true);
    }
  });
});

describe('Contrato de variantes', () => {
  it('toda variante tipada declara su contrato de composición', () => {
    for (const variant of [...HERO_VARIANTS, ...NAVBAR_VARIANTS] as readonly SectionVariant[]) {
      expect(variantContract(variant)).toBeDefined();
    }
  });

  it('cada plantilla cumple el contrato de las variantes que usa', () => {
    for (const template of TEMPLATES) {
      for (const section of createStarterPage(template).sections) {
        if (!section.variant) continue;
        const roles = section.blocks.map((block) => block.role);
        expect({ template: template.id, variant: section.variant, faltan: missingRoles(section.variant, roles) })
          .toEqual({ template: template.id, variant: section.variant, faltan: [] });
      }
    }
  });

  it('ninguna plantilla usa una variante que exige un medio que no aporta', () => {
    for (const template of TEMPLATES) {
      for (const section of createStarterPage(template).sections) {
        if (!section.variant || !variantContract(section.variant)?.required.includes('media')) continue;
        const media = section.blocks.find((block) => block.role === 'media');
        expect({ template: template.id, tieneAsset: media?.type === 'image' && Boolean(media.assetId) })
          .toEqual({ template: template.id, tieneAsset: true });
      }
    }
  });
});
