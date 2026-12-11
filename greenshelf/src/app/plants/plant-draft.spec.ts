// src/app/plants/plant-draft.spec.ts — the schema without a component
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { apply, form } from '@angular/forms/signals';
import {
  emptyDraft,
  PlantDraft,
  plantDraftSchema,
  wateringDateSchema,
} from './plant-draft';

const today = new Date(2027, 2, 10);

function check(changes: Partial<PlantDraft>) {
  const model = signal<PlantDraft>({
    ...emptyDraft(today),
    name: 'Fern',
    location: 'bedroom',
    ...changes,
  });
  return TestBed.runInInjectionContext(() =>
    form(model, (d) => {
      apply(d, plantDraftSchema);
      apply(d, wateringDateSchema(today));
    }),
  );
}

const messages = (f: ReturnType<typeof check>, key: keyof PlantDraft) =>
  f[key]()
    .errors()
    .map((e) => e.message);

describe('plantDraftSchema', () => {
  it('accepts a complete indoor plant', () => {
    expect(check({})().valid()).toBe(true);
  });

  it('limits the name to 2–40 characters', () => {
    expect(messages(check({ name: 'F' }), 'name')).toEqual([
      'Use at least 2 characters.',
    ]);
    expect(messages(check({ name: 'x'.repeat(41) }), 'name')).toEqual([
      'Use at most 40 characters.',
    ]);
  });

  it('keeps the interval between 1 and 60 days', () => {
    expect(
      messages(check({ waterEveryDays: 0 }), 'waterEveryDays'),
    ).toEqual(['At least every day.']);
    expect(
      messages(check({ waterEveryDays: 61 }), 'waterEveryDays'),
    ).toEqual(['At most every 60 days.']);
  });

  it('requires notes only outdoors', () => {
    expect(messages(check({ location: 'kitchen' }), 'notes')).toEqual(
      [],
    );
    expect(messages(check({ location: 'garden' }), 'notes')).toEqual([
      'Outdoor plants need care notes (frost, shade, pots).',
    ]);
  });

  it('rejects a watering date in the future', () => {
    expect(
      messages(
        check({ lastWateredAt: new Date(2027, 2, 11) }),
        'lastWateredAt',
      ),
    ).toEqual(['Choose today or an earlier date.']);
  });
});
