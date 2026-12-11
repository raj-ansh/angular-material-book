// src/app/events/event-stats/event-stats.spec.ts
import { TestBed } from '@angular/core/testing';
import { SAMPLE_EVENTS } from '../sample-events';
import { EventStats } from './event-stats';

describe('EventStats', () => {
  it('summarizes events by category', async () => {
    const fixture = TestBed.createComponent(EventStats);
    fixture.componentRef.setInput('events', SAMPLE_EVENTS);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const rows = [...el.querySelectorAll('li')].map((li) => [
      li.querySelector('mat-icon')?.textContent?.trim(),
      li.querySelector('.label')?.textContent,
      li.querySelector('.count')?.textContent,
    ]);
    expect(rows).toEqual([
      ['construction', 'Workshop', '1 · 40 seats'],
      ['record_voice_over', 'Talk', '1 · 120 seats'],
      ['celebration', 'Social', '1 · 80 seats'],
      ['school', 'Training', '0 · 0 seats'],
    ]);
    expect(el.querySelector('.total')?.textContent).toBe('240 seats in total');
  });
});
