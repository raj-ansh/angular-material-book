// src/ch03/formatting/date-format.ts
const shortDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

/** Not exported: private to this module. */
function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

export function formatShortDate(date: Date): string {
  return shortDate.format(date);
}

export function formatTime24(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const DEFAULT_DURATION_MINUTES = 60;
