// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'plants' },
  {
    path: 'plants',
    loadChildren: () =>
      import('./plants/plants.routes').then((m) => m.PLANT_ROUTES),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () =>
      import('./core/not-found-page/not-found-page').then(
        (m) => m.NotFoundPage,
      ),
  },
];
