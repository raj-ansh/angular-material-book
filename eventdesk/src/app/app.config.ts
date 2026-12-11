// src/app/app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { trackHttpActivity } from './api/http-activity';
import { mockApi } from './api/mock-api';
import { retryReads } from './api/retry-reads';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { ThemePreference } from './core/theme-preference';
import { EventDeskTitleStrategy } from './core/title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Child routes (the event's tabs) inherit the parent's resolved event.
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    { provide: TitleStrategy, useClass: EventDeskTitleStrategy },
    // Interceptors run in this order for each request. mockApi answers
    // /api/ requests itself, so it must come last. With mockApi: false it is
    // not registered, and the browser never downloads the mock server.
    provideHttpClient(
      withInterceptors([
        trackHttpActivity,
        retryReads,
        ...(environment.mockApi ? [mockApi] : []),
      ]),
    ),
    provideAppInitializer(() => {
      // Use Material Symbols for <mat-icon> explicitly, rather than relying on detection.
      inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined', 'mat-ligature-font');
      // Create the theme service early so the saved theme applies before first render.
      inject(ThemePreference);
    }),
  ],
};
