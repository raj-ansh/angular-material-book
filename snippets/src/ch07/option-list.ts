// src/ch07/option-list.ts
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, TemplateRef } from '@angular/core';

export interface OptionContext<T> {
  $implicit: T;
  index: number;
}

/** Renders each item with a template supplied by the caller. */
@Component({
  selector: 'app-option-list',
  imports: [NgTemplateOutlet],
  template: `
    <ul>
      @for (item of items(); track $index) {
        <li>
          <ng-container
            [ngTemplateOutlet]="itemTemplate() ?? plain"
            [ngTemplateOutletContext]="{ $implicit: item, index: $index }"
          />
        </li>
      }
    </ul>
    <ng-template #plain let-item>{{ item }}</ng-template>
  `,
})
export class OptionList<T> {
  readonly items = input.required<readonly T[]>();
  readonly itemTemplate = input<TemplateRef<OptionContext<T>>>();
}
