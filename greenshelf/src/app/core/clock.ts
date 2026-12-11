// src/app/core/clock.ts
import { InjectionToken } from '@angular/core';

/** Returns the current time. Inject it instead of calling `new Date()`. */
export const CLOCK = new InjectionToken<() => Date>('CLOCK', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
