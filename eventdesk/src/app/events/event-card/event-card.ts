// src/app/events/event-card/event-card.ts
import { DatePipe, PercentPipe } from '@angular/common';
import { booleanAttribute, Component, computed, input, model, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CategoryLabelPipe } from '../category-label-pipe';
import { availabilityLabel, EventSummary, isFull } from '../event.model';

@Component({
  selector: 'app-event-card',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    DatePipe,
    PercentPipe,
    CategoryLabelPipe,
  ],
  templateUrl: './event-card.html',
  styleUrl: './event-card.scss',
  host: { '[class.compact]': 'compact()' },
})
export class EventCard {
  /** The event to display. Required: the card is meaningless without it. */
  readonly event = input.required<EventSummary>();

  /** A denser layout for sidebars. `<app-event-card compact>` works. */
  readonly compact = input(false, { transform: booleanAttribute });

  /** Whether the user has starred this event. Supports [(favorite)]. */
  readonly favorite = model(false);

  /** Emits the event id when the user asks to register. */
  readonly registerRequested = output<number>();

  protected readonly availability = computed(() => availabilityLabel(this.event()));
  protected readonly full = computed(() => isFull(this.event()));
  protected readonly percentTaken = computed(() =>
    Math.min(100, Math.round((this.event().registered / this.event().capacity) * 100)),
  );
  protected readonly categoryClass = computed(() => `category-${this.event().category}`);

  protected toggleFavorite(): void {
    this.favorite.update((value) => !value);
  }

  protected requestRegistration(): void {
    this.registerRequested.emit(this.event().id);
  }
}
