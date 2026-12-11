// src/app/events/category-label-pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
import { EventCategory } from './event.model';

const LABELS: Record<EventCategory, string> = {
  workshop: 'Workshop',
  talk: 'Talk',
  social: 'Social',
  training: 'Training',
};

/** Turns a category key such as 'workshop' into display text. */
@Pipe({ name: 'categoryLabel' })
export class CategoryLabelPipe implements PipeTransform {
  transform(category: EventCategory, style: 'short' | 'long' = 'short'): string {
    const label = LABELS[category];
    return style === 'long' ? `${label} session` : label;
  }
}
