// src/app/events/starts-soon.ts
import { computed, Directive, input, numberAttribute } from '@angular/core';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Marks an element when the given date is within the next few days.
 * Usage: <app-event-card [appStartsSoon]="event.startsAt" [now]="today" />
 */
@Directive({
  selector: '[appStartsSoon]',
  host: {
    '[class.starts-soon]': 'soon()',
    '[attr.data-days-left]': 'daysLeft()',
  },
})
export class StartsSoon {
  readonly appStartsSoon = input.required<Date>();
  readonly now = input<Date>(new Date());
  readonly withinDays = input(7, { transform: numberAttribute });

  readonly daysLeft = computed(() =>
    Math.ceil((this.appStartsSoon().getTime() - this.now().getTime()) / DAY_MS),
  );
  readonly soon = computed(() => this.daysLeft() >= 0 && this.daysLeft() <= this.withinDays());
}
