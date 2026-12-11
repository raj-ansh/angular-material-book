// src/ch20/search-panel.ts — a full-screen panel that keeps focus in
import { A11yModule } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/**
 * The panel covers the whole page, so it behaves like a modal dialog:
 * cdkTrapFocus keeps Tab inside it, and cdkTrapFocusAutoCapture moves
 * focus in when it opens and back to the "Search" button when it
 * closes.
 */
@Component({
  selector: 'app-search-panel',
  imports: [
    A11yModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <button matButton type="button" (click)="open.set(true)">
      Search
    </button>
    @if (open()) {
      <div
        class="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        animate.enter="panel-enter"
        (keydown.escape)="open.set(false)"
      >
        <h2 id="search-title">Search EventDesk</h2>
        <mat-form-field>
          <mat-label>Events, rooms or people</mat-label>
          <input matInput type="search" cdkFocusInitial />
        </mat-form-field>
        <button matButton type="button" (click)="open.set(false)">
          Close
        </button>
      </div>
    }
  `,
  styleUrl: './search-panel.scss',
})
export class SearchPanel {
  protected readonly open = signal(false);
}
