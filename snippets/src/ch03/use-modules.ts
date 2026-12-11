// src/ch03/use-modules.ts
import { formatShortDate, formatTime24 as clock } from './formatting/date-format';
import * as formatting from './formatting';
import type { EventSummary } from './types';

export function describeEvent(event: EventSummary): string {
  return `${event.title} — ${formatShortDate(event.startsAt)} at ${clock(event.startsAt)}`;
}

export const defaultDuration = formatting.DEFAULT_DURATION_MINUTES;
