// src/appd/tick-clock.ts — Exercise 4-6
import { Component, DestroyRef, inject, signal } from '@angular/core';

/** Shows the time, updated every second, until it is destroyed. */
@Component({
  selector: 'app-tick-clock',
  template: `<time>{{ now().toLocaleTimeString() }}</time>`,
})
export class TickClock {
  protected readonly now = signal(new Date());

  constructor() {
    const id = setInterval(() => this.now.set(new Date()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
