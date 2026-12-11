// src/app/events/event.model.spec.ts
import { availabilityLabel, EventSummary, isFull, seatsLeft, upcoming } from './event.model';

function makeEvent(overrides: Partial<EventSummary> = {}): EventSummary {
  return {
    id: 1,
    title: 'Accessible forms in practice',
    category: 'workshop',
    startsAt: new Date('2027-02-11T15:00:00Z'),
    venue: 'Room 4B',
    capacity: 40,
    registered: 31,
    tags: ['accessibility', 'forms'],
    ...overrides,
  };
}

describe('event model helpers', () => {
  it('calculates seats left', () => {
    expect(seatsLeft(makeEvent())).toBe(9);
  });

  it('never reports negative seats when overbooked', () => {
    expect(seatsLeft(makeEvent({ capacity: 10, registered: 12 }))).toBe(0);
  });

  it('detects a full event', () => {
    expect(isFull(makeEvent({ capacity: 20, registered: 20 }))).toBe(true);
    expect(isFull(makeEvent())).toBe(false);
  });

  it('builds availability labels', () => {
    expect(availabilityLabel(makeEvent())).toBe('9 of 40 seats left');
    expect(availabilityLabel(makeEvent({ registered: 39 }))).toBe('1 of 40 seat left');
    expect(availabilityLabel(makeEvent({ registered: 40 }))).toBe('Fully booked');
  });

  it('returns upcoming events in date order', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    const past = makeEvent({ id: 1, startsAt: new Date('2026-12-01T09:00:00Z') });
    const later = makeEvent({ id: 2, startsAt: new Date('2027-03-01T09:00:00Z') });
    const sooner = makeEvent({ id: 3, startsAt: new Date('2027-02-01T09:00:00Z') });

    const result = upcoming([past, later, sooner], now);

    expect(result.map((e) => e.id)).toEqual([3, 2]);
  });
});

describe('agendaItemStart', () => {
  it('adds the offset to the event start', async () => {
    const { agendaItemStart } = await import('./event.model');
    const event = { startsAt: new Date('2027-02-11T15:00:00Z') } as Parameters<typeof agendaItemStart>[0];
    expect(agendaItemStart(event, { offsetMinutes: 90, title: 'x', details: '' }).toISOString())
      .toBe('2027-02-11T16:30:00.000Z');
  });
});
