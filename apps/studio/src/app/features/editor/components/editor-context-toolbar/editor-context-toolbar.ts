import { Component, ElementRef, afterNextRender, inject, input, output } from '@angular/core';

import type { EditorSelectionKind } from '../editor-ui.types';

export type ToolbarPlacement = 'above' | 'below';

/** Separación entre la barra y el borde del bloque al que se ancla. */
const GAP = 8;

/**
 * La barra va arriba salvo que ahí la recorte quien la contiene.
 *
 * Se expresa como función pura para poder medirla sin navegador: la decisión
 * es aritmética, y lo único que aporta el DOM son los tres números.
 */
export function toolbarPlacement(anchorTop: number, spaceNeeded: number, ceiling: number): ToolbarPlacement {
  return anchorTop - spaceNeeded >= ceiling ? 'above' : 'below';
}

/**
 * Borde superior del primer ancestro que recorta. Es el techo real: encima de
 * él la barra existe pero no se ve. Las secciones `hero`, `footer` y
 * `menu-list` llevan `overflow:hidden`, así que el caso no es hipotético.
 */
export function clippingCeiling(element: HTMLElement): number {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const style = getComputedStyle(parent);
    // Sin valor calculado no hay recorte declarado: `visible` es el reservado.
    const clips = (style.overflowY || 'visible') !== 'visible' || (style.overflowX || 'visible') !== 'visible';
    if (clips) return parent.getBoundingClientRect().top;
  }
  return 0;
}

@Component({
  selector: 'app-editor-context-toolbar',
  host: { '[attr.data-kind]': 'kind()' },
  template: `
    <div class="context-toolbar" [attr.data-kind]="kind()" role="toolbar" [attr.aria-label]="'Acciones para ' + label()" (click)="$event.stopPropagation()">
      <strong>{{ label() }}</strong>
      <button type="button" (click)="edit.emit()">{{ kind() === 'section' ? 'Editar' : 'Editar contenido' }}</button>
      @if (kind() === 'block') { <button type="button" (click)="style.emit()">Estilo</button> }
      @if (kind() === 'section') {
        <button type="button" (click)="moveUp.emit()" [disabled]="first()" aria-label="Mover sección arriba">↑ <span>Arriba</span></button>
        <button type="button" (click)="moveDown.emit()" [disabled]="last()" aria-label="Mover sección abajo">↓ <span>Abajo</span></button>
      }
      <button type="button" (click)="duplicate.emit()">Duplicar</button>
      <button class="danger" type="button" (click)="remove.emit()">Eliminar</button>
    </div>
  `,
  styleUrl: './editor-context-toolbar.scss',
})
export class EditorContextToolbar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly kind = input.required<EditorSelectionKind>();
  readonly label = input.required<string>();
  readonly first = input(false);
  readonly last = input(false);
  readonly edit = output<void>();
  readonly style = output<void>();
  readonly moveUp = output<void>();
  readonly moveDown = output<void>();
  readonly duplicate = output<void>();
  readonly remove = output<void>();

  constructor() {
    afterNextRender(() => this.place());
  }

  /**
   * Sólo un bloque necesita medirse. Una sección aloja la barra dentro de su
   * propio relleno, donde no tapa contenido.
   */
  private place(): void {
    const element = this.host.nativeElement;
    if (this.kind() !== 'block') return;
    const anchor = element.parentElement;
    if (!anchor) return;
    const needed = element.offsetHeight + GAP;
    element.dataset['placement'] = toolbarPlacement(anchor.getBoundingClientRect().top, needed, clippingCeiling(element));
  }
}
