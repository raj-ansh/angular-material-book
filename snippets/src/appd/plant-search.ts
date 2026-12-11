// src/appd/plant-search.ts — Exercise 8-5
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  switchMap,
} from 'rxjs';

export type SearchFn = (name: string) => Observable<string[]>;

/** Plant names matching what the user types, newest query only. */
export function plantSearch(
  typed: Observable<string>,
  search: SearchFn,
): Observable<string[]> {
  return typed.pipe(
    map((text) => text.trim().toLowerCase()),
    debounceTime(300),
    distinctUntilChanged(),
    // switchMap unsubscribes from the previous, now stale, request.
    switchMap((name) =>
      name ? search(name).pipe(catchError(() => of([]))) : of([]),
    ),
  );
}
