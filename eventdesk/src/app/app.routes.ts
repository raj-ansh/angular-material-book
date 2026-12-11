// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'events' },
  {
    path: 'events',
    loadChildren: () => import('./events/events.routes').then((m) => m.EVENT_ROUTES),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./core/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
