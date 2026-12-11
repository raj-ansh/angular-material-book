// src/ch06/live-count.ts
import { Component, computed, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, Subject } from 'rxjs';

@Component({
  selector: 'app-live-count',
  template: `<p class="live">{{ registrations() }} registered</p>`,
})
export class LiveCount {
  /** Stands in for a stream of server pushes. */
  readonly feed = new Subject<number>();

  /** Observable → signal. Subscribes now, unsubscribes on destroy. */
  readonly registrations = toSignal(this.feed, { initialValue: 0 });

  readonly threshold = signal(10);
  readonly overThreshold = computed(() => this.registrations() > this.threshold());

  /** Signal → Observable, for code that expects RxJS. */
  readonly threshold$ = toObservable(this.threshold).pipe(map((t) => `alert at ${t}`));
}
