// src/app/plants/reminders.ts — Exercises 8-4, 14-2
import { computed, inject, Service, signal } from '@angular/core';
import { GREENSHELF_CONFIG } from '../core/config';
import { PlantStore } from './plant-store';

/** Whether to show watering reminders, and what they say. */
@Service()
export class Reminders {
  private readonly store = inject(PlantStore);
  private readonly hour = inject(GREENSHELF_CONFIG).reminderHour;

  readonly enabled = signal(true);

  readonly message = computed(() => {
    const count = this.store.needsWaterToday().length;
    if (!this.enabled() || count === 0) {
      return '';
    }
    const time = `${String(this.hour).padStart(2, '0')}:00`;
    const plants =
      count === 1 ? '1 plant needs' : `${count} plants need`;
    return `${plants} water today. Daily reminder at ${time}.`;
  });
}
