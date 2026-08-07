import { BLOCKS, SECTIONS, TEMPLATE_CATEGORIES, TEMPLATES } from './editor-catalog';

describe('editor catalog', () => {
  it('ofrece cuatro plantillas completas sobre el mismo sistema de datos', () => {
    expect(TEMPLATES).toHaveLength(4);
    expect(new Set(TEMPLATES.map((template) => template.id)).size).toBe(4);
    expect(TEMPLATES.every((template) => template.starterSections.length >= 8)).toBe(true);
    expect(new Set(TEMPLATES.map((template) => template.category)).size).toBe(4);
    expect(new Set(TEMPLATES.map((template) => template.categoryId)).size).toBe(4);
    expect(TEMPLATE_CATEGORIES.map((category) => category.id)).toEqual([
      'restaurant', 'boutique', 'creative-studio', 'saas', 'portfolio', 'agency',
    ]);
    expect(TEMPLATES.every((template) => template.starterSections.every((section) => section.content.length > 0))).toBe(true);
    expect(TEMPLATES.map((template) => template.id)).toEqual(expect.arrayContaining(['maximal', 'clay', 'brutal', 'glass']));
    const restaurant = TEMPLATES.find((template) => template.id === 'maximal');
    expect(restaurant?.starterSections.find((section) => section.type === 'header')?.variant).toBe('navbar-restaurant');
    expect(restaurant?.starterSections.find((section) => section.type === 'hero')?.variant).toBe('hero-restaurant');
    expect(restaurant?.starterSections.find((section) => section.type === 'hero')?.blocks?.map((block) => block.role)).toContain('media');
  });

  it('incluye todas las secciones y componentes requeridos', () => {
    expect(SECTIONS).toHaveLength(14);
    expect(BLOCKS).toHaveLength(15);
    expect(SECTIONS.map((section) => section.type)).toContain('testimonials');
    expect(SECTIONS.map((section) => section.type)).toEqual(expect.arrayContaining(['about', 'services', 'products', 'gallery']));
    expect(BLOCKS.map((block) => block.type)).toContain('button-group');
  });
});
