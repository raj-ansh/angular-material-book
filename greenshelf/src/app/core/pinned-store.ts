// src/app/core/pinned-store.ts
import {
  computed,
  effect,
  inject,
  Service,
  signal,
} from '@angular/core';
import { BROWSER_STORAGE } from './browser-storage';

const PINNED_KEY = 'greenshelf.pinned';

/**
 * Pinned plants (Exercises 6-1, 6-2, 8-1, 8-2): a read-only set of ids,
 * updated immutably and saved to storage by an effect.
 */
@Service()
export class PinnedStore {
  private readonly storage = inject(BROWSER_STORAGE);

  readonly #ids = signal<ReadonlySet<number>>(this.read());
  readonly ids = this.#ids.asReadonly();
  readonly count = computed(() => this.#ids().size);

  constructor() {
    effect(() => this.write([...this.#ids()]));
  }

  has(plantId: number): boolean {
    return this.#ids().has(plantId);
  }

  set(plantId: number, pinned: boolean): void {
    this.#ids.update((current) => {
      const next = new Set(current);
      if (pinned) {
        next.add(plantId);
      } else {
        next.delete(plantId);
      }
      return next;
    });
  }

  /** Reads saved ids, ignoring anything that isn't a list of ids. */
  private read(): ReadonlySet<number> {
    try {
      const raw = this.storage?.getItem(PINNED_KEY) ?? '[]';
      const parsed: unknown = JSON.parse(raw);
      return new Set(
        Array.isArray(parsed)
          ? parsed.filter((id) => Number.isInteger(id))
          : [],
      );
    } catch {
      return new Set(); // corrupted JSON or storage that throws
    }
  }

  private write(ids: number[]): void {
    try {
      this.storage?.setItem(PINNED_KEY, JSON.stringify(ids));
    } catch {
      // Quota exceeded or storage disabled: keep working in memory.
    }
  }
}
