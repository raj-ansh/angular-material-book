// src/ch04/legacy-seat-badge.ts — decorator-based inputs and outputs (older style)
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-legacy-seat-badge',
  template: `<button type="button" (click)="selected.emit(seats)">{{ label }}</button>`,
})
export class LegacySeatBadge implements OnChanges {
  @Input({ required: true }) seats = 0;
  // eslint-disable-next-line @angular-eslint/no-input-rename -- aliasing demo
  @Input('badge-size') size: 'small' | 'large' = 'small';
  @Output() selected = new EventEmitter<number>();

  protected label = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['seats']) {
      this.label = `${this.seats} seats`;
    }
  }
}
