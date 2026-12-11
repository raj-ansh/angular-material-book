// src/ch06/attendee-roster.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-attendee-roster',
  template: `<p class="count">{{ count() }} attendees</p>`,
})
export class AttendeeRoster {
  readonly names = signal<string[]>(['Ana', 'Bo']);
  protected readonly count = computed(() => this.names().length);

  /** Wrong: mutates the existing array, so the signal does not notify. */
  addMutating(name: string): void {
    this.names().push(name);
  }

  /** Right: produces a new array. */
  add(name: string): void {
    this.names.update((current) => [...current, name]);
  }
}
