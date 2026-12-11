// src/app/api/mock-server.ts
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import { AttendeeDto, AttendeePageDto } from '../attendees/attendee-api';
import { Attendee, queryAttendees } from '../attendees/attendee.model';
import { sampleAttendees } from '../attendees/sample-attendees';
import { EventDto, toEventDto } from '../events/event-api';
import { SAMPLE_EVENTS } from '../events/sample-events';
import type { MockApiOptions } from './mock-api';
import { Problem } from './problem';

interface Reply {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
}

const problem = (status: number, title: string, detail?: string): Reply => ({
  status,
  body: { status, title, detail } satisfies Problem,
});

const sameTitle = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * A fake EventDesk server. It stores JSON-shaped data, just as a real server
 * would, and answers with real HttpResponse and HttpErrorResponse objects.
 */
export class MockServer {
  private events: EventDto[] = SAMPLE_EVENTS.map(toEventDto);

  handle(req: HttpRequest<unknown>, options: MockApiOptions): Observable<HttpEvent<unknown>> {
    return timer(options.latencyMs).pipe(
      switchMap(() => {
        if (options.outage()) {
          // What HttpClient reports when the network is down: status 0.
          return throwError(() => new HttpErrorResponse({ status: 0, url: req.url }));
        }
        const reply = this.route(req);
        const init = {
          status: reply.status,
          body: reply.body ?? null,
          headers: new HttpHeaders(reply.headers ?? {}),
          url: req.urlWithParams,
        };
        return reply.status < 400
          ? of(new HttpResponse(init))
          : throwError(() => new HttpErrorResponse({ ...init, error: init.body }));
      }),
    );
  }

  private route(req: HttpRequest<unknown>): Reply {
    // '/api/events/3/attendees' → ['events', '3', 'attendees']
    const [collection, idText, child] = req.url.split('/').slice(2);
    if (collection !== 'events') {
      return problem(404, 'Not found');
    }
    if (idText === undefined) {
      if (req.method === 'GET') return this.listEvents(req.params);
      if (req.method === 'POST') return this.createEvent(json(req.body));
      return problem(405, 'Method not allowed');
    }
    const id = Number(idText);
    if (!Number.isInteger(id)) {
      return problem(404, 'Not found');
    }
    if (child === 'attendees' && req.method === 'GET') {
      return this.listAttendees(id, req.params);
    }
    if (child !== undefined) {
      return problem(404, 'Not found');
    }
    switch (req.method) {
      case 'GET':
        return this.getEvent(id);
      case 'PUT':
        return this.putEvent(id, json(req.body));
      case 'PATCH':
        return this.patchEvent(id, json(req.body));
      case 'DELETE':
        return this.deleteEvent(id);
      default:
        return problem(405, 'Method not allowed');
    }
  }

  /** GET /api/events, or /api/events?title=… for events with that exact title. */
  private listEvents(params: HttpParams): Reply {
    const title = params.get('title');
    const events = title === null ? this.events : this.events.filter((e) => sameTitle(e.title, title));
    return { status: 200, body: events };
  }

  private getEvent(id: number): Reply {
    const event = this.events.find((e) => e.id === id);
    return event ? { status: 200, body: event } : problem(404, 'Event not found');
  }

  private createEvent(body: Partial<EventDto>): Reply {
    if (!body.title?.trim() || !body.startsAt) {
      return problem(400, 'Invalid event', 'An event needs a title and a start time.');
    }
    const clash = this.titleClash(body.title);
    if (clash) return clash;
    const id = Math.max(0, ...this.events.map((e) => e.id)) + 1;
    const created = { ...body, id, registered: 0 } as EventDto;
    this.events = [...this.events, created];
    return { status: 201, body: created, headers: { Location: `/api/events/${id}` } };
  }

  private putEvent(id: number, body: Partial<EventDto>): Reply {
    if (body.id !== id || !body.title?.trim()) {
      return problem(400, 'Invalid event', 'The body must be a whole event with this id.');
    }
    const clash = this.titleClash(body.title, id);
    if (clash) return clash;
    const event = body as EventDto;
    this.events = [...this.events.filter((e) => e.id !== id), event].sort((a, b) => a.id - b.id);
    return { status: 200, body: event };
  }

  private patchEvent(id: number, changes: Partial<EventDto>): Reply {
    const current = this.events.find((e) => e.id === id);
    if (!current) return problem(404, 'Event not found');
    if (changes.title !== undefined) {
      const clash = this.titleClash(changes.title, id);
      if (clash) return clash;
    }
    const updated = { ...current, ...changes, id };
    this.events = this.events.map((e) => (e.id === id ? updated : e));
    return { status: 200, body: updated };
  }

  private deleteEvent(id: number): Reply {
    if (!this.events.some((e) => e.id === id)) return problem(404, 'Event not found');
    this.events = this.events.filter((e) => e.id !== id);
    return { status: 204 };
  }

  /** GET /api/events/:id/attendees?filter=&sort=&order=&page=&size= */
  private listAttendees(id: number, params: HttpParams): Reply {
    const event = this.events.find((e) => e.id === id);
    if (!event) return problem(404, 'Event not found');
    const all = sampleAttendees(id, event.registered, new Date(event.startsAt), event.capacity);
    const order = params.get('order');
    const page = queryAttendees(all, {
      filter: params.get('filter') ?? '',
      sort: {
        active: params.get('sort') ?? '',
        direction: order === 'asc' || order === 'desc' ? order : '',
      },
      pageIndex: Number(params.get('page') ?? 0),
      pageSize: Math.min(Number(params.get('size') ?? 10), 100),
    });
    const body: AttendeePageDto = { rows: page.rows.map(toAttendeeDto), total: page.total };
    return { status: 200, body };
  }

  private titleClash(title: string, exceptId?: number): Reply | undefined {
    const taken = this.events.some((e) => e.id !== exceptId && sameTitle(e.title, title));
    return taken
      ? problem(409, 'Duplicate title', `An event called “${title.trim()}” already exists.`)
      : undefined;
  }
}

/**
 * Interceptors see the body as the object the app passed in. A real server
 * receives JSON text, so turn the body into JSON and back: Dates become strings.
 */
function json<T>(body: unknown): Partial<T> {
  return body === null || body === undefined ? {} : JSON.parse(JSON.stringify(body));
}

function toAttendeeDto(attendee: Attendee): AttendeeDto {
  return { ...attendee, registeredAt: attendee.registeredAt.toISOString() };
}
