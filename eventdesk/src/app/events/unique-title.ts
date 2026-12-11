// src/app/events/unique-title.ts
import { HttpContext } from '@angular/common/http';
import { SchemaPath, validateHttp } from '@angular/forms/signals';
import { BACKGROUND_REQUEST } from '../api/http-activity';
import { EventDto, EVENTS_URL } from './event-api';

export const DUPLICATE_TITLE_MESSAGE = 'An event with this title already exists.';

/**
 * Asks the server whether another event already uses the title, 400 ms after
 * the user stops typing. Must be used in a form created in an injection
 * context, because validateHttp creates an httpResource.
 */
export function validateUniqueTitle(title: SchemaPath<string>): void {
  validateHttp<string, EventDto[]>(title, {
    request: ({ value }) => {
      const wanted = value().trim();
      return wanted.length < 4 // Shorter titles already fail minLength.
        ? undefined
        : {
            url: EVENTS_URL,
            params: { title: wanted },
            context: new HttpContext().set(BACKGROUND_REQUEST, true),
          };
    },
    debounce: 400,
    onSuccess: (matches) =>
      matches.length ? { kind: 'duplicateTitle', message: DUPLICATE_TITLE_MESSAGE } : undefined,
    // If the check itself fails, say nothing: the server checks again on save.
    onError: () => undefined,
  });
}
