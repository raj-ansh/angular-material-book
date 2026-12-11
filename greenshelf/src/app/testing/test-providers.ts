// src/app/testing/test-providers.ts
import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { EnvironmentProviders, Provider } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import {
  MOCK_API_OPTIONS,
  mockApi,
  MockApiOptions,
} from '../api/mock-api';
import { routes } from '../app.routes';
import { CLOCK } from '../core/clock';
import { CONFIRM, ConfirmFn } from '../core/confirm';
import { GreenShelfTitleStrategy } from '../core/title-strategy';

/** The fixed "now" of every test: a Friday morning. */
export const TODAY = '2027-01-15T10:00:00';

export interface AppTestOptions {
  confirm?: ConfirmFn;
  /** Overrides for the mock server. By default it answers without delay. */
  api?: Partial<MockApiOptions>;
}

/**
 * The app's routing and HTTP setup, with a fixed clock, a scriptable
 * confirm() and the mock API answering at once.
 */
export function appTestProviders(
  options: AppTestOptions = {},
): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
    ),
    { provide: TitleStrategy, useClass: GreenShelfTitleStrategy },
    { provide: CLOCK, useValue: () => new Date(TODAY) },
    { provide: CONFIRM, useValue: options.confirm ?? (() => true) },
    ...mockApiTestProviders(options.api),
  ];
}

/** HttpClient answered by the mock server, without delay unless overridden. */
export function mockApiTestProviders(
  api: Partial<MockApiOptions> = {},
): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(withInterceptors([mockApi])),
    {
      provide: MOCK_API_OPTIONS,
      useValue: {
        latencyMs: 0,
        outage: () => false,
        today: () => new Date(TODAY),
        ...api,
      } satisfies MockApiOptions,
    },
  ];
}
