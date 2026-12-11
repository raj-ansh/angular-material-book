// src/app/plants/plant-filter.spec.ts
import { filterPlants, PlantFilter, sortPlants } from './plant-filter';
import { Plant } from './plant.model';

const today = new Date(2027, 2, 10);
const make = (
  id: number,
  name: string,
  extra: Partial<Plant>,
): Plant => ({
  id,
  name,
  species: 'Unknown',
  location: 'kitchen',
  lastWateredAt: today,
  waterEveryDays: 7,
  notes: '',
  tags: [],
  ...extra,
});
const plants = [
  make(1, 'Monty', { species: 'Monstera', location: 'living-room' }),
  make(2, 'Basil', { lastWateredAt: new Date(2027, 2, 1) }), // overdue
  make(3, 'Aloe', { location: 'balcony', waterEveryDays: 14 }),
];
const none: PlantFilter = {
  query: '',
  needsWaterOnly: false,
  locations: [],
};

describe('filterPlants', () => {
  it('returns everything for an empty filter', () => {
    expect(filterPlants(plants, none, today)).toHaveLength(3);
  });

  it('matches name or species, ignoring case', () => {
    const ids = (q: string) =>
      filterPlants(plants, { ...none, query: q }, today).map(
        (p) => p.id,
      );
    expect(ids('monst')).toEqual([1]);
    expect(ids(' BASIL ')).toEqual([2]);
  });

  it('keeps only plants that need water', () => {
    const result = filterPlants(
      plants,
      { ...none, needsWaterOnly: true },
      today,
    );
    expect(result.map((p) => p.id)).toEqual([2]);
  });

  it('filters by any of several locations', () => {
    const result = filterPlants(
      plants,
      { ...none, locations: ['balcony', 'living-room'] },
      today,
    );
    expect(result.map((p) => p.id)).toEqual([1, 3]);
  });
});

describe('sortPlants', () => {
  it('sorts a copy by name or by next watering', () => {
    const before = [...plants];
    expect(
      sortPlants(plants, 'name', today).map((p) => p.name),
    ).toEqual(['Aloe', 'Basil', 'Monty']);
    expect(
      sortPlants(plants, 'nextWatering', today).map((p) => p.name),
    ).toEqual(['Basil', 'Monty', 'Aloe']);
    expect(plants).toEqual(before);
  });
});
