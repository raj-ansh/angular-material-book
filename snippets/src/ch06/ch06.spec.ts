// src/ch06/ch06.spec.ts
import { TestBed } from '@angular/core/testing';
import { AttendeeRoster } from './attendee-roster';
import { DRAFT_KEY, DraftSaver } from './draft-saver';
import { LiveCount } from './live-count';
import { createCheckout } from './signal-basics';
import { EagerCounter, OnPushCounter } from './update-triggers';

const nextMacrotask = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('chapter 6: what triggers an update in a zoneless app', () => {
  it('updates after template events and signal changes, not after other field writes', async () => {
    const fixture = TestBed.createComponent(OnPushCounter);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const field = () => el.querySelector('.field')?.textContent;

    el.querySelector('button')!.click(); // template event: view marked dirty
    await fixture.whenStable();
    expect(field()).toBe('1');

    fixture.componentInstance.laterField(); // plain field, changed in a timer
    await nextMacrotask();
    await fixture.whenStable();
    expect(field()).toBe('1'); // not rendered

    fixture.componentInstance.laterSignal(); // signal, changed in a timer
    await nextMacrotask();
    await fixture.whenStable();
    expect(el.querySelector('.signal')?.textContent).toBe('1');
    expect(field()).toBe('2'); // the stale field catches up during that render
  });

  it('does not rescue plain fields with the Eager strategy', async () => {
    const fixture = TestBed.createComponent(EagerCounter);
    await fixture.whenStable();
    fixture.componentInstance.laterField();
    await nextMacrotask();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.field')?.textContent).toBe('0');
  });
});

describe('chapter 6: computed, linkedSignal and untracked', () => {
  it('memoizes computed values and recomputes only on change', () => {
    const c = createCheckout([
      { name: 'Standard', price: 20 },
      { name: 'Student', price: 10 },
    ]);
    expect(c.total()).toBe(20);
    expect(c.total()).toBe(20);
    expect(c.totalRuns()).toBe(1); // second read used the cached value

    c.quantity.set(3);
    expect(c.total()).toBe(60);
    expect(c.totalRuns()).toBe(2);
  });

  it('lets the user override a linked signal until its source changes', () => {
    const c = createCheckout([
      { name: 'Standard', price: 20 },
      { name: 'Student', price: 10 },
    ]);
    c.selectedType.set({ name: 'Student', price: 10 });
    expect(c.total()).toBe(10);

    c.ticketTypes.set([{ name: 'Early bird', price: 15 }]);
    expect(c.selectedType().name).toBe('Early bird'); // reset by the source
  });

  it('does not track signals read with untracked', () => {
    const c = createCheckout([{ name: 'Standard', price: 20 }]);
    expect(c.summary()).toBe('Standard (1 selected when last changed)');
    c.quantity.set(5);
    expect(c.summary()).toBe('Standard (1 selected when last changed)'); // unchanged
  });
});

describe('chapter 6: immutability', () => {
  it('ignores in-place mutation and reacts to a new array', async () => {
    const fixture = TestBed.createComponent(AttendeeRoster);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.addMutating('Chen');
    await fixture.whenStable();
    expect(el.querySelector('.count')?.textContent).toBe('2 attendees');

    fixture.componentInstance.add('Dee');
    await fixture.whenStable();
    expect(el.querySelector('.count')?.textContent).toBe('4 attendees');
  });
});

describe('chapter 6: effects', () => {
  beforeEach(() => localStorage.clear());

  it('writes the latest value to localStorage', async () => {
    const fixture = TestBed.createComponent(DraftSaver);
    await fixture.whenStable();
    fixture.componentInstance.title.set('Quarterly planning');
    TestBed.tick(); // flush pending effects
    expect(localStorage.getItem(DRAFT_KEY)).toBe('Quarterly planning');
  });
});

describe('chapter 6: RxJS interop', () => {
  it('turns an observable into a signal and back', async () => {
    const fixture = TestBed.createComponent(LiveCount);
    await fixture.whenStable();
    const live = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.live')?.textContent).toBe('0 registered');

    live.feed.next(12);
    await fixture.whenStable();
    expect(el.querySelector('.live')?.textContent).toBe('12 registered');
    expect(live.overThreshold()).toBe(true);

    const seen: string[] = [];
    const sub = live.threshold$.subscribe((v) => seen.push(v));
    TestBed.tick();
    live.threshold.set(20);
    TestBed.tick();
    sub.unsubscribe();
    expect(seen).toEqual(['alert at 10', 'alert at 20']);
  });
});

describe('chapter 6: effects batch quick changes', () => {
  it('runs once for several synchronous updates', async () => {
    const { Component, effect, signal } = await import('@angular/core');
    let runs = 0;
    const seen: string[] = [];
    @Component({ template: '' })
    class Counter {
      readonly value = signal('a');
      constructor() {
        effect(() => {
          runs++;
          seen.push(this.value());
        });
      }
    }
    const fixture = TestBed.createComponent(Counter);
    await fixture.whenStable();
    runs = 0;
    seen.length = 0;
    fixture.componentInstance.value.set('b');
    fixture.componentInstance.value.set('c');
    fixture.componentInstance.value.set('d');
    TestBed.tick();
    expect(runs).toBe(1);
    expect(seen).toEqual(['d']);
  });
});
