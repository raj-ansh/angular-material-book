// src/app/events/event-draft.ts
import {
  email, maxLength, min, max, minDate, minLength, required, schema, validate,
} from '@angular/forms/signals';
import { EventCategory, NewEvent } from './event.model';

/** What the New event form edits. Empty fields are '' or null. */
export interface EventDraft {
  title: string;
  description: string;
  category: EventCategory | null;
  venue: string;
  capacity: number | null;
  tags: string[];
  organizerEmail: string;
  /** The day of the event (time of day ignored). */
  date: Date | null;
  /** The start time (date part ignored), from the timepicker. */
  startTime: Date | null;
  durationMinutes: number;
}

export const TITLE_MAX = 80;
export const MAX_TAGS = 5;

export function emptyDraft(): EventDraft {
  return {
    title: '',
    description: '',
    category: null,
    venue: '',
    capacity: null,
    tags: [],
    organizerEmail: '',
    date: null,
    startTime: null,
    durationMinutes: 60,
  };
}

/** Validation rules for an event draft, reusable by any form. */
export const eventDraftSchema = schema<EventDraft>((draft) => {
  required(draft.title, { message: 'Enter a title.' });
  minLength(draft.title, 4, { message: 'Use at least 4 characters.' });
  maxLength(draft.title, TITLE_MAX, { message: `Use at most ${TITLE_MAX} characters.` });

  required(draft.category, { message: 'Choose a category.' });

  required(draft.description, {
    message: 'Training sessions need a description.',
    when: ({ valueOf }) => valueOf(draft.category) === 'training',
  });

  required(draft.venue, { message: 'Enter a venue.' });

  required(draft.capacity, { message: 'Enter the number of seats.' });
  min(draft.capacity, 1, { message: 'At least 1 seat.' });
  max(draft.capacity, 500, { message: 'At most 500 seats. Book the hall team for larger events.' });

  validate(draft.tags, ({ value }) =>
    value().length > MAX_TAGS
      ? { kind: 'tooManyTags', message: `Use at most ${MAX_TAGS} tags.` }
      : undefined,
  );

  required(draft.organizerEmail, { message: 'Enter the organizer’s email.' });
  email(draft.organizerEmail, { message: 'Enter an email address such as name@example.com.' });

  required(draft.date, { message: 'Choose a date.' });
  validate(draft.date, ({ value }) =>
    value() && isWeekend(value()!)
      ? { kind: 'weekend', message: 'Events run on weekdays only.' }
      : undefined,
  );
  required(draft.startTime, { message: 'Choose a start time.' });
  min(draft.durationMinutes, 30, { message: 'At least 30 minutes.' });
  max(draft.durationMinutes, 240, { message: 'At most 4 hours.' });
});

/** Rules that depend on today's date, supplied by the caller. */
export function schedulingSchema(today: Date) {
  const firstDay = startOfDay(today);
  return schema<EventDraft>((draft) => {
    minDate(draft.date, firstDay, { message: 'Choose today or a later date.' });
  });
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/** Combines a calendar date and a time of day into one local Date. */
export function combineDateAndTime(date: Date, time: Date): Date {
  const result = new Date(date);
  result.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return result;
}

/** Converts a valid draft into the data needed to create an event. */
export function toNewEvent(draft: EventDraft): NewEvent {
  if (
    draft.category === null ||
    draft.capacity === null ||
    draft.date === null ||
    draft.startTime === null
  ) {
    throw new Error('toNewEvent called with an incomplete draft');
  }
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: draft.category,
    venue: draft.venue.trim(),
    capacity: draft.capacity,
    tags: [...draft.tags],
    organizerEmail: draft.organizerEmail.trim(),
    startsAt: combineDateAndTime(draft.date, draft.startTime),
    durationMinutes: draft.durationMinutes,
  };
}
