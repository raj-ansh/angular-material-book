// src/ch12/locale-dates.ts — dates in the user's locale
import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-locale-dates',
  imports: [DatePipe, MatDatepickerModule, MatFormFieldModule, MatInputModule],
  template: `
    <p class="pipe">{{ day() | date: 'fullDate' }}</p>
    <mat-form-field>
      <mat-label>Day</mat-label>
      <input matInput [matDatepicker]="picker" [value]="day()" />
      <mat-datepicker #picker />
    </mat-form-field>
  `,
})
export class LocaleDates {
  readonly day = signal(new Date(2027, 4, 3));
}
