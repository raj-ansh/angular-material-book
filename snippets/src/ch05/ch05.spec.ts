// src/ch05/ch05.spec.ts
import { TestBed } from '@angular/core/testing';
import { BindingGallery } from './binding-gallery';
import { PipesDemo } from './pipes-demo';
import { QuickNote } from './quick-note';

describe('chapter 5: bindings', () => {
  it('renders property, attribute, class and style bindings', async () => {
    const f = TestBed.createComponent(BindingGallery);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toBe('Design review (3 left)');
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('Design review logo');
    expect(el.querySelector('td')?.getAttribute('colspan')).toBe('3');
    expect(el.querySelector('.status')?.classList).toContain('warning');
    expect(el.querySelectorAll('p')[1].className).toBe('highlighted');
    expect((el.querySelector('.bar') as HTMLElement).style.width).toBe('85%');
    expect((el.querySelectorAll('div')[1] as HTMLElement).style.backgroundColor).toBe('lavender');
  });
});

describe('chapter 5: events, two-way binding and @let', () => {
  it('handles typing, Enter, Escape and $event', async () => {
    const f = TestBed.createComponent(QuickNote);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const input = el.querySelector('#note') as HTMLInputElement;

    input.value = 'Book the big room';
    input.dispatchEvent(new Event('input'));
    await f.whenStable();
    expect(f.componentInstance.draft()).toBe('Book the big room');
    expect(el.querySelector('.counter')?.textContent).toBe('17 / 80');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await f.whenStable();
    expect(el.querySelector('.saved')?.textContent).toBe('Book the big room');
    expect(input.value).toBe('');

    input.value = 'scratch';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await f.whenStable();
    expect(f.componentInstance.draft()).toBe('');

    el.querySelector('.keys')!.dispatchEvent(new KeyboardEvent('keyup', { key: 'a' }));
    await f.whenStable();
    expect(el.querySelector('.last-key')?.textContent).toBe('a');
  });
});

describe('chapter 5: pipes', () => {
  it('formats values and unwraps observables', async () => {
    const f = TestBed.createComponent(PipesDemo);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.date')?.textContent).toBe('Friday, May 14');
    expect(el.querySelector('.price')?.textContent).toBe('€49.50');
    expect(el.querySelector('.upper')?.textContent).toBe('EARLY BIRD');
    expect(el.querySelector('.json')?.textContent?.replace(/\s+/g, '')).toBe('{"seats":3}');
    expect(el.querySelector('.live')?.textContent).toBe('waiting');

    f.componentInstance.updates.next('3 new registrations');
    await f.whenStable();
    expect(el.querySelector('.live')?.textContent).toBe('3 new registrations');
  });

  it('does not re-run a pure pipe when an array is mutated in place', async () => {
    const f = TestBed.createComponent(PipesDemo);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const demo = f.componentInstance;
    expect(el.querySelector('.count')?.textContent).toBe('2');

    demo.attendees.push('Chen'); // same array reference
    demo.renders.update((n) => n + 1); // force a re-render
    await f.whenStable();
    expect(el.querySelector('.renders')?.textContent).toBe('Render #2'); // template re-rendered…
    expect(el.querySelector('.count')?.textContent).toBe('2'); // …but the pipe did not re-run

    demo.attendees = [...demo.attendees]; // new reference
    demo.renders.update((n) => n + 1);
    await f.whenStable();
    expect(el.querySelector('.count')?.textContent).toBe('3');
  });
});
