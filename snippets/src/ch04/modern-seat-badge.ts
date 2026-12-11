// src/ch04/modern-seat-badge.ts — the same component with signal-based APIs
import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-seat-badge',
  template: `<button type="button" (click)="selected.emit(seats())">{{ label() }}</button>`,
})
export class SeatBadge {
  readonly seats = input.required<number>();
  // eslint-disable-next-line @angular-eslint/no-input-rename -- aliasing demo
  readonly size = input<'small' | 'large'>('small', { alias: 'badge-size' });
  readonly selected = output<number>();

  protected readonly label = computed(() => `${this.seats()} seats`);
}
