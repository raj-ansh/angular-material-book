// src/ch08/search-stream.ts
import { DestroyRef, inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError, debounceTime, distinctUntilChanged, filter, map, Observable, of, Subject,
  switchMap,
} from 'rxjs';

/** Pretend backend: answers after a delay, fails for the word "error". */
export function fakeSearch(term: string, delayMs = 30): Observable<string[]> {
  return new Observable<string[]>((subscriber) => {
    const timer = setTimeout(() => {
      if (term === 'error') {
        subscriber.error(new Error('Search service unavailable'));
      } else {
        subscriber.next([`${term} workshop`, `${term} talk`]);
        subscriber.complete();
      }
    }, delayMs);
    return () => clearTimeout(timer); // teardown: runs on unsubscribe
  });
}

export function searchResults(
  terms: Observable<string>,
  search: (term: string) => Observable<string[]> = fakeSearch,
): Observable<string[]> {
  return terms.pipe(
    map((term) => term.trim().toLowerCase()),
    filter((term) => term.length >= 2),
    debounceTime(50),
    distinctUntilChanged(),
    switchMap((term) =>
      search(term).pipe(catchError(() => of<string[]>(['Search is unavailable right now.']))),
    ),
  );
}

@Service()
export class TickerFeed {
  readonly received: number[] = [];
  readonly source = new Subject<number>();

  /** Subscribes for as long as the calling component or service lives. */
  listen(destroyRef = inject(DestroyRef)): void {
    this.source.pipe(takeUntilDestroyed(destroyRef)).subscribe((n) => this.received.push(n));
  }
}
