// src/app/core/browser-storage.ts
import { InjectionToken } from '@angular/core';

/**
 * The Web Storage object GreenShelf persists preferences in, or null when
 * storage is unavailable. Tests provide a fake through this token.
 */
export const BROWSER_STORAGE = new InjectionToken<Storage | null>(
  'BROWSER_STORAGE',
  {
    providedIn: 'root',
    factory: () => {
      try {
        return globalThis.localStorage ?? null;
      } catch {
        return null; // Some privacy modes throw on access.
      }
    },
  },
);
