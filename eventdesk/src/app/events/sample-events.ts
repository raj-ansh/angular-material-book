// src/app/events/sample-events.ts
import { EventDetail } from './event.model';

/** In-memory data used until EventDesk talks to a server (Chapter 18). */
export const SAMPLE_EVENTS: readonly EventDetail[] = [
  {
    id: 1,
    title: 'Accessible forms in practice',
    category: 'workshop',
    startsAt: new Date('2027-02-11T15:00:00Z'),
    venue: 'Room 4B',
    capacity: 40,
    registered: 31,
    tags: ['accessibility', 'forms'],
    description:
      'A hands-on workshop: audit a real form with a screen reader, then fix labels, errors and focus.',
    organizerEmail: 'ana@example.com',
    durationMinutes: 120,
    agenda: [
      {
        offsetMinutes: 0,
        title: 'Why forms fail',
        speaker: 'Ana Ruiz',
        details: 'Common barriers, shown with recordings from real usability sessions.',
      },
      {
        offsetMinutes: 30,
        title: 'Audit with a screen reader',
        details: 'Work in pairs to audit the sample registration form.',
      },
      {
        offsetMinutes: 90,
        title: 'Fix and retest',
        speaker: 'Bo Chen',
        details: 'Apply label, error and focus fixes, then repeat the audit.',
      },
    ],
  },
  {
    id: 2,
    title: 'Intro to signals',
    category: 'talk',
    startsAt: new Date('2027-03-04T09:30:00Z'),
    venue: 'Auditorium',
    capacity: 120,
    registered: 120,
    tags: ['angular'],
    description: 'What signals are, why Angular adopted them, and how they change everyday code.',
    organizerEmail: 'bo@example.com',
    durationMinutes: 45,
  },
  {
    id: 3,
    title: 'Spring team picnic',
    category: 'social',
    startsAt: new Date('2027-04-22T11:00:00Z'),
    venue: 'Riverside Park',
    capacity: 80,
    registered: 12,
    tags: ['outdoors', 'family'],
    description: 'Food, games and a short walk along the river. Families welcome.',
    organizerEmail: 'chen@example.com',
    durationMinutes: 180,
  },
];
