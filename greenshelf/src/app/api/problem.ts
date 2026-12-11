// src/app/api/problem.ts
import { HttpErrorResponse } from '@angular/common/http';

/** The JSON body GreenShelf's API sends with an error ("problem details", RFC 9457). */
export interface Problem {
  title: string;
  status: number;
  detail?: string;
}

export function isProblem(value: unknown): value is Problem {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Problem).title === 'string' &&
    typeof (value as Problem).status === 'number'
  );
}

/** True for an HTTP error with the given status code. */
export function hasStatus(
  error: unknown,
  status: number,
): error is HttpErrorResponse {
  return error instanceof HttpErrorResponse && error.status === status;
}

/** A message a person can act on, for any error an HTTP call produced. */
export function describeHttpError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Try again.';
  }
  if (error.status === 0) {
    return 'Can’t reach the server. Check your connection and try again.';
  }
  if (isProblem(error.error) && error.error.detail) {
    return error.error.detail; // The server wrote it for people: use it.
  }
  if (error.status === 404) {
    return 'That item no longer exists.';
  }
  if (error.status >= 500) {
    return 'The server had a problem. Try again in a moment.';
  }
  return 'The request failed. Try again.';
}
