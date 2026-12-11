// src/app/app.config.ts
import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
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
import { environment } from '../environments/environment';
import { trackHttpActivity } from './api/http-activity';
import { mockApi } from './api/mock-api';
import { retryReads } from './api/retry-reads';
import { routes } from './app.routes';
import { GREENSHELF_CONFIG } from './core/config';
import { ThemePreference } from './core/theme-preference';
import { GreenShelfTitleStrategy } from './core/title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // The plant's tabs inherit the plant resolved by their parent.
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    { provide: TitleStrategy, useClass: GreenShelfTitleStrategy },
    // Exercise 8-4: override the token's default factory.
    { provide: GREENSHELF_CONFIG, useValue: { reminderHour: 8 } },
    provideHttpClient(
      withInterceptors([
        trackHttpActivity,
        retryReads,
        ...(environment.mockApi ? [mockApi] : []),
      ]),
    ),
    provideAppInitializer(() => {
      inject(MatIconRegistry).setDefaultFontSetClass(
        'material-symbols-outlined',
        'mat-ligature-font',
      );
      inject(ThemePreference);
    }),
  ],
};
