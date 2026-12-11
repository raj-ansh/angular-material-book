// src/ch07/ch07.spec.ts
import { Component, signal } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { Agenda } from './agenda';
import { DeferTriggers } from './defer-triggers';
import { IfAllowed } from './if-allowed';
import { LegacyList } from './legacy-list';
import { OptionList } from './option-list';

describe('chapter 7: @for, @if and @empty', () => {
  it('exposes contextual variables', async () => {
    const f = TestBed.createComponent(Agenda);
    await f.whenStable();
    const items = [...(f.nativeElement as HTMLElement).querySelectorAll('li')];
    expect(items.map((li) => li.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      '1/3: Welcome opening',
      '2/3: Signals deep dive',
      '3/3: Wrap-up closing',
    ]);
    expect(items.map((li) => li.classList.contains('even'))).toEqual([true, false, true]);
  });

  it('keeps DOM nodes for items with the same track key', async () => {
    const f = TestBed.createComponent(Agenda);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const welcome = el.querySelector('li');
    f.componentInstance.sessions.update((s) => [...s].reverse());
    await f.whenStable();
    const lastLi = [...el.querySelectorAll('li')].at(-1);
    expect(lastLi).toBe(welcome); // moved, not recreated
  });

  it('shows @empty when the list is empty', async () => {
    const f = TestBed.createComponent(Agenda);
    f.componentInstance.sessions.set([]);
    await f.whenStable();
    expect((f.nativeElement as HTMLElement).querySelector('.none')?.textContent).toBe('No sessions yet.');
  });
});

describe('chapter 7: templates as inputs', () => {
  it('uses a caller template or falls back to its own', async () => {
    @Component({
      imports: [OptionList],
      template: `
        <app-option-list class="a" [items]="names" />
        <app-option-list class="b" [items]="names" [itemTemplate]="fancy" />
        <ng-template #fancy let-name let-i="index"><strong>{{ i }}:{{ name }}</strong></ng-template>
      `,
    })
    class Host { names = ['Ana', 'Bo']; }

    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect([...el.querySelectorAll('.a li')].map((li) => li.textContent?.trim())).toEqual(['Ana', 'Bo']);
    expect([...el.querySelectorAll('.b strong')].map((s) => s.textContent)).toEqual(['0:Ana', '1:Bo']);
  });
});

describe('chapter 7: a custom structural directive', () => {
  it('adds and removes content as permissions change', async () => {
    @Component({
      imports: [IfAllowed],
      template: `<button *appIfAllowed="'events.delete'; from: permissions()">Delete</button>`,
    })
    class Host { permissions = signal<string[]>(['events.read']); }

    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('button')).toBeNull();

    f.componentInstance.permissions.set(['events.read', 'events.delete']);
    await f.whenStable();
    expect(el.querySelector('button')?.textContent).toBe('Delete');

    f.componentInstance.permissions.set([]);
    await f.whenStable();
    expect(el.querySelector('button')).toBeNull();
  });
});

describe('chapter 7: @defer', () => {
  it('renders placeholder first, then the content', async () => {
    const f = TestBed.createComponent(DeferTriggers);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Press the button to load the chart.');

    const blocks = await f.getDeferBlocks();
    expect(blocks).toHaveLength(4);
    await blocks[1].render(DeferBlockState.Complete);
    expect(el.textContent).toContain('Chart (interaction)');
  });
});

describe('chapter 7: legacy *ngIf / *ngFor still work', () => {
  it('renders', async () => {
    const f = TestBed.createComponent(LegacyList);
    await f.whenStable();
    expect((f.nativeElement as HTMLElement).querySelectorAll('li')).toHaveLength(2);
  });
});
