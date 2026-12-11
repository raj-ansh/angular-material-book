// src/app/plants/plant.model.spec.ts
import {
  daysUntilWatering,
  groupBy,
  needsWater,
  nextWateringDate,
  Plant,
} from './plant.model';

const plant = (lastWateredAt: Date, waterEveryDays = 3): Plant => ({
  id: 1,
  name: 'Fern',
  species: 'Boston fern',
  location: 'bedroom',
  lastWateredAt,
  waterEveryDays,
  notes: '',
  tags: [],
});

const today = new Date(2027, 2, 10, 9, 30); // 10 March 2027, 09:30

describe('watering helpers', () => {
  it('a plant watered today is due in its interval', () => {
    const p = plant(new Date(2027, 2, 10, 7, 0));
    expect(nextWateringDate(p)).toEqual(new Date(2027, 2, 13));
    expect(daysUntilWatering(p, today)).toBe(3);
    expect(needsWater(p, today)).toBe(false);
  });

  it('a plant due exactly today needs water', () => {
    const p = plant(new Date(2027, 2, 7, 22, 0));
    expect(daysUntilWatering(p, today)).toBe(0);
    expect(needsWater(p, today)).toBe(true);
  });

  it('an overdue plant has negative days', () => {
    const p = plant(new Date(2027, 2, 1));
    expect(daysUntilWatering(p, today)).toBe(-6);
    expect(needsWater(p, today)).toBe(true);
  });

  it('counts whole days across a daylight-saving change', () => {
    // Most time zones that use DST change in late March.
    const p = plant(new Date(2027, 2, 27), 3);
    expect(daysUntilWatering(p, new Date(2027, 2, 30))).toBe(0);
  });
});

describe('groupBy', () => {
  it('groups without mutating the input', () => {
    const plants = [
      plant(today),
      { ...plant(today), id: 2, location: 'kitchen' as const },
    ];
    const copy = [...plants];
    const groups = groupBy(plants, (p) => p.location);
    expect(Object.keys(groups)).toEqual(['bedroom', 'kitchen']);
    expect(groups.kitchen?.map((p) => p.id)).toEqual([2]);
    expect(plants).toEqual(copy);
  });
});
