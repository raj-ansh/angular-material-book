// src/app/attendees/attendee.model.spec.ts
import { Attendee, queryAttendees } from './attendee.model';
import { sampleAttendees } from './sample-attendees';

const people = (names: [string, string][]): Attendee[] =>
  names.map(([name, team], i) => ({
    id: i + 1,
    eventId: 1,
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    team,
    registeredAt: new Date(2027, 0, i + 1),
    status: 'confirmed',
  }));

const all = people([
  ['Dee Novak', 'Sales'],
  ['Ana Ruiz', 'Design'],
  ['Chen Kim', 'Design'],
  ['Bo Silva', 'Support'],
]);
const noSort = { active: '', direction: '' } as const;

describe('queryAttendees', () => {
  it('filters on name, email and team, ignoring case', () => {
    const page = queryAttendees(all, {
      filter: 'DESIGN', sort: noSort, pageIndex: 0, pageSize: 10,
    });
    const names = page.rows.map((a) => a.name);
    expect(names).toEqual(['Ana Ruiz', 'Chen Kim']);
    expect(page.total).toBe(2);
  });

  it('sorts in both directions with a stable tie-breaker', () => {
    const asc = queryAttendees(all, {
      filter: '',
      sort: { active: 'team', direction: 'asc' },
      pageIndex: 0,
      pageSize: 10,
    });
    expect(asc.rows.map((a) => a.id)).toEqual([2, 3, 1, 4]); // Design(2,3) Sales Support
    const desc = queryAttendees(all, {
      filter: '',
      sort: { active: 'name', direction: 'desc' },
      pageIndex: 0,
      pageSize: 10,
    });
    expect(desc.rows[0].name).toBe('Dee Novak');
  });

  it('pages the result and reports the total', () => {
    const page = queryAttendees(all, { filter: '', sort: noSort, pageIndex: 1, pageSize: 3 });
    expect(page.rows.map((a) => a.id)).toEqual([4]);
    expect(page.total).toBe(4);
  });

  it('does not change the input array', () => {
    const copy = [...all];
    queryAttendees(all, { filter: '', sort: { active: 'name', direction: 'asc' }, pageIndex: 0, pageSize: 10 });
    expect(all).toEqual(copy);
  });
});

describe('sampleAttendees', () => {
  it('is deterministic and adds a waitlist to full events', () => {
    const a = sampleAttendees(2, 120, new Date('2027-03-04T09:30:00Z'), 120);
    const b = sampleAttendees(2, 120, new Date('2027-03-04T09:30:00Z'), 120);
    expect(a).toEqual(b);
    expect(a).toHaveLength(123);
    expect(a.filter((x) => x.status === 'waitlist')).toHaveLength(3);
  });
});
