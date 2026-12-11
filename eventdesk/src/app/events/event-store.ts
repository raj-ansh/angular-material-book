// src/app/events/event-store.ts
import { httpResource } from '@angular/common/http';
import { computed, inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CLOCK } from '../core/clock';
import { EventApi, EVENTS_URL, parseEventList } from './event-api';
import { EventDetail, NewEvent, upcoming } from './event.model';

/** The event list, loaded from the server, and the writes that change it. */
@Service()
export class EventStore {
  private readonly api = inject(EventApi);
  private readonly now = inject(CLOCK);

  /** Sends GET /api/events as soon as the store is created. */
  readonly #list = httpResource(() => EVENTS_URL, { parse: parseEventList, defaultValue: [] });

  /** The events; [] while loading or after an error. Unlike value(), never throws. */
  readonly events = computed(() => (this.#list.hasValue() ? this.#list.value() : []));
  readonly upcomingEvents = computed(() => upcoming(this.events(), this.now()));
  readonly isLoading = this.#list.isLoading;
  readonly error = this.#list.error;

  find(eventId: number): EventDetail | undefined {
    return this.events().find((event) => event.id === eventId);
  }

  /** Loads the list again, for example after an error. */
  reload(): void {
    this.#list.reload();
  }

  /** Creates an event on the server. Rejects with the HttpErrorResponse on failure. */
  async create(newEvent: NewEvent): Promise<EventDetail> {
    const created = await firstValueFrom(this.api.create(newEvent));
    this.#list.reload();
    return created;
  }

  async remove(eventId: number): Promise<void> {
    await firstValueFrom(this.api.delete(eventId));
    this.#list.reload();
  }

  /** Puts a deleted event back, with its old id. */
  async restore(event: EventDetail): Promise<void> {
    await firstValueFrom(this.api.restore(event));
    this.#list.reload();
  }
}
