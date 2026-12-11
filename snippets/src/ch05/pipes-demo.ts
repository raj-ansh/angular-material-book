// src/ch05/pipes-demo.ts
import { AsyncPipe, CurrencyPipe, DatePipe, JsonPipe, UpperCasePipe } from '@angular/common';
import { Component, Pipe, PipeTransform, signal } from '@angular/core';
import { Subject } from 'rxjs';

/** A pure pipe: Angular re-runs it only when its input reference changes. */
@Pipe({ name: 'count' })
export class CountPipe implements PipeTransform {
  transform(items: readonly unknown[]): number {
    return items.length;
  }
}

@Component({
  selector: 'app-pipes-demo',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, JsonPipe, UpperCasePipe, CountPipe],
  template: `
    <p class="date">{{ when | date: 'EEEE, MMMM d' : 'UTC' }}</p>
    <p class="price">{{ fee | currency: 'EUR' }}</p>
    <p class="upper">{{ 'early bird' | uppercase }}</p>
    <p class="json">{{ { seats: 3 } | json }}</p>
    <p class="count">{{ attendees | count }}</p>
    <p class="live">{{ (updates | async) ?? 'waiting' }}</p>
    <p class="renders">Render #{{ renders() }}</p>
  `,
})
export class PipesDemo {
  readonly when = new Date('2027-05-14T10:00:00Z');
  readonly fee = 49.5;
  attendees: string[] = ['Ana', 'Bo'];
  readonly updates = new Subject<string>();
  /** Changing this signal makes Angular re-render the template. */
  readonly renders = signal(1);
}
