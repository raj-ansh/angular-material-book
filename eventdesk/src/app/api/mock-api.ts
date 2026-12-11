// src/app/api/mock-api.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, InjectionToken, Service } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { BROWSER_STORAGE } from '../core/browser-storage';
import type { MockServer } from './mock-server';

export interface MockApiOptions {
  /** Simulated network delay, in milliseconds. */
  latencyMs: number;
  /** When this returns true, every request fails as if the network were down. */
  outage: () => boolean;
}

/** Storage key that switches on a simulated outage, for trying error states. */
export const OUTAGE_KEY = 'eventdesk.simulateOutage';

export const MOCK_API_OPTIONS = new InjectionToken<MockApiOptions>('MOCK_API_OPTIONS', {
  providedIn: 'root',
  factory: () => {
    const storage = inject(BROWSER_STORAGE);
    return {
      latencyMs: environment.mockLatencyMs,
      outage: () => storage?.getItem(OUTAGE_KEY) === 'true',
    };
  },
});

/** Creates the mock server on first use, so its code and data load lazily. */
@Service()
export class MockServerHost {
  #server?: Promise<MockServer>;

  get server(): Promise<MockServer> {
    return (this.#server ??= import('./mock-server').then((m) => new m.MockServer()));
  }
}

/**
 * Answers requests to /api/ from a fake server that runs in the browser, so
 * EventDesk works without a backend. It must be the last interceptor: it
 * replies instead of passing the request on. Delete it when you have a real API.
 */
export const mockApi: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  const options = inject(MOCK_API_OPTIONS);
  return from(inject(MockServerHost).server).pipe(
    switchMap((server) => server.handle(req, options)),
  );
};
