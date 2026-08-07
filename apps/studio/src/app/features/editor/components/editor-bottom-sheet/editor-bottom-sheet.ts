import { Component, input, output, signal } from '@angular/core';

import type { EditorPanelTab, EditorSheetState } from '../editor-ui.types';

@Component({
  selector: 'app-editor-bottom-sheet',
  host: { '[attr.data-sheet]': 'state()' },
  template: `
    <aside class="editor-bottom-sheet" aria-label="Herramientas del editor" [attr.data-sheet]="state()" [attr.data-tab]="activeTab()" [style.--sheet-drag.px]="dragOffset()">
      <div class="sheet-grabber" (pointerdown)="startDrag($event)" (pointermove)="moveDrag($event)" (pointerup)="endDrag($event)" (pointercancel)="endDrag($event)">
        <button type="button" (click)="toggle()" aria-label="Cambiar altura del panel" [attr.aria-expanded]="state() !== 'peek'">
          <i aria-hidden="true"></i><span>{{ title() }}</span><em>{{ state() === 'full' ? 'Minimizar' : state() === 'half' ? 'Expandir' : 'Abrir' }}</em>
        </button>
      </div>
      <nav class="sheet-tabs" aria-label="Categorías del editor">
        @for (tab of tabs; track tab.value) {
          <button type="button" [class.active]="activeTab() === tab.value" (click)="selectTab(tab.value)" [attr.aria-pressed]="activeTab() === tab.value">
            <span aria-hidden="true">{{ tab.icon }}</span>{{ tab.label }}
          </button>
        }
      </nav>
      <div class="sheet-content"><ng-content /></div>
    </aside>
  `,
  styleUrl: './editor-bottom-sheet.scss',
})
export class EditorBottomSheet {
  readonly state = input.required<EditorSheetState>();
  readonly activeTab = input.required<EditorPanelTab>();
  readonly stateChange = output<EditorSheetState>();
  readonly tabChange = output<EditorPanelTab>();
  protected readonly dragOffset = signal(0);
  protected readonly tabs: readonly { value: EditorPanelTab; label: string; icon: string }[] = [
    { value: 'sections', label: 'Secciones', icon: '▤' },
    { value: 'components', label: 'Componentes', icon: '◇' },
    { value: 'series', label: 'Series', icon: '▩' },
    { value: 'style', label: 'Estilo', icon: '✦' },
    { value: 'pages', label: 'Páginas', icon: '▯' },
  ];
  private pointerStart = 0;
  private ignoreClickUntil = 0;

  protected title(): string { return this.tabs.find((tab) => tab.value === this.activeTab())?.label ?? 'Secciones'; }

  protected selectTab(tab: EditorPanelTab): void {
    this.tabChange.emit(tab);
    if (this.state() === 'peek') this.stateChange.emit('half');
  }

  protected toggle(): void {
    if (Date.now() < this.ignoreClickUntil) return;
    this.stateChange.emit(this.state() === 'peek' ? 'half' : this.state() === 'half' ? 'full' : 'peek');
  }

  protected startDrag(event: PointerEvent): void {
    this.pointerStart = event.clientY;
    this.dragOffset.set(0);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected moveDrag(event: PointerEvent): void {
    if (!this.pointerStart) return;
    this.dragOffset.set(Math.max(-96, Math.min(96, event.clientY - this.pointerStart)));
  }

  protected endDrag(event: PointerEvent): void {
    if (!this.pointerStart) return;
    const delta = event.clientY - this.pointerStart;
    if (Math.abs(delta) > 8) this.ignoreClickUntil = Date.now() + 320;
    const states: readonly EditorSheetState[] = ['peek', 'half', 'full'];
    const current = states.indexOf(this.state());
    if (delta < -35) this.stateChange.emit(states[Math.min(states.length - 1, current + 1)]!);
    if (delta > 35) this.stateChange.emit(states[Math.max(0, current - 1)]!);
    this.pointerStart = 0;
    this.dragOffset.set(0);
  }
}
