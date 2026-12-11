// src/appd/appd.spec.ts — solutions from Appendix D
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { delay, of, Subject, throwError } from 'rxjs';
import { PlantGrid } from './plant-grid';
import { plantSearch } from './plant-search';
import { SumPipe } from './sum-pipe';
import { TickClock } from './tick-clock';
import { WateringFocus } from './watering-focus';

describe('Appendix D solutions', () => {
  afterEach(() => vi.useRealTimers());

  it('4-6: clears the interval when the clock is destroyed', () => {
    const start = vi.spyOn(globalThis, 'setInterval');
    const clear = vi.spyOn(globalThis, 'clearInterval');
    const fixture = TestBed.createComponent(TickClock);
    const id = start.mock.results[0].value;
    expect(clear).not.toHaveBeenCalledWith(id);
    fixture.destroy();
    expect(clear).toHaveBeenCalledWith(id);
  });

  it('5-5: a pure pipe ignores mutation, sees replacement', async () => {
    @Component({
      imports: [SumPipe],
      // tick() only gives the test a way to re-render the view.
      template: `{{ amounts() | sum }}<i hidden>{{ tick() }}</i>`,
    })
    class Host {
      readonly amounts = signal([100, 200]);
      readonly tick = signal(0);
    }
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    const text = () => fixture.nativeElement.textContent.slice(0, 3);
    await fixture.whenStable();
    expect(text()).toBe('300');

    host.amounts().push(50); // the same array, changed in place
    host.tick.update((n) => n + 1); // re-render
    await fixture.whenStable();
    expect(text()).toBe('300'); // the pipe did not run again

    host.amounts.set([100, 200, 50]); // a new array
    await fixture.whenStable();
    expect(text()).toBe('350');
  });

  it('6-4: selects the first thirsty plant until the list changes', () => {
    const focus = new WateringFocus();
    focus.plants.set([
      { id: 1, name: 'Monty', needsWater: false },
      { id: 2, name: 'Basil', needsWater: true },
    ]);
    expect(focus.selected()?.name).toBe('Basil');
    focus.selectedId.set(1); // the user picks
    expect(focus.selected()?.name).toBe('Monty');
    focus.plants.set([{ id: 3, name: 'Fern', needsWater: false }]);
    expect(focus.selected()?.name).toBe('Fern');
  });

  it('6-5: a plain field changed later does not update the view', async () => {
    @Component({ template: `{{ plain }} / {{ counted() }}` })
    class Probe {
      plain = 0;
      readonly counted = signal(0);
    }
    const fixture = TestBed.createComponent(Probe);
    await fixture.whenStable();
    fixture.componentInstance.plain = 1;
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('0 / 0');

    fixture.componentInstance.counted.set(1);
    await fixture.whenStable();
    // The signal schedules a render, which also picks up `plain`.
    expect(fixture.nativeElement.textContent).toBe('1 / 1');
  });

  it('7-5: uses the given template, or the default card', async () => {
    @Component({
      imports: [PlantGrid],
      template: `
        <app-plant-grid id="plain" [plants]="plants" />
        <app-plant-grid id="custom" [plants]="plants" [cardTemplate]="big" />
        <ng-template #big let-plant><b>{{ plant.name }}!</b></ng-template>
      `,
    })
    class Host {
      plants = [{ id: 1, name: 'Monty' }];
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#plain .default-card')?.textContent).toBe(
      'Monty',
    );
    expect(el.querySelector('#custom b')?.textContent).toBe('Monty!');
    expect(el.querySelector('#custom .default-card')).toBeNull();
  });

  it('8-5: discards stale results and survives errors', () => {
    vi.useFakeTimers();
    const typed = new Subject<string>();
    const results: string[][] = [];
    plantSearch(typed, (name) =>
      name === 'boom'
        ? throwError(() => new Error('down'))
        : of([`${name} (${name.length})`]).pipe(
            delay(name === 'mon' ? 1000 : 100),
          ),
    ).subscribe((r) => results.push(r));

    typed.next('Mon');
    vi.advanceTimersByTime(300); // debounce over: slow search starts
    typed.next('Monty');
    vi.advanceTimersByTime(300 + 1000); // fast search wins
    expect(results).toEqual([['monty (5)']]);

    typed.next('boom');
    vi.advanceTimersByTime(300);
    expect(results.at(-1)).toEqual([]);
  });
});
