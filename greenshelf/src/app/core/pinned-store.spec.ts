// src/app/core/pinned-store.spec.ts — Exercises 6-1, 6-2, 8-2
import { TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from './browser-storage';
import { PinnedStore } from './pinned-store';

function storeWith(
  saved: string | null,
  storage: Partial<Storage> | null = {},
) {
  const writes: string[] = [];
  TestBed.configureTestingModule({
    providers: [
      {
        provide: BROWSER_STORAGE,
        useValue: storage && {
          getItem: () => saved,
          setItem: (_key: string, value: string) => writes.push(value),
          ...storage,
        },
      },
    ],
  });
  return { store: TestBed.inject(PinnedStore), writes };
}

describe('PinnedStore', () => {
  it('pins and unpins, and saves the ids', () => {
    const { store, writes } = storeWith(null);
    store.set(3, true);
    store.set(5, true);
    store.set(3, false);
    TestBed.tick(); // run the saving effect
    expect(store.count()).toBe(1);
    expect(store.has(5)).toBe(true);
    expect(writes.at(-1)).toBe('[5]');
  });

  it('replaces the set rather than mutating it', () => {
    const { store } = storeWith(null);
    const before = store.ids();
    store.set(1, true);
    expect(store.ids()).not.toBe(before);
    expect(before.size).toBe(0);
  });

  it('ignores corrupted or unexpected saved data', () => {
    expect(storeWith('not json').store.count()).toBe(0);
    TestBed.resetTestingModule();
    expect(storeWith('[1, "2", 3.5, 4]').store.ids()).toEqual(
      new Set([1, 4]),
    );
  });

  it('keeps working when storage throws', () => {
    const { store } = storeWith('[]', {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });
    store.set(2, true);
    expect(() => TestBed.tick()).not.toThrow();
    expect(store.has(2)).toBe(true);
  });

  it('works without storage at all', () => {
    const { store } = storeWith(null, null);
    store.set(4, true);
    expect(() => TestBed.tick()).not.toThrow();
    expect(store.count()).toBe(1);
  });
});
