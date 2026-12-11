// src/app/plants/watering.spec.ts
import { formatDate } from '@angular/common';
import { queryWaterings, WateringEvent } from './watering';

const events: WateringEvent[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  plantId: 1,
  wateredAt: new Date(Date.UTC(2027, 0, 1 + i, 7, 30)),
  amountMl: 100 + ((i * 37) % 200),
}));

describe('queryWaterings', () => {
  it('pages ten at a time and reports the total', () => {
    const page = queryWaterings(events, {
      sort: 'wateredAt',
      direction: '',
      page: 2,
      size: 10,
    });
    expect(page.items.map((e) => e.id)).toEqual([21, 22, 23]);
    expect(page.total).toBe(23);
  });

  it('sorts by date, newest first, without changing the input', () => {
    const before = [...events];
    const page = queryWaterings(events, {
      sort: 'wateredAt',
      direction: 'desc',
      page: 0,
      size: 3,
    });
    expect(page.items.map((e) => e.id)).toEqual([23, 22, 21]);
    expect(events).toEqual(before);
  });

  it('sorts by amount', () => {
    const page = queryWaterings(events, {
      sort: 'amountMl',
      direction: 'asc',
      page: 0,
      size: 23,
    });
    const amounts = page.items.map((e) => e.amountMl);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
  });

  it('shows an instant in the time zone it is formatted for', () => {
    // Exercise 15-4: the same instant, two time zones.
    const first = events[0].wateredAt;
    expect(formatDate(first, 'd MMM, HH:mm', 'en-US', 'UTC')).toBe(
      '1 Jan, 07:30',
    );
    expect(formatDate(first, 'd MMM, HH:mm', 'en-US', '+0530')).toBe(
      '1 Jan, 13:00',
    );
  });
});
