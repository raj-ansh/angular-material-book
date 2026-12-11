// src/app/events/starts-soon.spec.ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StartsSoon } from './starts-soon';

@Component({
  imports: [StartsSoon],
  template: `<div [appStartsSoon]="startsAt()" [now]="now" withinDays="7">Event</div>`,
})
class Host {
  readonly now = new Date('2027-02-01T00:00:00Z');
  readonly startsAt = signal(new Date('2027-02-05T09:00:00Z'));
}

describe('StartsSoon', () => {
  it('adds the class and days left when the date is near', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const div = (fixture.nativeElement as HTMLElement).querySelector('div')!;
    expect(div.classList).toContain('starts-soon');
    expect(div.getAttribute('data-days-left')).toBe('5');
  });

  it('removes the class when the date moves further away', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.componentInstance.startsAt.set(new Date('2027-03-01T09:00:00Z'));
    await fixture.whenStable();
    const div = (fixture.nativeElement as HTMLElement).querySelector('div')!;
    expect(div.classList).not.toContain('starts-soon');
  });
});
