import { Component, input, output } from '@angular/core';
import type { SectionType } from '@redpoll/site-model';

import type { TemplateDefinition, TemplateSectionSeed } from '../../core/editor-catalog';

@Component({
  selector: 'app-template-card',
  templateUrl: './template-card.html',
  styleUrl: './template-card.scss',
})
export class TemplateCard {
  readonly template = input.required<TemplateDefinition>();
  readonly previewed = output<void>();
  readonly chosen = output<void>();

  protected section(type: SectionType): TemplateSectionSeed | undefined {
    return this.template().starterSections.find((section) => section.type === type);
  }
}
