// src/app/events/event-card/event-card.spec.ts
import { formatDate } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventSummary } from '../event.model';
import { EventCard } from './event-card';
import { EventCardHarness } from './event-card.harness';

const talk: EventSummary = {
  id: 7,
  title: 'Intro to signals',
  category: 'talk',
  startsAt: new Date('2027-03-04T09:30:00Z'),
  venue: 'Auditorium',
  capacity: 40,
  registered: 31,
  tags: ['angular'],
};

describe('EventCard', () => {
  let fixture: ComponentFixture<EventCard>;
  let card: EventCardHarness;

  beforeEach(async () => {
    fixture = TestBed.createComponent(EventCard);
    fixture.componentRef.setInput('event', talk);
    // A harness for the component the fixture renders.
    card = await TestbedHarnessEnvironment.harnessForFixture(fixture, EventCardHarness);
  });

  it('shows the title, date and availability', async () => {
    expect(await card.getTitle()).toBe('Intro to signals');
    expect(await card.getAvailability()).toBe('9 of 40 seats left');
    expect(await card.getPercentTaken()).toBe(78);
    // Times show in the user's local time zone, so build the expectation the same way.
    const expected = formatDate(talk.startsAt, 'MMM d, y, h:mm a', 'en-US');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('mat-card-subtitle')?.textContent).toContain(expected);
  });

  it('emits the event id when Register is clicked', async () => {
    const emitted: number[] = [];
    fixture.componentInstance.registerRequested.subscribe((id) => emitted.push(id));
    await card.register();
    expect(emitted).toEqual([7]);
  });

  it('disables Register when the event is full', async () => {
    fixture.componentRef.setInput('event', { ...talk, registered: 40 });
    expect(await card.canRegister()).toBe(false); // the harness waits for the change
    expect(await card.getAvailability()).toBe('Fully booked');
  });

  it('toggles favorite and reflects it for assistive technology', async () => {
    expect(await card.isFavorite()).toBe(false);
    await card.toggleFavorite();
    expect(fixture.componentInstance.favorite()).toBe(true);
    expect(await card.isFavorite()).toBe(true); // read from aria-pressed
  });

  it('shows the fallback note when none is projected', () => {
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.note')?.textContent).toContain('Open to all employees.');
  });
});

@Component({
  imports: [EventCard],
  template: `
    <app-event-card [event]="event" [(favorite)]="starred" compact>
      <p class="extra">Bring a laptop.</p>
      <span eventCardNote>Recorded session.</span>
      <button eventCardActions type="button">Details</button>
    </app-event-card>
  `,
})
class HostComponent {
  event = talk;
  starred = signal(true);
}

describe('EventCard inside a host', () => {
  it('projects content into the matching slots and syncs [(favorite)]', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('mat-card-content .extra')?.textContent).toBe('Bring a laptop.');
    expect(el.querySelector('.note')?.textContent).toContain('Recorded session.');
    expect(el.querySelector('.note')?.textContent).not.toContain('Open to all');
    expect(el.querySelector('mat-card-actions')?.textContent).toContain('Details');
    expect(el.querySelector('app-event-card')?.classList).toContain('compact');

    el.querySelector<HTMLButtonElement>('button.favorite')?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.starred()).toBe(false);
  });
});

describe('EventCard bindings', () => {
  it('shows occupancy as a progress bar, with category class and pipes', async () => {
    await TestBed.configureTestingModule({ imports: [EventCard] }).compileComponents();
    const fixture = TestBed.createComponent(EventCard);
    fixture.componentRef.setInput('event', { ...talk, category: 'social' });
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const bar = el.querySelector('mat-progress-bar')!;
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('78');
    expect(bar.getAttribute('aria-label')).toBe('Seats taken for Intro to signals');

    const category = el.querySelector('.category') as HTMLElement;
    expect(category.textContent).toBe('Social');
    expect(category.classList).toContain('category');
    expect(category.classList).toContain('category-social');

    expect(el.querySelector('.occupancy > span')?.textContent).toBe('78% full');
    expect(el.querySelector('mat-card-subtitle')?.textContent).toContain(
      formatDate(talk.startsAt, 'MMM d, y, h:mm a', 'en-US'),
    );
  });
});
