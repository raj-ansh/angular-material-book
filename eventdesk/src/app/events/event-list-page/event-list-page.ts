// src/app/events/event-list-page/event-list-page.ts
import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { describeHttpError } from '../../api/problem';
import { CLOCK } from '../../core/clock';
import { FavoritesStore } from '../../core/favorites-store';
import { EventCard } from '../event-card/event-card';
import { filterEvents } from '../event-filter';
import { EventStats } from '../event-stats/event-stats';
import { EventCategory } from '../event.model';
import { EventStore } from '../event-store';
import { StartsSoon } from '../starts-soon';

const CATEGORIES: readonly EventCategory[] = ['workshop', 'talk', 'training', 'social'];

/** "talk,social" → ['talk', 'social'], ignoring unknown values. */
export function parseCategories(value: string | undefined): EventCategory[] {
  return (value ?? '')
    .split(',')
    .filter((c): c is EventCategory => CATEGORIES.includes(c as EventCategory));
}

@Component({
  selector: 'app-event-list-page',
  imports: [
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSlideToggleModule,
    EventCard,
    EventStats,
    StartsSoon,
  ],
  templateUrl: './event-list-page.html',
  styleUrl: './event-list-page.scss',
})
export class EventListPage {
  private readonly eventStore = inject(EventStore);
  private readonly favorites = inject(FavoritesStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // Query parameters, bound by withComponentInputBinding(). Absent → undefined.
  readonly q = input<string>();
  readonly starred = input<string>();
  readonly category = input<string>();

  // Filter state starts from the URL and can then be changed by the user.
  protected readonly query = linkedSignal(() => this.q() ?? '');
  protected readonly favoritesOnly = linkedSignal(() => this.starred() === 'true');
  protected readonly categories = linkedSignal(() => parseCategories(this.category()));

  protected readonly events = this.eventStore.events;
  protected readonly loading = this.eventStore.isLoading;
  protected readonly loadError = computed(() => {
    const error = this.eventStore.error();
    return error ? describeHttpError(error) : '';
  });
  protected readonly today = signal(inject(CLOCK)());
  protected readonly status = signal('');

  protected readonly visibleEvents = computed(() =>
    filterEvents(this.events(), {
      query: this.query(),
      favoritesOnly: this.favoritesOnly(),
      favoriteIds: this.favorites.ids(),
      categories: new Set(this.categories()),
    }),
  );

  constructor() {
    // Mirror the filters in the URL so a filtered view can be bookmarked and shared.
    effect(() => {
      const queryParams = {
        q: this.query() || null,
        starred: this.favoritesOnly() ? 'true' : null,
        category: this.categories().join(',') || null,
      };
      void this.router.navigate([], { relativeTo: this.route, queryParams, replaceUrl: true });
    });
  }

  protected reload(): void {
    this.eventStore.reload();
  }

  protected isFavorite(eventId: number): boolean {
    return this.favorites.has(eventId);
  }

  protected setFavorite(eventId: number, favorite: boolean): void {
    this.favorites.set(eventId, favorite);
  }

  protected onRegisterRequested(eventId: number): void {
    const event = this.eventStore.find(eventId);
    this.status.set(event ? `Registration requested for “${event.title}”.` : '');
  }
}
