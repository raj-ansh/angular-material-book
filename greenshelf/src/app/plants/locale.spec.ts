// src/app/plants/locale.spec.ts — Exercise 12-5: day-first dates
import { Component, signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { MatInputModule } from '@angular/material/input';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { enGB } from 'date-fns/locale';

@Component({
  imports: [FormsModule, MatDatepickerModule, MatInputModule],
  template: `
    <input
      aria-label="Last watered"
      [matDatepicker]="picker"
      [(ngModel)]="date"
    />
    <mat-datepicker #picker />
  `,
})
class DateHost {
  readonly date = signal<Date | null>(null);
}

async function typeDate(text: string) {
  const fixture = TestBed.createComponent(DateHost);
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const input = await loader.getHarness(MatDatepickerInputHarness);
  await input.setValue(text);
  await fixture.whenStable();
  return fixture.componentInstance.date()?.toDateString();
}

describe('date parsing in en-GB', () => {
  it('the native adapter reads typed dates month first', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideNativeDateAdapter(),
        { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
      ],
    });
    expect(await typeDate('03/05/2027')).toBe('Fri Mar 05 2027');
  });

  it('the date-fns adapter with enGB reads day first', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideDateFnsAdapter(),
        { provide: MAT_DATE_LOCALE, useValue: enGB },
      ],
    });
    expect(await typeDate('03/05/2027')).toBe('Mon May 03 2027');
  });
});
