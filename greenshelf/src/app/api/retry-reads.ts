// src/app/api/retry-reads.ts — Exercise 18-4 (jitter)
import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

/** Failures that may succeed if the same request is sent again. */
export function isTransient(error: unknown): boolean {
  return (
    error instanceof HttpErrorResponse &&
    [0, 502, 503, 504].includes(error.status)
  );
}

/**
 * The wait before retry number `attempt` (1, 2, …): 500 ms, then 1 s,
 * plus up to 20% random jitter, so that many clients that failed
 * together don't all retry at the same moment.
 */
export function retryDelay(
  attempt: number,
  random = Math.random,
): number {
  const base = 500 * 2 ** (attempt - 1);
  return Math.round(base + base * 0.2 * random());
}

/**
 * Retries failed GET requests twice when the failure looks temporary.
 * Writes are never retried here: sending a POST twice could create two
 * plants.
 */
export const retryReads: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') {
    return next(req);
  }
  return next(req).pipe(
    retry({
      count: 2,
      delay: (error, attempt) =>
        isTransient(error)
          ? timer(retryDelay(attempt))
          : throwError(() => error),
    }),
  );
};
