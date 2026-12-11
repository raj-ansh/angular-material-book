// src/ch04/ch04.spec.ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EmulatedBadge, GlobalBadge } from './encapsulation';
import { LegacySeatBadge } from './legacy-seat-badge';
import { hookLog, LifecycleProbe } from './lifecycle-probe';
import { SeatBadge } from './modern-seat-badge';
import { SearchBox } from './search-box';
import { Speaker, SpeakerList } from './speaker-list';

@Component({
  imports: [LifecycleProbe],
  template: `@if (show()) { <app-lifecycle-probe [label]="label()" /> }`,
})
class LifecycleHost {
  show = signal(true);
  label = signal('first');
}

describe('chapter 4: lifecycle', () => {
  it('calls hooks in a predictable order', async () => {
    hookLog.length = 0;
    const fixture = TestBed.createComponent(LifecycleHost);
    await fixture.whenStable();
    expect(hookLog).toEqual([
      'constructor',
      'ngOnChanges(label)',
      'ngOnInit',
      'ngDoCheck',
      'ngAfterContentInit',
      'ngAfterContentChecked',
      'ngAfterViewInit',
      'ngAfterViewChecked',
    ]);

    hookLog.length = 0;
    fixture.componentInstance.label.set('second');
    await fixture.whenStable();
    expect(hookLog).toEqual([
      'ngOnChanges(label)',
      'ngDoCheck',
      'ngAfterContentChecked',
      'ngAfterViewChecked',
    ]);

    hookLog.length = 0;
    fixture.componentInstance.show.set(false);
    await fixture.whenStable();
    expect(hookLog).toEqual(['ngOnDestroy', 'DestroyRef.onDestroy']);
  });
});

describe('chapter 4: queries', () => {
  it('focuses the input after the first render', async () => {
    const fixture = TestBed.createComponent(SearchBox);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    expect(document.activeElement?.id).toBe('q');
    fixture.nativeElement.remove();
  });

  it('counts projected children with contentChildren', async () => {
    @Component({
      imports: [SpeakerList, Speaker],
      template: `
        <app-speaker-list>
          <app-speaker name="Ana" />
          <app-speaker name="Bo" />
          @if (third()) { <app-speaker name="Chen" /> }
        </app-speaker-list>`,
    })
    class Host { third = signal(false); }

    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h3')?.textContent).toBe('Speakers (2)');

    fixture.componentInstance.third.set(true);
    await fixture.whenStable();
    expect(el.querySelector('h3')?.textContent).toBe('Speakers (3)');
  });
});

describe('chapter 4: encapsulation', () => {
  it('adds scoping attributes only in Emulated mode', async () => {
    const emulated = TestBed.createComponent(EmulatedBadge);
    await emulated.whenStable();
    const host = emulated.nativeElement as HTMLElement;
    expect(host.getAttributeNames().some((a) => a.startsWith('_nghost-'))).toBe(true);
    expect(host.querySelector('span')!.getAttributeNames().some((a) => a.startsWith('_ngcontent-')))
      .toBe(true);

    const global = TestBed.createComponent(GlobalBadge);
    await global.whenStable();
    expect((global.nativeElement as HTMLElement).getAttributeNames()
      .some((a) => a.startsWith('_nghost-'))).toBe(false);
  });
});

describe('chapter 4: legacy and modern inputs behave the same', () => {
  it('renders and emits', async () => {
    @Component({
      imports: [LegacySeatBadge, SeatBadge],
      template: `
        <app-legacy-seat-badge [seats]="5" badge-size="large" (selected)="got.push($event)" />
        <app-seat-badge [seats]="5" badge-size="large" (selected)="got.push($event)" />`,
    })
    class Host { got: number[] = []; }

    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    expect([...buttons].map((b) => b.textContent)).toEqual(['5 seats', '5 seats']);
    buttons.forEach((b) => b.click());
    expect(fixture.componentInstance.got).toEqual([5, 5]);
  });
});
