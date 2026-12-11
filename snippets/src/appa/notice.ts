// src/appa/notice.ts — enter and leave animations without
// @angular/animations: CSS classes that Angular adds and removes
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-notice',
  template: `
    <button type="button" (click)="shown.update((s) => !s)">
      Toggle notice
    </button>
    @if (shown()) {
      <p
        class="notice"
        animate.enter="fade-in"
        animate.leave="fade-out"
      >
        Watering day!
      </p>
    }
  `,
  styles: `
    .fade-in { animation: fade 150ms ease-out; }
    .fade-out { animation: fade 150ms ease-in reverse; }
    @keyframes fade { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .fade-in, .fade-out { animation: none; }
    }
  `,
})
export class Notice {
  protected readonly shown = signal(false);
}
