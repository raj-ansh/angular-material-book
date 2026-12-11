// src/app/plants/sample-plants.ts — demo data, dated relative to "today"
import { NewPlant, PlantLocation } from './plant.model';

const daysAgo = (today: Date, days: number): Date => {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  date.setHours(8, 0, 0, 0);
  return date;
};

type Seed = [
  string,
  string,
  PlantLocation,
  number,
  number,
  string,
  string[],
];

const SEEDS: Seed[] = [
  [
    'Monty',
    'Monstera deliciosa',
    'living-room',
    2,
    7,
    'Likes bright, indirect light.',
    ['tropical'],
  ],
  ['Basil', 'Sweet basil', 'kitchen', 3, 2, '', ['herb', 'edible']],
  [
    'Sansa',
    'Snake plant',
    'bedroom',
    4,
    14,
    'Very forgiving. Water sparingly.',
    [],
  ],
  [
    'Fern Gully',
    'Boston fern',
    'office',
    3,
    3,
    'Mist in dry weather.',
    ['humidity'],
  ],
  [
    'Prickles',
    'Aloe vera',
    'balcony',
    10,
    14,
    'Bring inside below 5 °C.',
    ['succulent'],
  ],
  [
    'Lemon',
    'Lemon tree',
    'garden',
    1,
    4,
    'Feed monthly in summer.',
    ['edible'],
  ],
];

export function samplePlants(
  today: Date,
): (NewPlant & { id: number })[] {
  return SEEDS.map(
    ([name, species, location, ago, every, notes, tags], i) => ({
      id: i + 1,
      name,
      species,
      location,
      lastWateredAt: daysAgo(today, ago),
      waterEveryDays: every,
      notes,
      tags,
    }),
  );
}
