// src/ch05/quick-note.ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-quick-note',
  imports: [FormsModule],
  template: `
    <label for="note">Note</label>
    <input
      id="note"
      #noteInput
      [(ngModel)]="draft"
      (keydown.enter)="save()"
      (keydown.escape)="draft.set('')"
    />
    @let length = draft().length;
    <p class="counter">{{ length }} / 80</p>
    <button type="button" (click)="save(); noteInput.focus()">Save</button>
    <p class="saved">{{ saved() }}</p>
    <p class="last-key">{{ lastKey() }}</p>
    <input class="keys" (keyup)="onKey($event)" />
  `,
})
export class QuickNote {
  readonly draft = signal('');
  readonly saved = signal('');
  readonly lastKey = signal('');

  save(): void {
    this.saved.set(this.draft().trim());
    this.draft.set('');
  }

  onKey(event: KeyboardEvent): void {
    this.lastKey.set(event.key);
  }
}
