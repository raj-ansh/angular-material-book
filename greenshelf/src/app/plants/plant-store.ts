// src/app/plants/plant-store.ts — Exercises 8-1, 8-3, 18-1, 18-2
import { httpResource } from '@angular/common/http';
import { computed, inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CLOCK } from '../core/clock';
import { needsWater, NewPlant, Plant } from './plant.model';
import { parsePlantList, PlantApi, PLANTS_URL } from './plant-api';

/** The plants, loaded from the server, and the writes that change them. */
@Service()
export class PlantStore {
  private readonly api = inject(PlantApi);
  private readonly now = inject(CLOCK);

  readonly #list = httpResource(() => PLANTS_URL, {
    parse: parsePlantList,
    defaultValue: [],
  });

  /** The plants; [] while loading or after an error. Never throws. */
  readonly plants = computed(() =>
    this.#list.hasValue() ? this.#list.value() : [],
  );
  readonly isLoading = this.#list.isLoading;
  readonly error = this.#list.error;

  /** Plants that need water today, by the injected clock. */
  readonly needsWaterToday = computed(() =>
    this.plants().filter((p) => needsWater(p, this.now())),
  );

  reload(): void {
    this.#list.reload();
  }

  async create(plant: NewPlant): Promise<Plant> {
    const created = await firstValueFrom(this.api.create(plant));
    this.#list.reload();
    return created;
  }

  async water(
    plant: Plant,
    amountMl = 250,
    wateredAt = this.now(),
  ): Promise<Plant> {
    const updated = await firstValueFrom(
      this.api.water(plant.id, wateredAt, amountMl),
    );
    this.#list.reload();
    return updated;
  }

  async remove(plantId: number): Promise<void> {
    await firstValueFrom(this.api.delete(plantId));
    this.#list.reload();
  }

  async restore(plant: Plant): Promise<void> {
    await firstValueFrom(this.api.restore(plant));
    this.#list.reload();
  }
}
