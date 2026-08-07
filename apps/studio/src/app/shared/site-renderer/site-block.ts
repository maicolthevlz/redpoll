import { Component, computed, input } from '@angular/core';
import type { BlockCard, ContentBlock } from '@redpoll/site-model';

import { MediaImage } from '../media-image/media-image';

/**
 * Un bloque del sitio renderizado sin herramientas de edición.
 *
 * Es recursivo: contenedores y columnas se dibujan con este mismo componente, de
 * modo que anidar no requiere una plantilla aparte. El host es el propio
 * `.rendered-block`, así que la composición lo coloca como hijo directo de
 * `.section-blocks`, igual que en el lienzo del editor.
 */
@Component({
  selector: 'app-site-block',
  imports: [MediaImage],
  templateUrl: './site-block.html',
  host: {
    class: 'rendered-block',
    '[class.size-small]': "block().style.size === 'small'",
    '[class.size-large]': "block().style.size === 'large'",
    '[class.content-width]': "block().style.width === 'content'",
    '[attr.data-block]': 'block().type',
    '[attr.data-role]': 'block().role || null',
    '[style.text-align]': 'block().style.alignment',
    '[style.color]': 'block().style.textColor || null',
    '[style.background-color]': 'block().style.backgroundColor || null',
    '[style.padding.px]': 'block().style.padding',
    '[style.margin-top.px]': 'block().style.margin',
    '[style.margin-bottom.px]': 'block().style.margin',
    '[style.border]': "block().style.border ? '1px solid currentColor' : '1px solid transparent'",
    '[style.border-radius.px]': 'block().style.radius',
    '[style.font-weight]': "block().style.bold ? '800' : null",
    '[style.font-style]': "block().style.italic ? 'italic' : null",
  },
})
export class SiteBlock {
  readonly block = input.required<ContentBlock>();
  readonly priority = input(false);

  protected readonly slots = computed(() => this.block().slots ?? []);
  /** Un contenedor guardado antes de tener ranuras no debe romper el render. */
  protected readonly containerSlot = computed(() => this.block().slots?.[0] ?? []);
  protected readonly primaryAction = computed(() => this.block().content.split('·')[0]?.trim() ?? '');
  protected readonly secondaryAction = computed(() => this.block().content.split('·')[1]?.trim() || 'Saber más');
  /** `@switch` no estrecha el tipo a través de la llamada a la señal. */
  protected readonly card = computed(() => {
    const block = this.block();
    return block.type === 'card' ? (block as BlockCard) : null;
  });
}
