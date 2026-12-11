// src/ch06/draft-saver.ts
import { Component, effect, signal } from '@angular/core';

export const DRAFT_KEY = 'eventdesk.draft-title';

@Component({
  selector: 'app-draft-saver',
  template: `<p>{{ title() }}</p>`,
})
export class DraftSaver {
  readonly title = signal(localStorage.getItem(DRAFT_KEY) ?? '');

  constructor() {
    // Synchronizes a signal with something outside Angular: localStorage.
    effect(() => {
      localStorage.setItem(DRAFT_KEY, this.title());
    });
  }
}
