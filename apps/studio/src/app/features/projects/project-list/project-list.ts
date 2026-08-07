import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { Site, TemplateId } from '@redpoll/site-model';

import {
  TEMPLATE_CATEGORIES,
  TEMPLATES,
  templateById,
  type TemplateCategoryId,
  type TemplateDefinition,
} from '../../../core/editor-catalog';
import { SiteWorkspaceService } from '../../../core/site-workspace.service';
import {
  TEMPLATE_CATEGORIES as LIBRARY_CATEGORIES,
  TEMPLATE_CATEGORY_LABELS,
  TEMPLATE_INTERACTION_TAGS,
  TEMPLATE_STYLE_TAGS,
  pageCount,
  searchTemplates,
  type TemplateCategory,
  type TemplateInteractionTag,
  type TemplateManifest,
  type TemplateSort,
  type TemplateStyleTag,
} from '../../../core/template-manifest';
import { TEMPLATE_LIBRARY } from '../../../core/templates';
import { TemplateCard } from '../../../shared/template-card/template-card';
import { TemplateLibraryPreview } from '../../../shared/template-library/template-library-preview';
import { TemplatePreview } from '../../../shared/template-preview/template-preview';

type ProjectView = 'home' | 'templates' | 'sites';
type CategoryFilter = 'all' | TemplateCategoryId;

