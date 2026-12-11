// src/ch13/organizer-guard.ts — a canActivate guard that redirects
import { Component, inject, input, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, CanActivateFn, Router, Routes } from '@angular/router';
import { map } from 'rxjs';

@Service()
export class Session {
  readonly roles = signal<readonly string[]>([]);
}

/** Only organizers may open the reports area; others go to the event list. */
export const requireOrganizer: CanActivateFn = (_route, state) =>
  inject(Session).roles().includes('organizer') ||
  inject(Router).createUrlTree(['/events'], { queryParams: { denied: state.url } });

@Component({ selector: 'app-reports', template: `<h2>Reports</h2>` })
export class Reports {}

@Component({ selector: 'app-events', template: `<h2>Events</h2>` })
export class EventsStub {}

/** The modern way: route parameters arrive as inputs. */
@Component({ selector: 'app-attendee', template: `<p class="input">{{ id() }}</p>` })
export class AttendeeByInput {
  readonly id = input.required<string>();
}

/** The older way: read them from ActivatedRoute (still common in existing code). */
@Component({ selector: 'app-attendee-legacy', template: `<p class="observable">{{ id() }}</p>` })
export class AttendeeByRoute {
  readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))));
}

export const ROUTES: Routes = [
  { path: 'events', component: EventsStub },
  { path: 'reports', canActivate: [requireOrganizer], component: Reports },
  { path: 'attendees/:id', component: AttendeeByInput },
  { path: 'legacy/attendees/:id', component: AttendeeByRoute },
];
