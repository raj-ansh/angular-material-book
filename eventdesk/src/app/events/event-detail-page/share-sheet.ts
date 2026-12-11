// src/app/events/event-detail-page/share-sheet.ts
import { Clipboard } from '@angular/cdk/clipboard';
import { Component, inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ShareSheetData {
  title: string;
  url: string;
}

/** What the user did in the sheet, reported to whoever opened it. */
export type ShareResult = 'copied' | 'copy-failed' | 'emailed' | undefined;

@Component({
  selector: 'app-share-sheet',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <h2 class="sheet-title">Share “{{ data.title }}”</h2>
    <div class="actions">
      <button matButton type="button" (click)="copyLink()">
        <mat-icon>link</mat-icon>
        Copy link
      </button>
      <a matButton [href]="mailto" (click)="sheet.dismiss('emailed')">
        <mat-icon>mail</mat-icon>
        Email a colleague
      </a>
    </div>
  `,
  styles: `
    .sheet-title { font: var(--mat-sys-title-medium); margin: 8px 0 12px; }
    .actions { display: grid; justify-items: start; gap: 4px; padding-bottom: 8px; }
  `,
})
export class ShareSheet {
  protected readonly data = inject<ShareSheetData>(MAT_BOTTOM_SHEET_DATA);
  protected readonly sheet = inject<MatBottomSheetRef<ShareSheet, ShareResult>>(MatBottomSheetRef);
  private readonly clipboard = inject(Clipboard);

  protected readonly mailto = `mailto:?subject=${encodeURIComponent(this.data.title)}&body=${encodeURIComponent(this.data.url)}`;

  protected copyLink(): void {
    this.sheet.dismiss(this.clipboard.copy(this.data.url) ? 'copied' : 'copy-failed');
  }
}
