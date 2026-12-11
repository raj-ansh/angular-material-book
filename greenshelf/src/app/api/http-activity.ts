// src/app/api/http-activity.ts
import {
  HttpContextToken,
  HttpInterceptorFn,
} from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { finalize } from 'rxjs';

/** Set on requests that should not show the app-wide progress bar. */
export const BACKGROUND_REQUEST = new HttpContextToken<boolean>(
  () => false,
);

/** Counts HTTP requests in flight, so the shell can show progress. */
@Service()
export class HttpActivity {
  readonly #pending = signal(0);
  readonly busy = computed(() => this.#pending() > 0);

  started(): void {
    this.#pending.update((n) => n + 1);
  }

  finished(): void {
    this.#pending.update((n) => Math.max(0, n - 1));
  }
}

/** Reports each request to HttpActivity, unless it is marked as background. */
export const trackHttpActivity: HttpInterceptorFn = (req, next) => {
  if (req.context.get(BACKGROUND_REQUEST)) {
    return next(req);
  }
  const activity = inject(HttpActivity);
  activity.started();
  // finalize runs on success, on error and when the caller unsubscribes.
  return next(req).pipe(finalize(() => activity.finished()));
};
