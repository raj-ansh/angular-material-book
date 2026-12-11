// src/app/events/venues.ts
/** Rooms and places EventDesk suggests when creating an event. */
export const KNOWN_VENUES: readonly string[] = [
  'Auditorium',
  'Main cafeteria',
  'Riverside Park',
  'Room 2A',
  'Room 4B',
  'Rooftop terrace',
];

/** Case-insensitive "contains" match, for autocomplete suggestions. */
export function matchVenues(venues: readonly string[], text: string): string[] {
  const needle = text.trim().toLowerCase();
  return needle ? venues.filter((v) => v.toLowerCase().includes(needle)) : [...venues];
}
