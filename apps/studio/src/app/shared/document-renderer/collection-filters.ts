import { Component, computed, input, output } from '@angular/core';
import { ALL_CATEGORIES } from '@redpoll/site-model';
import type { CollectionCategory, CollectionFilterMode } from '@redpoll/site-model';

/**
 * La barra de filtros de una colección.
 *
 * Sólo dibuja los mandos y **avisa de lo que se pulsa**: qué se ve con ese
 * filtro lo decide `visibleCards()` en el modelo, y quien la usa se encarga de
 * la lista. Así la barra no tiene hijos y no necesita al renderer recursivo,
 * que es lo que permite sacarla a componente propio en vez de meterla dentro
 * de él como pasó con pestañas y acordeón.
 *
 * **Los botones son botones de filtro, no pestañas.** Aunque `tabs` los pinte
 * como tales, una pestaña promete cambiar de panel y aquí hay una sola lista
 * que se recorta: `aria-pressed` dice lo que de verdad ocurre.
 */
@Component({
  selector: 'app-collection-filters',
  template: `
    <div class="collection-filters" [attr.data-mode]="mode()">
      @if (categories().length > 0 && mode() !== 'none') {
        <div class="filter-options" role="group" [attr.aria-label]="'Filtrar ' + label()">
          <button type="button" [class.active]="isActive(all)" [attr.aria-pressed]="isActive(all)"
            (click)="categoryChange.emit(all)">
            {{ allLabel() }}
            @if (showCounts()) { <span class="filter-count">{{ countOf(all) }}</span> }
          </button>
          @for (category of categories(); track category.id) {
            <button type="button" [class.active]="isActive(category.id)"
              [attr.aria-pressed]="isActive(category.id)" [disabled]="countOf(category.id) === 0"
              (click)="categoryChange.emit(category.id)">
              {{ category.label }}
              @if (showCounts()) { <span class="filter-count">{{ countOf(category.id) }}</span> }
            </button>
          }
        </div>
      }

      @if (search()) {
        <label class="filter-search">
          <span class="filter-search-label">Buscar en {{ label() }}</span>
          <input type="search" [value]="query()" [attr.placeholder]="'Buscar en ' + label()"
            (input)="onQuery($event)" />
        </label>
      }
    </div>
  `,
  styleUrl: './collection-filters.scss',
})
export class CollectionFilters {
  readonly label = input('la colección');
  readonly mode = input<CollectionFilterMode>('chips');
  readonly categories = input<readonly CollectionCategory[]>([]);
  readonly search = input(false);
  readonly allLabel = input('Todo');
  readonly active = input<string>(ALL_CATEGORIES);
  readonly query = input('');
  /** Cuántas piezas caen en cada categoría con la búsqueda ya aplicada. */
  readonly counts = input<Record<string, number>>({});

  readonly categoryChange = output<string>();
  readonly queryChange = output<string>();

  protected readonly all = ALL_CATEGORIES;
  /** Sin recuentos no se dibuja el hueco donde irían. */
  protected readonly showCounts = computed(() => Object.keys(this.counts()).length > 0);

  protected isActive(categoryId: string): boolean {
    return this.active() === categoryId;
  }

  protected countOf(categoryId: string): number {
    return this.counts()[categoryId] ?? 0;
  }

  protected onQuery(event: Event): void {
    this.queryChange.emit((event.target as HTMLInputElement).value);
  }
}
