import { Component, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { SaveState, SyncState } from '../../../../core/site-workspace.service';

@Component({
  selector: 'app-editor-top-bar',
  imports: [RouterLink],
  host: { '[class.preview-open]': 'previewOpen()' },
  template: `
    <header class="editor-top-bar">
      <a class="back-action" routerLink="/" aria-label="Volver a tus sitios">‹</a>
      <a class="brand" routerLink="/" aria-label="REDPOLL, volver a tus sitios"><span>R</span><b>REDPOLL</b></a>
      <div class="site-identity">
        <input [value]="siteName()" (change)="rename.emit($any($event.currentTarget).value)" aria-label="Nombre del sitio">
        <span class="save-status" [attr.data-state]="saveState() === 'saved' ? syncState() : saveState()" role="status">
          <i></i>{{ statusLabel() }}
        </span>
      </div>
      <div class="top-actions">
        <button class="preview-action" type="button" (click)="preview.emit()" [attr.aria-label]="previewOpen() ? 'Volver al editor' : 'Abrir vista previa'">
          <span aria-hidden="true">◉</span><em>{{ previewOpen() ? 'Editar' : 'Vista previa' }}</em>
        </button>
        <button class="save-action" type="button" (click)="save.emit()"><span aria-hidden="true">✓</span><em>Guardar</em></button>
        <button class="overflow-action" type="button" (click)="menuOpen.update(open => !open)" [attr.aria-expanded]="menuOpen()" aria-label="Más acciones">•••</button>
      </div>
      @if (menuOpen()) {
        <div class="overflow-menu" role="menu">
          <button type="button" role="menuitem" (click)="undo.emit(); menuOpen.set(false)" [disabled]="!canUndo()">Deshacer</button>
          <button type="button" role="menuitem" (click)="redo.emit(); menuOpen.set(false)" [disabled]="!canRedo()">Rehacer</button>
          <a routerLink="/" role="menuitem" (click)="menuOpen.set(false)">Volver a mis sitios</a>
        </div>
      }
    </header>
  `,
  styleUrl: './editor-top-bar.scss',
})
export class EditorTopBar {
  readonly siteName = input.required<string>();
  readonly saveState = input.required<SaveState>();
  readonly syncState = input<SyncState>('local');
  readonly previewOpen = input(false);
  readonly canUndo = input(false);
  readonly canRedo = input(false);
  readonly rename = output<string>();
  readonly preview = output<void>();
  readonly save = output<void>();
  readonly undo = output<void>();
  readonly redo = output<void>();
  protected readonly menuOpen = signal(false);

  protected statusLabel(): string {
    if (this.saveState() === 'saving') return 'Guardando…';
    if (this.saveState() === 'error') return 'Error al guardar';
    switch (this.syncState()) {
      case 'syncing': return 'Sincronizando…';
      case 'synced': return 'Guardado en la nube';
      case 'offline': return 'Guardado local · sin conexión';
      case 'conflict': return 'Conflicto remoto revisado';
      default: return 'Guardado local';
    }
  }
}
