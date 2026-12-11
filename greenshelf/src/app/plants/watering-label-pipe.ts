// src/app/plants/watering-label-pipe.ts — Exercise 5-4
import { Pipe, PipeTransform } from '@angular/core';

/** 0 → "today", 1 → "tomorrow", 5 → "in 5 days", -2 → "2 days overdue". */
@Pipe({ name: 'wateringLabel' })
export class WateringLabelPipe implements PipeTransform {
  transform(days: number): string {
    if (days < 0) {
      return days === -1 ? '1 day overdue' : `${-days} days overdue`;
    }
    if (days === 0) {
      return 'today';
    }
    return days === 1 ? 'tomorrow' : `in ${days} days`;
  }
}
