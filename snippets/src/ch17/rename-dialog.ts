// src/ch17/rename-dialog.ts — a dialog that returns a value, plus other feedback components
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-rename-dialog',
  imports: [FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Rename room</h2>
    <mat-dialog-content>
      <mat-form-field>
        <mat-label>Name</mat-label>
        <input matInput [(ngModel)]="name" (keydown.enter)="save()" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancel</button>
      <button matButton="filled" type="button" [disabled]="!name().trim()" (click)="save()">Save</button>
    </mat-dialog-actions>
  `,
})
export class RenameDialog {
  private readonly ref = inject<MatDialogRef<RenameDialog, string>>(MatDialogRef);
  readonly name = signal(inject<{ name: string }>(MAT_DIALOG_DATA).name);

  save(): void {
    if (this.name().trim()) {
      this.ref.close(this.name().trim());
    }
  }
}

@Component({
  selector: 'app-feedback-demo',
  imports: [MatBadgeModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <p class="room">{{ room() }}</p>
    <button matButton type="button" (click)="rename()">Rename</button>

    <button
      matIconButton
      type="button"
      aria-label="Notifications"
      matTooltip="3 unread notifications"
      [matBadge]="3"
      matBadgeDescription="3 unread notifications"
    >
      <mat-icon>notifications</mat-icon>
    </button>

    @if (saving()) {
      <mat-spinner diameter="24" aria-label="Saving" />
    }
  `,
})
export class FeedbackDemo {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly room = signal('Room 2A');
  readonly saving = signal(false);

  rename(): void {
    this.dialog
      .open<RenameDialog, { name: string }, string>(RenameDialog, { data: { name: this.room() } })
      .afterClosed()
      .subscribe((name) => {
        if (name) {
          this.room.set(name);
          this.snackBar.open(`Renamed to ${name}.`);
        }
      });
  }
}
