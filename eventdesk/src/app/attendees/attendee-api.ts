// src/app/attendees/attendee-api.ts
import { HttpResourceRequest } from '@angular/common/http';
import { Attendee, AttendeePage, AttendeeQuery } from './attendee.model';

/** An attendee as JSON: the registration date is an ISO 8601 string. */
export type AttendeeDto = Omit<Attendee, 'registeredAt'> & { registeredAt: string };

export interface AttendeePageDto {
  rows: AttendeeDto[];
  total: number;
}

export const NO_ATTENDEES: AttendeePage = { rows: [], total: 0 };

/** The request for one page of an event's attendees. The server filters, sorts and pages. */
export function attendeesRequest(eventId: number, query: AttendeeQuery): HttpResourceRequest {
  return {
    url: `/api/events/${eventId}/attendees`,
    params: {
      filter: query.filter.trim(),
      sort: query.sort.active,
      order: query.sort.direction,
      page: query.pageIndex,
      size: query.pageSize,
    },
  };
}

export function parseAttendeePage(body: unknown): AttendeePage {
  const page = body as AttendeePageDto;
  return {
    rows: page.rows.map((dto) => ({ ...dto, registeredAt: new Date(dto.registeredAt) })),
    total: page.total,
  };
}
