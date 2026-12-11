// src/app/api/retry-reads.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

/** Failures that may succeed if the same request is sent again. */
export function isTransient(error: unknown): boolean {
  return error instanceof HttpErrorResponse && [0, 502, 503, 504].includes(error.status);
}

/**
 * Retries failed GET requests twice, after 500 ms and then 1 s, when the
 * failure looks temporary. Writes are never retried here: sending a POST
 * twice could create two events.
 */
export const retryReads: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') {
    return next(req);
  }
  return next(req).pipe(
    retry({
      count: 2,
      delay: (error, attempt) =>
        isTransient(error) ? timer(500 * 2 ** (attempt - 1)) : throwError(() => error),
    }),
  );
};
