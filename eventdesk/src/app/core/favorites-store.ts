// src/app/core/favorites-store.ts
import { computed, effect, inject, Service, signal } from '@angular/core';
import { BROWSER_STORAGE } from './browser-storage';

const FAVORITES_KEY = 'eventdesk.favorites';

/** The user's starred events, shared by every screen and kept in storage. */
@Service()
export class FavoritesStore {
  private readonly storage = inject(BROWSER_STORAGE);

  readonly #ids = signal<ReadonlySet<number>>(this.read());

  /** Read-only view of the starred event ids. */
  readonly ids = this.#ids.asReadonly();
  readonly count = computed(() => this.#ids().size);

  constructor() {
    effect(() => this.write([...this.#ids()]));
  }

  has(eventId: number): boolean {
    return this.#ids().has(eventId);
  }

  set(eventId: number, favorite: boolean): void {
    this.#ids.update((current) => {
      const next = new Set(current);
      if (favorite) {
        next.add(eventId);
      } else {
        next.delete(eventId);
      }
      return next;
    });
  }

  toggle(eventId: number): void {
    this.set(eventId, !this.has(eventId));
  }

  private read(): ReadonlySet<number> {
    try {
      const parsed: unknown = JSON.parse(this.storage?.getItem(FAVORITES_KEY) ?? '[]');
      return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : []);
    } catch {
      return new Set();
    }
  }

  private write(ids: number[]): void {
    try {
      this.storage?.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch {
      // Quota exceeded or storage disabled: keep working in memory.
    }
  }
}