@Component({
  selector: 'app-project-list',
  imports: [CdkTrapFocus, ReactiveFormsModule, RouterLink, TemplateCard, TemplateLibraryPreview, TemplatePreview],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss',
})
export class ProjectList {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });

  protected readonly workspace = inject(SiteWorkspaceService);
  protected readonly templates = TEMPLATES;
  protected readonly categories = TEMPLATE_CATEGORIES;
  protected readonly featuredTemplate = templateById('glass');
  protected readonly formOpen = signal(false);
  protected readonly selectedTemplateId = signal<TemplateId>('maximal');
  protected readonly selectedTemplate = computed(() => templateById(this.selectedTemplateId()));
  protected readonly previewTemplateId = signal<TemplateId | null>(null);
  protected readonly previewTemplate = computed(() => {
    const id = this.previewTemplateId();
    return id ? templateById(id) : undefined;
  });
  protected readonly activeCategory = signal<CategoryFilter>('all');
  protected readonly filteredTemplates = computed(() => {
    const category = this.activeCategory();
    return category === 'all' ? this.templates : this.templates.filter((template) => template.categoryId === category);
  });
  protected readonly recentSites = computed(() =>
    [...this.workspace.sites()]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 3),
  );
  protected readonly viewMode = computed<ProjectView>(() => {
    const view = this.routeData()['view'];
    return view === 'templates' || view === 'sites' ? view : 'home';
  });
  protected readonly name = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  // ── Biblioteca de plantillas ───────────────────────────────────────────────
  //
  // La galería trabaja sobre manifiestos, no sobre documentos: filtrar y ordenar
  // treinta y seis fichas no debe construir ni un solo árbol. El documento se
  // arma al abrir la vista previa o al crear el sitio, y en ningún otro momento.

  protected readonly library = TEMPLATE_LIBRARY;
  protected readonly libraryCategories = LIBRARY_CATEGORIES;
  protected readonly categoryLabels = TEMPLATE_CATEGORY_LABELS;
  protected readonly styleTags = TEMPLATE_STYLE_TAGS;
  protected readonly interactionTags = TEMPLATE_INTERACTION_TAGS;
  protected readonly sorts: readonly { id: TemplateSort; label: string }[] = [
    { id: 'destacadas', label: 'Destacadas' },
    { id: 'nuevas', label: 'Novedades' },
    { id: 'paginas', label: 'Más páginas' },
    { id: 'interaccion', label: 'Más interactivas' },
    { id: 'nombre', label: 'Nombre' },
  ];

  protected readonly search = signal('');
  protected readonly libraryCategory = signal<TemplateCategory | 'todas'>('todas');
  protected readonly libraryStyle = signal<TemplateStyleTag | null>(null);
  protected readonly libraryInteraction = signal<TemplateInteractionTag | null>(null);
  protected readonly librarySort = signal<TemplateSort>('destacadas');
  protected readonly previewManifest = signal<TemplateManifest | null>(null);
  protected readonly chosenManifest = signal<TemplateManifest | null>(null);

  protected readonly libraryResults = computed(() => searchTemplates(
    this.library,
    {
      text: this.search(),
      category: this.libraryCategory(),
      ...(this.libraryStyle() ? { style: this.libraryStyle()! } : {}),
      ...(this.libraryInteraction() ? { interaction: this.libraryInteraction()! } : {}),
    },
    this.librarySort(),
  ));

  /** Cuántas plantillas hay por categoría, para que el filtro no mienta. */
  protected readonly countByCategory = computed(() => {
    const counts = new Map<TemplateCategory, number>();
    for (const manifest of this.library) counts.set(manifest.category, (counts.get(manifest.category) ?? 0) + 1);
    return counts;
  });

  protected pagesOf(manifest: TemplateManifest): number {
    return pageCount(manifest);
  }

  /** Título de los resultados: el nombre de la categoría o la biblioteca entera. */
  protected readonly resultsTitle = computed(() => {
    const category = this.libraryCategory();
    return category === 'todas' ? 'Toda la biblioteca' : TEMPLATE_CATEGORY_LABELS[category];
  });

  protected interactionLabel(manifest: TemplateManifest): string {
    return { calm: 'Serena', dynamic: 'Dinámica', immersive: 'Inmersiva' }[manifest.interactionLevel];
  }

  protected complexityLabel(manifest: TemplateManifest): string {
    return { essential: 'Esencial', professional: 'Profesional', immersive: 'Inmersiva' }[manifest.complexity];
  }

  protected updateSearch(value: string): void {
    this.search.set(value);
  }

  protected selectLibraryCategory(category: TemplateCategory | 'todas'): void {
    this.libraryCategory.set(category);
  }

  protected toggleStyle(tag: TemplateStyleTag): void {
    this.libraryStyle.update((current) => (current === tag ? null : tag));
  }

  protected toggleInteraction(tag: TemplateInteractionTag): void {
    this.libraryInteraction.update((current) => (current === tag ? null : tag));
  }

  protected selectSort(sort: TemplateSort): void {
    this.librarySort.set(sort);
  }

  protected clearLibraryFilters(): void {
    this.search.set('');
    this.libraryCategory.set('todas');
    this.libraryStyle.set(null);
    this.libraryInteraction.set(null);
  }

  protected openLibraryPreview(manifest: TemplateManifest): void {
    this.previewManifest.set(manifest);
  }

  protected closeLibraryPreview(): void {
    this.previewManifest.set(null);
  }

  /** Elegir una plantilla abre el formulario de nombre; no crea nada todavía. */
  protected chooseManifest(manifest: TemplateManifest): void {
    this.previewManifest.set(null);
    this.chosenManifest.set(manifest);
    this.name.reset(manifest.name);
    this.formOpen.set(true);
  }

  @HostListener('document:keydown.escape')
  protected closeOverlay(): void {
    if (this.previewTemplateId()) this.closePreview();
    else if (this.formOpen()) this.closeForm();
  }

  protected openForm(templateId: TemplateId = 'maximal'): void {
    this.name.reset('');
    this.selectedTemplateId.set(templateId);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.chosenManifest.set(null);
  }

  protected selectTemplate(templateId: TemplateId): void {
    this.selectedTemplateId.set(templateId);
  }

  protected selectCategory(category: CategoryFilter): void {
    this.activeCategory.set(category);
  }

  protected openPreview(templateId: TemplateId): void {
    this.previewTemplateId.set(templateId);
  }

  protected closePreview(): void {
    this.previewTemplateId.set(null);
  }

  protected choosePreview(templateId: TemplateId): void {
    this.closePreview();
    this.openForm(templateId);
  }

  protected blockCount(site: Site): number {
    return site.pages[0]?.sections.reduce((total, section) => total + section.blocks.length, 0) ?? 0;
  }

  protected siteTemplate(site: Site): TemplateDefinition {
    return templateById(site.templateId);
  }

  protected siteState(): string {
    return this.workspace.saveState() === 'saving' ? 'Borrador' : 'Guardado';
  }

  protected formattedDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Fecha desconocida';
    const elapsedDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
    if (elapsedDays <= 0) return 'Modificado hoy';
    if (elapsedDays === 1) return 'Modificado ayer';
    if (elapsedDays < 7) return `Modificado hace ${elapsedDays} días`;
    return `Modificado el ${new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(date)}`;
  }

  protected heroContent(template: TemplateDefinition, index: number): string {
    return template.starterSections.find((section) => section.type === 'hero')?.content[index] ?? '';
  }

  protected createSite(): void {
    this.name.markAsTouched();
    if (this.name.invalid || !this.name.value.trim()) return;
    // Si se llegó desde la biblioteca, el sitio nace del manifiesto elegido; el
    // camino antiguo por `templateId` se conserva para la portada.
    const manifest = this.chosenManifest();
    const site = manifest
      ? this.workspace.createFromTemplate(this.name.value, manifest)
      : this.workspace.create(this.name.value, this.selectedTemplateId());
    void this.router.navigate(['/editor', site.id]);
  }
}
