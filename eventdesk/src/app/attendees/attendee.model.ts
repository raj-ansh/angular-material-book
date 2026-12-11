// src/app/attendees/attendee.model.ts
import type { Sort } from '@angular/material/sort';

export type AttendeeStatus = 'confirmed' | 'waitlist';

export interface Attendee {
  readonly id: number;
  eventId: number;
  name: string;
  email: string;
  team: string;
  registeredAt: Date;
  status: AttendeeStatus;
}

/** What the attendee table is showing: filter, sort and page. */
export interface AttendeeQuery {
  filter: string;
  sort: Sort;
  pageIndex: number;
  pageSize: number;
}

export interface AttendeePage {
  rows: Attendee[];
  /** Matching attendees across all pages, for the paginator. */
  total: number;
}

const SORT_KEYS: Record<string, (a: Attendee) => string | number> = {
  name: (a) => a.name.toLowerCase(),
  team: (a) => a.team.toLowerCase(),
  registeredAt: (a) => a.registeredAt.getTime(),
  status: (a) => a.status,
};

/** Filters, sorts and pages attendees. Pure, so it is easy to test. */
export function queryAttendees(all: readonly Attendee[], query: AttendeeQuery): AttendeePage {
  const needle = query.filter.trim().toLowerCase();
  const matching = needle
    ? all.filter((a) => [a.name, a.email, a.team].some((v) => v.toLowerCase().includes(needle)))
    : [...all];

  const key = SORT_KEYS[query.sort.active];
  if (key && query.sort.direction) {
    const factor = query.sort.direction === 'asc' ? 1 : -1;
    matching.sort((a, b) => {
      const x = key(a);
      const y = key(b);
      return (x < y ? -1 : x > y ? 1 : 0) * factor || a.id - b.id;
    });
  }

  const start = query.pageIndex * query.pageSize;
  return { rows: matching.slice(start, start + query.pageSize), total: matching.length };
}
