// src/app/attendees/sample-attendees.ts
import { Attendee } from './attendee.model';

const FIRST = ['Ana', 'Bo', 'Chen', 'Dee', 'Emil', 'Farah', 'Gus', 'Hana', 'Ivo', 'Jun', 'Kofi', 'Lena'];
const LAST = ['Ruiz', 'Chen', 'Okafor', 'Novak', 'Haddad', 'Kim', 'Silva', 'Berg', 'Mensah', 'Rossi'];
const TEAMS = ['Design', 'Engineering', 'Finance', 'People', 'Sales', 'Support'];

/**
 * Deterministic sample attendees: the same event always gets the same people.
 * Replaced by data from the server in Chapter 18.
 */
export function sampleAttendees(
  eventId: number,
  registered: number,
  startsAt: Date,
  capacity: number,
): Attendee[] {
  const total = registered + (registered >= capacity ? 3 : 0); // full events have a waitlist
  return Array.from({ length: total }, (_, i) => {
    const first = FIRST[(i * 7 + eventId) % FIRST.length];
    const last = LAST[(i * 3 + eventId * 5) % LAST.length];
    return {
      id: eventId * 1000 + i + 1,
      eventId,
      name: `${first} ${last}`,
      email: `${first}.${last}.${i + 1}@example.com`.toLowerCase(),
      team: TEAMS[(i * 5 + Math.floor(i / 4) + eventId) % TEAMS.length],
      registeredAt: new Date(startsAt.getTime() - (total - i) * 6 * 3_600_000),
      status: i < registered ? 'confirmed' : 'waitlist',
    };
  });
}
