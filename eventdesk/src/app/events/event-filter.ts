// src/app/events/event-filter.ts
import { EventCategory, EventSummary } from './event.model';

export interface EventFilter {
  query: string;
  favoritesOnly: boolean;
  favoriteIds: ReadonlySet<number>;
  /** Categories to show. Empty means all categories. */
  categories?: ReadonlySet<EventCategory>;
}

/** Case-insensitive match on title, venue and tags, plus optional favorites and category filters. */
export function filterEvents<T extends EventSummary>(
  events: readonly T[],
  filter: EventFilter,
): T[] {
  const words = filter.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter((event) => {
    if (filter.favoritesOnly && !filter.favoriteIds.has(event.id)) {
      return false;
    }
    if (filter.categories?.size && !filter.categories.has(event.category)) {
      return false;
    }
    const haystack = [event.title, event.venue, ...event.tags].join(' ').toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
