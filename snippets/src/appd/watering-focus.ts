// src/appd/watering-focus.ts — Exercise 6-4
import { computed, linkedSignal, signal } from '@angular/core';

export interface FocusPlant {
  id: number;
  name: string;
  needsWater: boolean;
}

/** The selected plant: the first thirsty one, until the user picks. */
export class WateringFocus {
  readonly plants = signal<readonly FocusPlant[]>([]);

  readonly selectedId = linkedSignal({
    source: this.plants,
    // Runs again whenever the list changes, discarding the choice.
    computation: (plants): number | null =>
      (plants.find((p) => p.needsWater) ?? plants[0])?.id ?? null,
  });

  readonly selected = computed(() =>
    this.plants().find((p) => p.id === this.selectedId()),
  );
}
