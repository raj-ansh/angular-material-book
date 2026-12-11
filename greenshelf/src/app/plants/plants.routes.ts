// src/app/plants/plants.routes.ts — Exercises 13-1, 13-3,
// 13-4, 15-2
import { inject } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  RedirectCommand,
  ResolveFn,
  Router,
  Routes,
} from '@angular/router';
import { catchError, of } from 'rxjs';
import { describeHttpError, hasStatus } from '../api/problem';
import { Plant } from './plant.model';
import { PlantApi } from './plant-api';
import { confirmDiscardChanges } from './plant-new-page/confirm-discard';

/**
 * Loads the plant for /plants/:id. An unknown id shows "not found" and
 * keeps the URL the user asked for; other failures go back to the list.
 */
export const plantResolver: ResolveFn<Plant> = (route, state) => {
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const notFound = new RedirectCommand(router.parseUrl('/not-found'), {
    browserUrl: state.url,
  });
  const id = Number(route.paramMap.get('id'));
  if (!Number.isInteger(id)) {
    return notFound;
  }
  return inject(PlantApi)
    .get(id)
    .pipe(
      catchError((error: unknown) => {
        if (hasStatus(error, 404)) {
          return of(notFound);
        }
        snackBar.open(
          `Couldn’t open the plant. ${describeHttpError(error)}`,
          'OK',
        );
        return of(new RedirectCommand(router.parseUrl('/plants')));
      }),
    );
};

const tabTitle =
  (tab: string): ResolveFn<string> =>
  (route) =>
    `${tab} – ${(route.data['plant'] as Plant).name}`;

export const PLANT_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideNativeDateAdapter(),
      {
        provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
        useValue: { appearance: 'outline', subscriptSizing: 'dynamic' },
      },
    ],
    children: [
      {
        path: '',
        title: 'My plants',
        loadComponent: () =>
          import('./plant-list-page/plant-list-page').then(
            (m) => m.PlantListPage,
          ),
      },
      {
        path: 'new',
        title: 'Add plant',
        canDeactivate: [confirmDiscardChanges],
        loadComponent: () =>
          import('./plant-new-page/plant-new-page').then(
            (m) => m.PlantNewPage,
          ),
      },
      {
        path: ':id',
        resolve: { plant: plantResolver },
        loadComponent: () =>
          import('./plant-detail-page/plant-detail-page').then(
            (m) => m.PlantDetailPage,
          ),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'care' },
          {
            path: 'care',
            title: tabTitle('Care'),
            loadComponent: () =>
              import('./plant-detail-page/tabs/care-tab').then(
                (m) => m.CareTab,
              ),
          },
          {
            path: 'history',
            title: tabTitle('History'),
            loadComponent: () =>
              import('./plant-detail-page/tabs/history-tab').then(
                (m) => m.HistoryTab,
              ),
          },
        ],
      },
    ],
  },
];
