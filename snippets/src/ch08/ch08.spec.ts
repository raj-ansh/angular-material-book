// src/ch08/ch08.spec.ts
import { Component, DestroyRef, inject, Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable, Subject, toArray } from 'rxjs';
import {
  ApiUrls, ConsoleNotifier, DraftEditor, EVENTDESK_CONFIG, LegacyGreeter, Notifier, SilentNotifier,
} from './providers';
import { fakeSearch, searchResults, TickerFeed } from './search-stream';
import { OpenPanel, Panel, PanelLabel } from './view-providers';

describe('chapter 8: providers', () => {
  it('swaps implementations with useClass and aliases with useExisting', () => {
    TestBed.configureTestingModule({
      providers: [ConsoleNotifier, { provide: Notifier, useExisting: ConsoleNotifier }],
    });
    TestBed.inject(Notifier).notify('saved');
    expect(TestBed.inject(ConsoleNotifier).sent).toEqual(['console: saved']);
    expect(TestBed.inject(Notifier)).toBe(TestBed.inject(ConsoleNotifier));
  });

  it('uses useClass to choose an implementation', () => {
    TestBed.configureTestingModule({ providers: [{ provide: Notifier, useClass: SilentNotifier }] });
    expect(TestBed.inject(Notifier)).toBeInstanceOf(SilentNotifier);
  });

  it('reads configuration from a token (useValue and useFactory)', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: EVENTDESK_CONFIG,
          useFactory: () => ({ apiUrl: 'https://api.example.com', pageSize: 20 }),
        },
      ],
    });
    expect(TestBed.inject(ApiUrls).events()).toBe('https://api.example.com/events?limit=20');
    expect(TestBed.inject(LegacyGreeter).greeting()).toContain('limit=20');
  });

  it('fails clearly when a token has no provider', () => {
    expect(() => TestBed.inject(ApiUrls)).toThrowError(/No provider found for `InjectionToken EVENTDESK_CONFIG`/);
  });

  it('gives each component its own instance of a component provider', async () => {
    @Component({
      imports: [DraftEditor],
      template: `<app-draft-editor /><app-draft-editor />`,
    })
    class Host {}
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const [a, b] = f.debugElement.children.map((c) => c.componentInstance as DraftEditor);
    expect(a.state).not.toBe(b.state);
  });
});

describe('chapter 8: providers vs viewProviders', () => {
  it('hides viewProviders from projected content', async () => {
    @Component({
      imports: [Panel, OpenPanel, PanelLabel],
      template: `
        <app-panel><app-panel-label /></app-panel>
        <app-open-panel><app-panel-label /></app-open-panel>`,
    })
    class Host {}
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('app-panel .own')?.textContent?.trim()).toBe('calm');
    expect(el.querySelector('app-panel .projected')?.textContent?.trim()).toBe('no theme');
    expect(el.querySelector('app-open-panel .projected')?.textContent?.trim()).toBe('calm');
  });
});

describe('chapter 8: injection context', () => {
  it('throws when inject() is called outside one', () => {
    expect(() => inject(ApiUrls)).toThrowError(/NG0203/);
  });

  it('works inside runInInjectionContext', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: EVENTDESK_CONFIG, useValue: { apiUrl: '/api', pageSize: 5 } }],
    });
    const urls = runInInjectionContext(TestBed.inject(Injector), () => inject(ApiUrls));
    expect(urls.events()).toBe('/api/events?limit=5');
  });
});

describe('chapter 8: observables', () => {
  it('is lazy: nothing happens until subscribe', () => {
    let started = 0;
    const lazy = new Observable<number>((s) => {
      started++;
      s.next(1);
      s.complete();
    });
    expect(started).toBe(0);
    lazy.subscribe();
    lazy.subscribe();
    expect(started).toBe(2); // each subscription runs the producer again
  });

  it('debounces, ignores duplicates, cancels stale requests and recovers from errors', () => {
    // Fake timers: the 50 ms debounce and 30 ms search run on the
    // test's clock, so a busy machine cannot make the test flaky.
    vi.useFakeTimers();
    const terms = new Subject<string>();
    const seen: string[][] = [];
    const sub = searchResults(terms).subscribe((r) => seen.push(r));

    terms.next('a'); // too short
    terms.next('an');
    terms.next('ang'); // supersedes "an" within the debounce window
    vi.advanceTimersByTime(120);
    terms.next(' ANG '); // same after normalizing: ignored
    vi.advanceTimersByTime(120);
    terms.next('error');
    vi.advanceTimersByTime(120);
    sub.unsubscribe();
    vi.useRealTimers();

    expect(seen).toEqual([
      ['ang workshop', 'ang talk'],
      ['Search is unavailable right now.'],
    ]);
  });

  it('runs teardown logic on unsubscribe', async () => {
    const results = fakeSearch('slow', 50).pipe(toArray());
    const sub = results.subscribe(() => {
      throw new Error('should have been canceled');
    });
    sub.unsubscribe();
    await new Promise((r) => setTimeout(r, 80));
    expect(sub.closed).toBe(true);
    await expect(firstValueFrom(fakeSearch('quick', 1))).resolves.toEqual(['quick workshop', 'quick talk']);
  });

  it('stops listening when the owner is destroyed', async () => {
    @Component({ template: '' })
    class Listener {
      constructor() {
        inject(TickerFeed).listen(inject(DestroyRef));
      }
    }
    const feed = TestBed.inject(TickerFeed);
    const f = TestBed.createComponent(Listener);
    await f.whenStable();
    feed.source.next(1);
    f.destroy();
    feed.source.next(2);
    expect(feed.received).toEqual([1]);
  });
});
