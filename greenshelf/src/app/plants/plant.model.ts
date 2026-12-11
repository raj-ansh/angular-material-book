// src/app/plants/plant.model.ts — Exercises 1-5, 3-1 to 3-4

export const INDOOR_LOCATIONS = [
  'living-room',
  'kitchen',
  'bedroom',
  'office',
] as const;
export const OUTDOOR_LOCATIONS = ['balcony', 'garden'] as const;

export type PlantLocation =
  | (typeof INDOOR_LOCATIONS)[number]
  | (typeof OUTDOOR_LOCATIONS)[number];

export const LOCATION_LABELS: Record<PlantLocation, string> = {
  'living-room': 'Living room',
  kitchen: 'Kitchen',
  bedroom: 'Bedroom',
  office: 'Office',
  balcony: 'Balcony',
  garden: 'Garden',
};

export interface Plant {
  readonly id: number;
  name: string;
  species: string;
  location: PlantLocation;
  lastWateredAt: Date;
  waterEveryDays: number;
  notes: string;
  tags: string[];
  /** Pot diameter in centimeters (Exercise 12-3). */
  potDiameterCm?: number;
  /** Daily reminder time, "HH:mm" (Exercise 12-2). */
  reminderTime?: string;
}

/** A plant before the server has given it an id. */
export type NewPlant = Omit<Plant, 'id'>;

/** Any subset of a plant's editable fields. */
export type PlantChanges = Partial<NewPlant>;

const DAY_MS = 24 * 60 * 60 * 1000;

export function isOutdoor(location: PlantLocation): boolean {
  return (OUTDOOR_LOCATIONS as readonly string[]).includes(location);
}

/** Midnight at the start of the date's day, in local time. */
export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/** The day the plant should next be watered (local midnight). */
export function nextWateringDate(plant: Plant): Date {
  const next = startOfDay(plant.lastWateredAt);
  next.setDate(next.getDate() + plant.waterEveryDays);
  return next;
}

/**
 * Whole days from today until the next watering: 0 means today, a
 * negative number means overdue. Rounding absorbs the hour that
 * daylight-saving changes add to or remove from a day.
 */
export function daysUntilWatering(plant: Plant, today: Date): number {
  const diff =
    nextWateringDate(plant).getTime() - startOfDay(today).getTime();
  return Math.round(diff / DAY_MS);
}

export function needsWater(plant: Plant, today: Date): boolean {
  return daysUntilWatering(plant, today) <= 0;
}

/** Whole days since the plant was last watered. */
export function daysSinceWatering(plant: Plant, today: Date): number {
  const diff =
    startOfDay(today).getTime() -
    startOfDay(plant.lastWateredAt).getTime();
  return Math.round(diff / DAY_MS);
}

/** Groups items by a string key without changing the input. */
export function groupBy<T, K extends string>(
  items: readonly T[],
  key: (item: T) => K,
): Partial<Record<K, T[]>> {
  const groups: Partial<Record<K, T[]>> = {};
  for (const item of items) {
    (groups[key(item)] ??= []).push(item);
  }
  return groups;
}
