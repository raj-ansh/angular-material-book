// src/app/plants/watering.ts — Exercises 15-4, 16-3, 18-5
export interface WateringEvent {
  readonly id: number;
  readonly plantId: number;
  /** An instant: stored in UTC, shown in the user's time zone. */
  readonly wateredAt: Date;
  readonly amountMl: number;
}

export type WateringSortKey = 'wateredAt' | 'amountMl';

export interface WateringQuery {
  sort: WateringSortKey;
  direction: 'asc' | 'desc' | '';
  page: number;
  size: number;
}

export interface WateringPage {
  items: WateringEvent[];
  total: number;
}

/** Sorts and pages watering events. Pure: the input is not changed. */
export function queryWaterings(
  events: readonly WateringEvent[],
  query: WateringQuery,
): WateringPage {
  const sorted = [...events];
  if (query.direction) {
    const sign = query.direction === 'asc' ? 1 : -1;
    sorted.sort((a, b) => {
      const diff =
        query.sort === 'amountMl'
          ? a.amountMl - b.amountMl
          : a.wateredAt.getTime() - b.wateredAt.getTime();
      return sign * diff || a.id - b.id;
    });
  }
  const start = query.page * query.size;
  return {
    items: sorted.slice(start, start + query.size),
    total: events.length,
  };
}
