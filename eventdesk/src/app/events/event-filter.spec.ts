// src/app/events/event-filter.spec.ts
import { filterEvents } from './event-filter';
import { SAMPLE_EVENTS } from './sample-events';

const none = new Set<number>();

describe('filterEvents', () => {
  it('returns everything for an empty query', () => {
    expect(filterEvents(SAMPLE_EVENTS, { query: '  ', favoritesOnly: false, favoriteIds: none }))
      .toHaveLength(3);
  });

  it('matches every word across title, venue and tags, ignoring case', () => {
    const result = filterEvents(SAMPLE_EVENTS, {
      query: 'PARK family',
      favoritesOnly: false,
      favoriteIds: none,
    });
    expect(result.map((e) => e.id)).toEqual([3]);
  });

  it('can limit results to favorites', () => {
    const result = filterEvents(SAMPLE_EVENTS, {
      query: '',
      favoritesOnly: true,
      favoriteIds: new Set([2]),
    });
    expect(result.map((e) => e.id)).toEqual([2]);
  });

  it('limits results to the chosen categories', () => {
    const result = filterEvents(SAMPLE_EVENTS, {
      query: '',
      favoritesOnly: false,
      favoriteIds: none,
      categories: new Set(['talk', 'social'] as const),
    });
    expect(result.map((e) => e.id)).toEqual([2, 3]);
  });
});
