// src/app/plants/unique-name.ts — Exercise 18-3
import { HttpContext } from '@angular/common/http';
import { SchemaPath, validateHttp } from '@angular/forms/signals';
import { BACKGROUND_REQUEST } from '../api/http-activity';
import { PlantDraft } from './plant-draft';
import { PlantDto, PLANTS_URL } from './plant-api';

export const DUPLICATE_NAME_MESSAGE =
  'Another plant in this location already has that name.';

/**
 * Asks the server whether the name is taken in the chosen location,
 * 300 ms after typing stops.
 */
export function validateUniqueName(
  name: SchemaPath<string>,
  location: SchemaPath<PlantDraft['location']>,
): void {
  validateHttp<string, PlantDto[]>(name, {
    request: ({ value, valueOf }) => {
      const wanted = value().trim();
      const where = valueOf(location);
      return wanted.length < 2 || where === null
        ? undefined
        : {
            url: PLANTS_URL,
            params: { name: wanted, location: where },
            context: new HttpContext().set(BACKGROUND_REQUEST, true),
          };
    },
    debounce: 300,
    onSuccess: (matches) =>
      matches.length
        ? { kind: 'duplicateName', message: DUPLICATE_NAME_MESSAGE }
        : undefined,
    onError: () => undefined, // the server checks again on save
  });
}
