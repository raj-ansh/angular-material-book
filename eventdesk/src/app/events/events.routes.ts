// src/app/events/events.routes.ts
import { inject } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { catchError, of } from 'rxjs';
import { describeHttpError, hasStatus } from '../api/problem';
import { EventDetail } from './event.model';
import { EventApi } from './event-api';
import { confirmDiscardChanges } from './event-new-page/confirm-discard';

/**
 * Loads the event for /events/:id from the server. For an unknown id it shows
 * the "not found" page while the address bar keeps the URL the user asked for.
 * For other failures it explains the problem and goes to the event list.
 */
export const eventResolver: ResolveFn<EventDetail> = (route, state) => {
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const notFound = new RedirectCommand(router.parseUrl('/not-found'), { browserUrl: state.url });
  const id = Number(route.paramMap.get('id'));
  if (!Number.isInteger(id)) {
    return notFound;
  }
  return inject(EventApi)
    .get(id)
    .pipe(
      catchError((error: unknown) => {
        if (hasStatus(error, 404)) {
          return of(notFound);
        }
        snackBar.open(`Couldn’t open the event. ${describeHttpError(error)}`, 'OK');
        return of(new RedirectCommand(router.parseUrl('/events')));
      }),
    );
};

/**
 * Title resolvers for the event's tabs. A route's resolvers run at the same
 * time as each other, but after its parent's, so a child can read the event
 * its parent resolved (inherited because paramsInheritanceStrategy is 'always').
 */
const eventTitle: ResolveFn<string> = (route) => (route.data['event'] as EventDetail).title;
const tabTitle =
  (tab: string): ResolveFn<string> =>
  (route) =>
    `${tab} – ${(route.data['event'] as EventDetail).title}`;
const agendaTitle = tabTitle('Agenda');
const attendeesTitle = tabTitle('Attendees');

export const EVENT_ROUTES: Routes = [
  {
    path: '',
    // Providers for the events feature only. Declared here, in a lazily loaded
    // file, their code stays out of the initial bundle.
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
        title: 'Events',
        loadComponent: () =>
          import('./event-list-page/event-list-page').then((m) => m.EventListPage),
      },
      {
        path: 'new',
        title: 'New event',
        canDeactivate: [confirmDiscardChanges],
        loadComponent: () => import('./event-new-page/event-new-page').then((m) => m.EventNewPage),
      },
      {
        path: ':id',
        resolve: { event: eventResolver },
        loadComponent: () =>
          import('./event-detail-page/event-detail-page').then((m) => m.EventDetailPage),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'overview' },
          {
            path: 'overview',
            title: eventTitle,
            loadComponent: () =>
              import('./event-detail-page/tabs/event-overview-tab').then((m) => m.EventOverviewTab),
          },
          {
            path: 'agenda',
            title: agendaTitle,
            loadComponent: () =>
              import('./event-detail-page/tabs/event-agenda-tab').then((m) => m.EventAgendaTab),
          },
          {
            path: 'attendees',
            title: attendeesTitle,
            loadComponent: () =>
              import('./event-detail-page/tabs/event-attendees-tab').then(
                (m) => m.EventAttendeesTab,
              ),
          },
        ],
      },
    ],
  },
];
