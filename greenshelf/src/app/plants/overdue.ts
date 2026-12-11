// src/app/plants/overdue.ts — Exercise 7-3
import { computed, Directive, input } from '@angular/core';
import { daysUntilWatering, Plant } from './plant.model';

/**
 * Marks an element whose plant needs water: an `overdue` class and a
 * `data-days-overdue` attribute. The card also says it in text, so the
 * information never depends on color alone.
 */
@Directive({
  selector: '[appOverdue]',
  host: {
    '[class.overdue]': 'daysOverdue() >= 0',
    '[attr.data-days-overdue]':
      'daysOverdue() >= 0 ? daysOverdue() : null',
  },
})
export class Overdue {
  readonly appOverdue = input.required<Plant>();
  readonly today = input.required<Date>();

  protected readonly daysOverdue = computed(
    () => -daysUntilWatering(this.appOverdue(), this.today()),
  );
}
