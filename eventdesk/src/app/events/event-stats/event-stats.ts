// src/app/events/event-stats/event-stats.ts
import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CategoryLabelPipe } from '../category-label-pipe';
import { EventCategory, EventSummary } from '../event.model';

const CATEGORIES: readonly EventCategory[] = ['workshop', 'talk', 'social', 'training'];

@Component({
  selector: 'app-event-stats',
  imports: [MatIconModule, CategoryLabelPipe],
  templateUrl: './event-stats.html',
  styleUrl: './event-stats.scss',
})
export class EventStats {
  readonly events = input.required<readonly EventSummary[]>();

  protected readonly rows = computed(() =>
    CATEGORIES.map((category) => {
      const inCategory = this.events().filter((e) => e.category === category);
      return {
        category,
        count: inCategory.length,
        seats: inCategory.reduce((sum, e) => sum + e.capacity, 0),
      };
    }),
  );

  protected readonly totalSeats = computed(() =>
    this.rows().reduce((sum, row) => sum + row.seats, 0),
  );
}
