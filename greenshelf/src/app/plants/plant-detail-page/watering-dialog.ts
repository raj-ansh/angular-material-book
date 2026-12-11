// src/app/plants/plant-detail-page/watering-dialog.ts — Exercise 17-3
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface WateringDialogData {
  plantName: string;
  today: Date;
}

export interface WateringEntry {
  wateredAt: Date;
  amountMl: number;
}

/** Records a watering. Closes with the entry, or undefined if canceled. */
@Component({
  selector: 'app-watering-dialog',
  imports: [
    FormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>Water {{ data.plantName }}</h2>
    <mat-dialog-content class="fields">
      <mat-form-field>
        <mat-label>Date</mat-label>
        <input
          matInput
          name="date"
          [matDatepicker]="picker"
          [max]="data.today"
          [ngModel]="date()"
          (ngModelChange)="date.set($event)"
        />
        <mat-datepicker-toggle matIconSuffix [for]="picker" />
        <mat-datepicker #picker />
      </mat-form-field>
      <mat-form-field>
        <mat-label>Amount</mat-label>
        <input
          matInput
          type="number"
          min="1"
          name="amount"
          [ngModel]="amount()"
          (ngModelChange)="amount.set($event)"
        />
        <span matTextSuffix>ml</span>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancel</button>
      <button
        matButton="filled"
        type="button"
        [disabled]="!valid()"
        (click)="save()"
      >
        Record watering
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .fields {
      display: grid;
      gap: 8px;
      padding-top: 8px;
    }
  `,
})
export class WateringDialog {
  protected readonly data = inject<WateringDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject(
    MatDialogRef<WateringDialog, WateringEntry>,
  );
  protected readonly date = signal<Date | null>(this.data.today);
  protected readonly amount = signal(250);

  protected valid(): boolean {
    const date = this.date();
    return !!date && date <= this.data.today && this.amount() > 0;
  }

  protected save(): void {
    this.ref.close({
      wateredAt: this.date()!,
      amountMl: this.amount(),
    });
  }
}
