// src/ch03/types.spec.ts
import { describeEvent } from './use-modules';
import { categoryIcon, firstPage, parseCapacity, RegistrationCounter, venueLabel } from './types';

describe('chapter 3 snippets', () => {
  it('narrows unions', () => {
    expect(categoryIcon('talk')).toBe('record_voice_over');
  });
  it('pages generically', () => {
    expect(firstPage(['a', 'b', 'c'], 2)).toEqual({ items: ['a', 'b'], total: 3, pageIndex: 0, pageSize: 2 });
  });
  it('handles optional values', () => {
    expect(venueLabel({ name: 'Atrium' })).toBe('Atrium (floor: ground, no contact)');
    expect(venueLabel({ name: 'Room 4B', floor: 4, contact: { email: 'rooms@example.com' } }))
      .toBe('Room 4B (floor: 4, rooms@example.com)');
  });
  it('validates unknown input', () => {
    expect(parseCapacity(25)).toBe(25);
    expect(parseCapacity('30')).toBe(30);
    expect(() => parseCapacity('lots')).toThrowError('Invalid capacity: lots');
  });
  it('limits registrations', () => {
    const counter = new RegistrationCounter(7, 1);
    expect(counter.register(100)).toBe(true);
    expect(counter.register(101)).toBe(false);
    expect(counter.count).toBe(1);
  });
  it('uses imported helpers', () => {
    const text = describeEvent({
      id: 1, title: 'Intro to signals', category: 'talk',
      startsAt: new Date(2027, 2, 4, 9, 5), capacity: 25, registered: 0,
    });
    expect(text).toBe('Intro to signals — Thu, Mar 4 at 09:05');
  });
});
