// src/app/plants/species.ts — Exercise 10-1 (autocomplete options)
export const COMMON_SPECIES: readonly string[] = [
  'Aloe vera',
  'Boston fern',
  'Chinese money plant',
  'Fiddle-leaf fig',
  'Golden pothos',
  'Jade plant',
  'Monstera deliciosa',
  'Peace lily',
  'Rubber plant',
  'Snake plant',
  'Spider plant',
  'ZZ plant',
];

/** Species whose name contains the text, ignoring case; at most 8. */
export function matchSpecies(text: string): string[] {
  const wanted = text.trim().toLowerCase();
  return COMMON_SPECIES.filter((s) =>
    s.toLowerCase().includes(wanted),
  ).slice(0, 8);
}
