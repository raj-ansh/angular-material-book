// src/app/core/config.ts
import { InjectionToken } from '@angular/core';

/** Application settings that a deployment may change (Exercise 8-4). */
export interface GreenShelfConfig {
  /** The hour of the day (0–23) at which watering reminders are due. */
  reminderHour: number;
}

export const GREENSHELF_CONFIG = new InjectionToken<GreenShelfConfig>(
  'GREENSHELF_CONFIG',
  { providedIn: 'root', factory: () => ({ reminderHour: 8 }) },
);
