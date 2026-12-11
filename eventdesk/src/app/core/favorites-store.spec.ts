// src/app/core/favorites-store.spec.ts
import { TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from './browser-storage';
import { FavoritesStore } from './favorites-store';

/** A minimal in-memory Storage for tests. */
class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  clear() { this.data.clear(); }
  getItem(key: string) { return this.data.get(key) ?? null; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  removeItem(key: string) { this.data.delete(key); }
  setItem(key: string, value: string) { this.data.set(key, value); }
}

describe('FavoritesStore', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage(); // a tiny in-memory Storage
    TestBed.configureTestingModule({
      providers: [{ provide: BROWSER_STORAGE, useValue: storage }],
    });
  });

  it('starts from what is saved', () => {
    storage.setItem('eventdesk.favorites', '[4, 9]');
    const store = TestBed.inject(FavoritesStore);
    expect(store.count()).toBe(2);
    expect(store.has(9)).toBe(true);
  });

  it('toggles favorites and saves them', () => {
    const store = TestBed.inject(FavoritesStore);
    store.toggle(5);
    store.toggle(6);
    store.toggle(5);
    TestBed.tick();
    expect([...store.ids()]).toEqual([6]);
    expect(storage.getItem('eventdesk.favorites')).toBe('[6]');
  });

  it('works without storage', () => {
    TestBed.overrideProvider(BROWSER_STORAGE, { useValue: null });
    const store = TestBed.inject(FavoritesStore);
    store.set(1, true);
    TestBed.tick();
    expect(store.count()).toBe(1);
  });

  it('keeps working when saving fails', () => {
    storage.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
    const store = TestBed.inject(FavoritesStore);
    store.set(2, true);
    expect(() => TestBed.tick()).not.toThrow();
    expect(store.has(2)).toBe(true);
  });
});
