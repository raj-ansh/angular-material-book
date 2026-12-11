// src/app/events/event-draft.spec.ts
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { apply } from '@angular/forms/signals';
import {
  combineDateAndTime, EventDraft, eventDraftSchema, emptyDraft, schedulingSchema, toNewEvent,
} from './event-draft';

function draftForm(overrides: Partial<EventDraft> = {}) {
  const model = signal<EventDraft>({ ...emptyDraft(), ...overrides });
  const today = new Date(2027, 3, 28); // Wednesday 28 April 2027, local time
  return TestBed.runInInjectionContext(() =>
    form(model, (draft) => {
      apply(draft, eventDraftSchema);
      apply(draft, schedulingSchema(today));
    }),
  );
}

const valid: Partial<EventDraft> = {
  title: 'Design systems clinic',
  category: 'workshop',
  venue: 'Room 2A',
  capacity: 24,
  organizerEmail: 'ana@example.com',
  date: new Date(2027, 4, 3), // Monday 3 May 2027
  startTime: new Date(2000, 0, 1, 9, 30),
};

describe('eventDraftSchema', () => {
  it('accepts a complete draft', () => {
    expect(draftForm(valid)().valid()).toBe(true);
  });

  it('explains each missing required field', () => {
    const f = draftForm();
    expect(f.title().errors().map((e) => e.message)).toEqual(['Enter a title.']);
    expect(f.category().errors()[0].message).toBe('Choose a category.');
    expect(f.capacity().errors()[0].message).toBe('Enter the number of seats.');
    expect(f.organizerEmail().errors()[0].message).toBe('Enter the organizer’s email.');
  });

  it('checks lengths, ranges and email format', () => {
    const f = draftForm({ ...valid, title: 'abc', capacity: 900, organizerEmail: 'ana' });
    expect(f.title().errors()[0].message).toBe('Use at least 4 characters.');
    expect(f.capacity().errors()[0].kind).toBe('max');
    expect(f.organizerEmail().errors()[0].kind).toBe('email');
  });

  it('requires a description only for training sessions', () => {
    const f = draftForm({ ...valid, category: 'training' });
    expect(f.description().errors()[0].message).toBe('Training sessions need a description.');
    f.category().value.set('talk');
    expect(f.description().valid()).toBe(true);
  });

  it('limits the number of tags', () => {
    const f = draftForm({ ...valid, tags: ['a', 'b', 'c', 'd', 'e', 'f'] });
    expect(f.tags().errors()[0]).toEqual(
      expect.objectContaining({ kind: 'tooManyTags', message: 'Use at most 5 tags.' }),
    );
  });
  it('rejects weekends and past dates, and checks duration bounds', () => {
    const f = draftForm({ ...valid, date: new Date(2027, 4, 1) }); // Saturday
    expect(f.date().errors()[0].message).toBe('Events run on weekdays only.');
    f.date().value.set(new Date(2027, 3, 27)); // Tuesday, the day before "today"
    expect(f.date().errors()[0].message).toBe('Choose today or a later date.');
    f.date().value.set(new Date(2027, 3, 28)); // today is allowed
    expect(f.date().valid()).toBe(true);
    f.durationMinutes().value.set(15);
    expect(f.durationMinutes().errors()[0].message).toBe('At least 30 minutes.');
  });

  it('asks for a date and a start time', () => {
    const f = draftForm({ ...valid, date: null, startTime: null });
    expect(f.date().errors()[0].message).toBe('Choose a date.');
    expect(f.startTime().errors()[0].message).toBe('Choose a start time.');
  });
});

describe('toNewEvent', () => {
  it('trims text and combines date and time', () => {
    const created = toNewEvent({ ...emptyDraft(), ...valid, title: '  Clinic  ', durationMinutes: 90 } as EventDraft);
    expect(created.title).toBe('Clinic');
    expect(created.startsAt).toEqual(new Date(2027, 4, 3, 9, 30));
    expect(created.durationMinutes).toBe(90);
  });

  it('keeps the calendar day of the date and the clock time of the time', () => {
    expect(combineDateAndTime(new Date(2027, 0, 5, 23, 59), new Date(1999, 6, 1, 14, 15)))
      .toEqual(new Date(2027, 0, 5, 14, 15));
  });
});
