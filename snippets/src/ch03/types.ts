// src/ch03/types.ts
export type EventCategory = 'workshop' | 'talk' | 'social' | 'training';

export interface EventSummary {
  readonly id: number;
  title: string;
  category: EventCategory;
  startsAt: Date;
  capacity: number;
  registered: number;
}

// Narrowing a union with a switch
export function categoryIcon(category: EventCategory): string {
  switch (category) {
    case 'workshop':
      return 'construction';
    case 'talk':
      return 'record_voice_over';
    case 'social':
      return 'celebration';
    case 'training':
      return 'school';
  }
}

// Generics: one type that works for any kind of item
export interface Page<T> {
  items: T[];
  total: number;
  pageIndex: number;
  pageSize: number;
}

export function firstPage<T>(all: readonly T[], pageSize: number): Page<T> {
  return { items: all.slice(0, pageSize), total: all.length, pageIndex: 0, pageSize };
}

// Optional properties, optional chaining and nullish coalescing
export interface Venue {
  name: string;
  floor?: number;
  contact?: { email: string };
}

export function venueLabel(venue: Venue): string {
  const floor = venue.floor ?? 'ground';
  const email = venue.contact?.email ?? 'no contact';
  return `${venue.name} (floor: ${floor}, ${email})`;
}

// unknown forces a check before use
export function parseCapacity(input: unknown): number {
  if (typeof input === 'number' && Number.isInteger(input) && input > 0) {
    return input;
  }
  if (typeof input === 'string' && /^\d+$/.test(input)) {
    return Number(input);
  }
  throw new Error(`Invalid capacity: ${String(input)}`);
}

// Classes: access modifiers, readonly, constructor parameter properties
export class RegistrationCounter {
  #history: number[] = [];

  constructor(
    readonly eventId: number,
    private readonly capacity: number,
  ) {}

  get count(): number {
    return this.#history.length;
  }

  register(attendeeId: number): boolean {
    if (this.count >= this.capacity) {
      return false;
    }
    this.#history.push(attendeeId);
    return true;
  }
}
