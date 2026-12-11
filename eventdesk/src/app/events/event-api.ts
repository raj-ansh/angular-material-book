// src/app/events/event-api.ts
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { EventChanges, EventDetail, NewEvent } from './event.model';

export const EVENTS_URL = '/api/events';

/** An event as it travels in JSON: the date is an ISO 8601 string. */
export type EventDto = Omit<EventDetail, 'startsAt'> & { startsAt: string };

export function fromEventDto(dto: EventDto): EventDetail {
  return { ...dto, startsAt: new Date(dto.startsAt) };
}

export function toEventDto(event: EventDetail): EventDto {
  return { ...event, startsAt: event.startsAt.toISOString() };
}

/** For httpResource's parse option, which receives the body as unknown. */
export function parseEventList(body: unknown): EventDetail[] {
  return (body as EventDto[]).map(fromEventDto);
}

/**
 * Typed calls to the events API. Each method returns a cold Observable:
 * nothing is sent until something subscribes.
 */
@Service()
export class EventApi {
  private readonly http = inject(HttpClient);

  get(id: number): Observable<EventDetail> {
    return this.http.get<EventDto>(`${EVENTS_URL}/${id}`).pipe(map(fromEventDto));
  }

  /** POST: the server assigns the id. Dates are sent as ISO strings by JSON.stringify. */
  create(event: NewEvent): Observable<EventDetail> {
    return this.http.post<EventDto>(EVENTS_URL, event).pipe(map(fromEventDto));
  }

  /** PATCH: changes only the fields given. */
  update(id: number, changes: EventChanges): Observable<EventDetail> {
    return this.http.patch<EventDto>(`${EVENTS_URL}/${id}`, changes).pipe(map(fromEventDto));
  }

  /** PUT: stores the whole event at its id, creating or replacing it. */
  restore(event: EventDetail): Observable<EventDetail> {
    return this.http.put<EventDto>(`${EVENTS_URL}/${event.id}`, event).pipe(map(fromEventDto));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${EVENTS_URL}/${id}`);
  }
}
