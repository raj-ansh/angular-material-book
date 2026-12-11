// src/app/events/event-store.spec.ts
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CLOCK } from '../core/clock';
import { mockApiTestProviders } from '../testing/test-providers';
import { EventStore } from './event-store';

/** Creates the store against the mock API and waits for the first load. */
async function loadedStore(outage = () => false) {
  TestBed.configureTestingModule({
    providers: [
      ...mockApiTestProviders({ outage }),
      { provide: CLOCK, useValue: () => new Date('2027-03-01T00:00:00Z') },
    ],
  });
  const store = TestBed.inject(EventStore);
  // HttpClient and httpResource keep the app "unstable" while a request is in flight.
  await TestBed.inject(ApplicationRef).whenStable();
  return store;
}

describe('EventStore', () => {
  it('loads events from the server', async () => {
    const store = await loadedStore();
    expect(store.events().map((e) => e.id)).toEqual([1, 2, 3]);
    expect(store.events()[0].startsAt).toBeInstanceOf(Date); // parsed from the JSON string
    expect(store.upcomingEvents().map((e) => e.id)).toEqual([2, 3]);
    expect(store.find(3)?.title).toBe('Spring team picnic');
    expect(store.find(99)).toBeUndefined();
  });

  it('reports an error instead of throwing, and recovers on reload', async () => {
    let down = true;
    const store = await loadedStore(() => down);
    expect(store.error()).toBeDefined();
    expect(store.events()).toEqual([]); // value() would throw here; events() does not

    down = false;
    store.reload();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(store.error()).toBeUndefined();
    expect(store.events()).toHaveLength(3);
  });

  it('creates, deletes and restores events, then reloads the list', async () => {
    const store = await loadedStore();
    const created = await store.create({
      title: 'Design systems clinic',
      description: '',
      category: 'workshop',
      venue: 'Room 2A',
      capacity: 24,
      tags: [],
      organizerEmail: 'ana@example.com',
      startsAt: new Date('2027-05-03T09:30:00Z'),
      durationMinutes: 60,
    });
    expect(created).toMatchObject({ id: 4, registered: 0 });
    expect(created.startsAt).toEqual(new Date('2027-05-03T09:30:00Z'));
    await TestBed.inject(ApplicationRef).whenStable();
    expect(store.events().map((e) => e.id)).toEqual([1, 2, 3, 4]);

    const first = store.find(1)!;
    await store.remove(1);
    await TestBed.inject(ApplicationRef).whenStable();
    expect(store.find(1)).toBeUndefined();

    await store.restore(first);
    await TestBed.inject(ApplicationRef).whenStable();
    expect(store.find(1)).toEqual(first);
  });
});
