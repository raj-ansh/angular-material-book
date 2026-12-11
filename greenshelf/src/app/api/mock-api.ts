// src/app/api/mock-api.ts — Exercise 18-1
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, InjectionToken, Service } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { BROWSER_STORAGE } from '../core/browser-storage';
import { CLOCK } from '../core/clock';
import type { MockServer } from './mock-server';

export interface MockApiOptions {
  latencyMs: number;
  outage: () => boolean;
  /** "Today" for the demo data. */
  today: () => Date;
}

/** Storage key that switches on a simulated outage. */
export const OUTAGE_KEY = 'greenshelf.simulateOutage';

export const MOCK_API_OPTIONS = new InjectionToken<MockApiOptions>(
  'MOCK_API_OPTIONS',
  {
    providedIn: 'root',
    factory: () => {
      const storage = inject(BROWSER_STORAGE);
      return {
        latencyMs: environment.mockLatencyMs,
        outage: () => storage?.getItem(OUTAGE_KEY) === 'true',
        today: inject(CLOCK),
      };
    },
  },
);

/** Creates the mock server on first use, so its code loads lazily. */
@Service()
export class MockServerHost {
  #server?: Promise<MockServer>;
  private readonly options = inject(MOCK_API_OPTIONS);

  get server(): Promise<MockServer> {
    return (this.#server ??= import('./mock-server').then(
      (m) => new m.MockServer(this.options.today()),
    ));
  }
}

/** Answers /api/ requests from a fake server in the browser. Must be last. */
export const mockApi: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  const options = inject(MOCK_API_OPTIONS);
  return from(inject(MockServerHost).server).pipe(
    switchMap((server) => server.handle(req, options)),
  );
};
