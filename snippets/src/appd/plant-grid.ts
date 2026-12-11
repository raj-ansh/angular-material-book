// src/appd/plant-grid.ts — Exercise 7-5
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, TemplateRef } from '@angular/core';

export interface GridPlant {
  id: number;
  name: string;
}

/** Renders each plant with the caller's template, or a default. */
@Component({
  selector: 'app-plant-grid',
  imports: [NgTemplateOutlet],
  template: `
    <ul class="grid">
      @for (plant of plants(); track plant.id) {
        <li>
          @if (cardTemplate(); as card) {
            <ng-container
              *ngTemplateOutlet="card; context: { $implicit: plant }"
            />
          } @else {
            <span class="default-card">{{ plant.name }}</span>
          }
        </li>
      }
    </ul>
  `,
})
export class PlantGrid {
  readonly plants = input.required<readonly GridPlant[]>();
  readonly cardTemplate = input<TemplateRef<{ $implicit: GridPlant }>>();
}
