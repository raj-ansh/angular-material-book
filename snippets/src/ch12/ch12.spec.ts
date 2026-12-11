// src/ch12/ch12.spec.ts
import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { DateRange } from './date-range';
import { LocaleDates } from './locale-dates';
import { TopicChecklist } from './topic-checklist';

describe('chapter 12: locales', () => {
  it('formats with en-US by default', async () => {
    TestBed.configureTestingModule({ providers: [provideNativeDateAdapter()] });
    const f = TestBed.createComponent(LocaleDates);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.pipe')?.textContent).toBe('Monday, May 3, 2027');
    expect(el.querySelector('input')?.value).toBe('5/3/2027');
  });

  it('formats pipes and the date picker for German when LOCALE_ID is de', async () => {
    registerLocaleData(localeDe);
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_ID, useValue: 'de' }, provideNativeDateAdapter()],
    });
    const f = TestBed.createComponent(LocaleDates);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.pipe')?.textContent).toBe('Montag, 3. Mai 2027');
    expect(el.querySelector('input')?.value).toBe('3.5.2027');
  });
});

describe('chapter 12: ranges', () => {
  it('binds a date range and a range slider', async () => {
    TestBed.configureTestingModule({ providers: [provideNativeDateAdapter()] });
    const f = TestBed.createComponent(DateRange);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const type = (sel: string, v: string) => {
      const i = el.querySelector(sel) as HTMLInputElement;
      i.value = v;
      i.dispatchEvent(new Event('input'));
    };
    type('input.from', '5/3/2027');
    type('input.to', '5/7/2027');
    await f.whenStable();
    const m = f.componentInstance.model();
    expect(m.from?.toDateString()).toBe('Mon May 03 2027');
    expect(m.to?.toDateString()).toBe('Fri May 07 2027');
    expect(el.querySelector('#seats-label')?.textContent).toBe('Capacity between 20 and 200');
    const thumbs = el.querySelectorAll<HTMLInputElement>('mat-slider input');
    expect([...thumbs].map((t) => t.value)).toEqual(['20', '200']);
  });
});

describe('chapter 12: check boxes and radio buttons', () => {
  it('drives an indeterminate "select all"', async () => {
    const f = TestBed.createComponent(TopicChecklist);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const boxes = el.querySelectorAll<HTMLInputElement>('mat-checkbox input');
    boxes[1].click(); // Accessibility
    await f.whenStable();
    expect(boxes[0].indeterminate).toBe(true);
    boxes[0].click(); // all
    await f.whenStable();
    expect(f.componentInstance.chosen()).toEqual(['Accessibility', 'Performance', 'Testing']);
    expect(boxes[0].checked).toBe(true);
    expect(boxes[0].indeterminate).toBe(false);
  });

  it('binds a radio group with Signal Forms', async () => {
    const f = TestBed.createComponent(TopicChecklist);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const radios = el.querySelectorAll<HTMLInputElement>('mat-radio-button input');
    expect(radios[1].checked).toBe(true);
    radios[2].click();
    await f.whenStable();
    expect(f.componentInstance.profileModel().level).toBe('expert');
  });
});
