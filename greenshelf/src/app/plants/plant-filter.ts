// src/app/plants/plant-filter.ts — Exercises 6-3, 7-2, 12-4
import {
  daysUntilWatering,
  needsWater,
  Plant,
  PlantLocation,
} from './plant.model';

export interface PlantFilter {
  query: string;
  needsWaterOnly: boolean;
  /** Empty means every location. */
  locations: readonly PlantLocation[];
}

export type PlantSort = 'name' | 'nextWatering';

/** The plants that match the filter, in their original order. */
export function filterPlants(
  plants: readonly Plant[],
  filter: PlantFilter,
  today: Date,
): Plant[] {
  const query = filter.query.trim().toLowerCase();
  return plants.filter(
    (plant) =>
      (!query ||
        plant.name.toLowerCase().includes(query) ||
        plant.species.toLowerCase().includes(query)) &&
      (!filter.needsWaterOnly || needsWater(plant, today)) &&
      (filter.locations.length === 0 ||
        filter.locations.includes(plant.location)),
  );
}

/** A sorted copy; the input array is never changed. */
export function sortPlants(
  plants: readonly Plant[],
  sortBy: PlantSort,
  today: Date,
): Plant[] {
  const copy = [...plants];
  return sortBy === 'name'
    ? copy.sort((a, b) => a.name.localeCompare(b.name))
    : copy.sort(
        (a, b) =>
          daysUntilWatering(a, today) - daysUntilWatering(b, today) ||
          a.name.localeCompare(b.name),
      );
}
