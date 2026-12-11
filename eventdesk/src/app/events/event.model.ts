// src/app/events/event.model.ts

/** The kinds of event EventDesk supports. */
export type EventCategory = 'workshop' | 'talk' | 'social' | 'training';

/** The fields shown wherever an event appears in a list. */
export interface EventSummary {
  readonly id: number;
  title: string;
  category: EventCategory;
  startsAt: Date;
  venue: string;
  capacity: number;
  registered: number;
  tags: string[];
}

/** One item in an event's program. */
export interface AgendaItem {
  /**
   * Minutes after the event starts. Stored as an offset, not a clock time,
   * so the agenda follows the same time zone as the event's start.
   */
  offsetMinutes: number;
  title: string;
  speaker?: string;
  details: string;
}

/** Everything about an event, as shown on its detail page. */
export interface EventDetail extends EventSummary {
  description: string;
  organizerEmail: string;
  durationMinutes: number;
  agenda?: readonly AgendaItem[];
}

/** The data needed to create an event: no id, nobody registered yet. */
export type NewEvent = Omit<EventDetail, 'id' | 'registered' | 'agenda'>;

/** A partial update to an existing event. */
export type EventChanges = Partial<NewEvent>;

export function seatsLeft(event: EventSummary): number {
  return Math.max(event.capacity - event.registered, 0);
}

export function isFull(event: EventSummary): boolean {
  return seatsLeft(event) === 0;
}

/** Human-readable availability, for example "9 of 40 seats left". */
export function availabilityLabel(event: EventSummary): string {
  if (isFull(event)) {
    return 'Fully booked';
  }
  const left = seatsLeft(event);
  const noun = left === 1 ? 'seat' : 'seats';
  return `${left} of ${event.capacity} ${noun} left`;
}

/**
 * Returns events that start on or after `from`, earliest first.
 * `filter` returns a new array, so sorting it does not change `events`.
 */
export function upcoming<T extends EventSummary>(events: readonly T[], from: Date): T[] {
  return events
    .filter((event) => event.startsAt.getTime() >= from.getTime())
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

/** When an agenda item starts. */
export function agendaItemStart(event: EventDetail, item: AgendaItem): Date {
  return new Date(event.startsAt.getTime() + item.offsetMinutes * 60_000);
}
