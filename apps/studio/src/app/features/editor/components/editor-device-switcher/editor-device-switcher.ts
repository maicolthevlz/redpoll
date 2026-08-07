import { Component, input, output } from '@angular/core';
import type { PreviewDevice } from '@redpoll/site-model';

@Component({
  selector: 'app-editor-device-switcher',
  template: `
    <nav class="device-switcher" aria-label="Tamaño de vista previa">
      @for (option of options; track option.value) {
        <button type="button" [class.active]="device() === option.value" (click)="deviceChange.emit(option.value)" [attr.aria-pressed]="device() === option.value" [attr.aria-label]="option.label">
          <span aria-hidden="true">{{ option.icon }}</span><em>{{ option.short }}</em>
        </button>
      }
    </nav>
  `,
  styleUrl: './editor-device-switcher.scss',
})
export class EditorDeviceSwitcher {
  readonly device = input.required<PreviewDevice>();
  readonly deviceChange = output<PreviewDevice>();
  protected readonly options: readonly { value: PreviewDevice; label: string; short: string; icon: string }[] = [
    { value: 'mobile', label: 'Vista móvil de 390 píxeles', short: 'Móvil', icon: '▯' },
    { value: 'tablet', label: 'Vista tableta de 768 píxeles', short: 'Tablet', icon: '▭' },
    { value: 'desktop', label: 'Vista escritorio de 1440 píxeles', short: 'Escritorio', icon: '▱' },
  ];
}
