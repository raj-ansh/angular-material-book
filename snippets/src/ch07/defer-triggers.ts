// src/ch07/defer-triggers.ts
import { Component, signal } from '@angular/core';
import { HeavyChart } from './heavy-chart';

@Component({
  selector: 'app-defer-triggers',
  imports: [HeavyChart],
  template: `
    @defer (on viewport) {
      <app-heavy-chart label="viewport" />
    } @placeholder (minimum 300ms) {
      <p>Chart appears when scrolled into view.</p>
    }

    @defer (on interaction(showButton)) {
      <app-heavy-chart label="interaction" />
    } @placeholder {
      <p>Press the button to load the chart.</p>
    }
    <button #showButton type="button">Show chart</button>

    @defer (when ready()) {
      <app-heavy-chart label="when" />
    } @loading (after 100ms; minimum 500ms) {
      <p>Loading…</p>
    } @error {
      <p>The chart could not be loaded.</p>
    }

    @defer (on timer(2s); prefetch on idle) {
      <app-heavy-chart label="timer" />
    }
  `,
})
export class DeferTriggers {
  readonly ready = signal(false);
}
