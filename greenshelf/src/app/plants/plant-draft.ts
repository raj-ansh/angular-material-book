// src/app/plants/plant-draft.ts — Exercises 11-2, 12-1, 12-2
import {
  maxDate,
  maxLength,
  max,
  min,
  minLength,
  required,
  schema,
} from '@angular/forms/signals';
import {
  isOutdoor,
  NewPlant,
  PlantLocation,
  startOfDay,
} from './plant.model';

export interface PlantDraft {
  name: string;
  species: string;
  location: PlantLocation | null;
  waterEveryDays: number | null;
  lastWateredAt: Date | null;
  reminderTime: Date | null;
  potDiameterCm: number;
  notes: string;
  tags: string[];
}

export const NAME_MAX = 40;

export function emptyDraft(today: Date): PlantDraft {
  return {
    name: '',
    species: '',
    location: null,
    waterEveryDays: 7,
    lastWateredAt: startOfDay(today),
    reminderTime: null,
    potDiameterCm: 12,
    notes: '',
    tags: [],
  };
}

export const plantDraftSchema = schema<PlantDraft>((draft) => {
  required(draft.name, { message: 'Enter a name.' });
  minLength(draft.name, 2, { message: 'Use at least 2 characters.' });
  maxLength(draft.name, NAME_MAX, {
    message: `Use at most ${NAME_MAX} characters.`,
  });
  required(draft.location, { message: 'Choose a location.' });
  required(draft.waterEveryDays, {
    message: 'Enter a watering interval.',
  });
  min(draft.waterEveryDays, 1, { message: 'At least every day.' });
  max(draft.waterEveryDays, 60, { message: 'At most every 60 days.' });
  required(draft.notes, {
    message: 'Outdoor plants need care notes (frost, shade, pots).',
    when: ({ valueOf }) => {
      const location = valueOf(draft.location);
      return location !== null && isOutdoor(location);
    },
  });
  required(draft.lastWateredAt, {
    message: 'Enter the last watering date.',
  });
});

/** "Last watered" may not be in the future (Exercise 12-1). */
export function wateringDateSchema(today: Date) {
  return schema<PlantDraft>((draft) => {
    maxDate(draft.lastWateredAt, startOfDay(today), {
      message: 'Choose today or an earlier date.',
    });
  });
}

function timeText(time: Date | null): string | undefined {
  if (!time) return undefined;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(time.getHours())}:${pad(time.getMinutes())}`;
}

export function toNewPlant(draft: PlantDraft): NewPlant {
  if (
    draft.location === null ||
    draft.waterEveryDays === null ||
    draft.lastWateredAt === null
  ) {
    throw new Error('toNewPlant called with an incomplete draft');
  }
  return {
    name: draft.name.trim(),
    species: draft.species.trim(),
    location: draft.location,
    waterEveryDays: draft.waterEveryDays,
    lastWateredAt: draft.lastWateredAt,
    notes: draft.notes.trim(),
    tags: [...draft.tags],
    potDiameterCm: draft.potDiameterCm,
    reminderTime: timeText(draft.reminderTime),
  };
}
