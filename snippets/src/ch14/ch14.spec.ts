// src/ch14/ch14.spec.ts
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { RowActions } from './row-actions';

describe('chapter 14: menus with per-item data', () => {
  it('renders lazy menu content for the row that opened it', async () => {
    const f = TestBed.createComponent(RowActions);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();

    expect(el.querySelectorAll('mat-toolbar-row')).toHaveLength(2);
    expect(overlay.querySelectorAll('[mat-menu-item]')).toHaveLength(0); // nothing rendered yet

    el.querySelector<HTMLButtonElement>('button[aria-label="Actions for Room 4B"]')!.click();
    await f.whenStable();
    const items = [...overlay.querySelectorAll<HTMLButtonElement>('[mat-menu-item]')];
    expect(items.map((i) => i.textContent?.trim())).toEqual(['Rename Room 4B', 'Remove Room 4B']);
    expect(items[0].getAttribute('role')).toBe('menuitem');

    items[1].click();
    await f.whenStable();
    expect(f.componentInstance.rooms().map((r) => r.name)).toEqual(['Room 2A']);
  });
});
