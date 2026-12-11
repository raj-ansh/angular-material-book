// src/ch12/date-range.ts — choosing a range of dates and values
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSliderModule } from '@angular/material/slider';

interface ReportFilter {
  from: Date | null;
  to: Date | null;
  minSeats: number;
  maxSeats: number;
}

@Component({
  selector: 'app-date-range',
  imports: [FormField, MatDatepickerModule, MatFormFieldModule, MatSliderModule],
  template: `
    <mat-form-field>
      <mat-label>Reporting period</mat-label>
      <mat-date-range-input [rangePicker]="range">
        <input matStartDate placeholder="Start" class="from" [formField]="filter.from" />
        <input matEndDate placeholder="End" class="to" [formField]="filter.to" />
      </mat-date-range-input>
      <mat-datepicker-toggle matIconSuffix [for]="range" />
      <mat-date-range-picker #range />
    </mat-form-field>

    <p id="seats-label">Capacity between {{ model().minSeats }} and {{ model().maxSeats }}</p>
    <mat-slider min="0" max="500" step="10">
      <input matSliderStartThumb aria-labelledby="seats-label" [formField]="filter.minSeats" />
      <input matSliderEndThumb aria-labelledby="seats-label" [formField]="filter.maxSeats" />
    </mat-slider>
  `,
})
export class DateRange {
  readonly model = signal<ReportFilter>({ from: null, to: null, minSeats: 20, maxSeats: 200 });
  readonly filter = form(this.model);
}
