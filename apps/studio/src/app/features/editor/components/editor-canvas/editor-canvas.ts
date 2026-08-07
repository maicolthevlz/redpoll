import { Component, input, output, signal } from '@angular/core';
import type { PreviewDevice } from '@redpoll/site-model';

import { EditorDeviceSwitcher } from '../editor-device-switcher/editor-device-switcher';

@Component({
  selector: 'app-editor-canvas',
  imports: [EditorDeviceSwitcher],
  host: { '[class.preview-open]': 'preview()' },
  template: `
    <main class="canvas-area" (click)="cleared.emit()" (touchstart)="startPinch($event)" (touchmove)="movePinch($event)" (touchend)="endPinch($event)" (touchcancel)="endPinch($event)">
      <header class="canvas-tools">
        <div class="page-label"><span>Vista actual</span><strong>{{ pageName() }}</strong></div>
        <app-editor-device-switcher [device]="device()" (deviceChange)="deviceChange.emit($event)" />
        <div class="history-actions" aria-label="Historial">
          <button type="button" (click)="$event.stopPropagation(); undo.emit()" [disabled]="!canUndo()" aria-label="Deshacer">↶</button>
          <button type="button" (click)="$event.stopPropagation(); redo.emit()" [disabled]="!canRedo()" aria-label="Rehacer">↷</button>
          @if (zoom() !== 1) { <button type="button" class="zoom-reset" (click)="$event.stopPropagation(); zoomChange.emit(1)">{{ zoom() * 100 }}%</button> }
        </div>
        <span class="canvas-count">{{ sectionCount() }} secciones · {{ blockCount() }} elementos</span>
      </header>
      <div class="canvas-stage"><ng-content /></div>
    </main>
  `,
  styleUrl: './editor-canvas.scss',
})
export class EditorCanvas {
  readonly device = input.required<PreviewDevice>();
  readonly preview = input(false);
  readonly pageName = input('Inicio');
  readonly sectionCount = input(0);
  readonly blockCount = input(0);
  readonly zoom = input(1);
  readonly canUndo = input(false);
  readonly canRedo = input(false);
  readonly deviceChange = output<PreviewDevice>();
  readonly zoomChange = output<number>();
  readonly zoomingChange = output<boolean>();
  readonly cleared = output<void>();
  readonly undo = output<void>();
  readonly redo = output<void>();
  private pinchDistance = 0;
  private pinchZoom = 1;

  protected startPinch(event: TouchEvent): void {
    if (event.touches.length !== 2) return;
    this.pinchDistance = this.distance(event.touches[0]!, event.touches[1]!);
    this.pinchZoom = this.zoom();
    this.zoomingChange.emit(true);
  }

  protected movePinch(event: TouchEvent): void {
    if (event.touches.length !== 2 || this.pinchDistance === 0) return;
    if (event.cancelable) event.preventDefault();
    const next = this.pinchZoom * (this.distance(event.touches[0]!, event.touches[1]!) / this.pinchDistance);
    this.zoomChange.emit(Math.round(Math.max(.78, Math.min(1.35, next)) * 100) / 100);
  }

  protected endPinch(event: TouchEvent): void {
    if (event.touches.length >= 2) return;
    this.pinchDistance = 0;
    this.zoomingChange.emit(false);
  }

  private distance(first: Touch, second: Touch): number { return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY); }
}
