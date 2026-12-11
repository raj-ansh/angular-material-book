// src/ch17/ch17.spec.ts
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { FeedbackDemo } from './rename-dialog';

describe('chapter 17: dialogs that return values, snack bar defaults, badges', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: { duration: 3000, politeness: 'polite' } },
      ],
    }),
  );

  it('returns the new name from the dialog and confirms with a snack bar', async () => {
    const f = TestBed.createComponent(FeedbackDemo);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();

    el.querySelector<HTMLButtonElement>('button')!.click();
    await f.whenStable();
    const input = overlay.querySelector<HTMLInputElement>('input')!;
    expect(input.value).toBe('Room 2A');
    input.value = 'Design studio';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await f.whenStable();
    await new Promise((r) => setTimeout(r));
    await f.whenStable();

    expect(el.querySelector('.room')?.textContent).toBe('Design studio');
    const live = overlay.querySelector('mat-snack-bar-container [aria-live]');
    expect(overlay.querySelector('mat-snack-bar-container')?.textContent).toContain('Renamed to Design studio.');
    expect(live?.getAttribute('aria-live')).toBe('polite');
  });

  it('renders a badge with an accessible description', async () => {
    const f = TestBed.createComponent(FeedbackDemo);
    await f.whenStable();
    const button = (f.nativeElement as HTMLElement).querySelector<HTMLElement>('button[aria-label="Notifications"]')!;
    expect(button.querySelector('.mat-badge-content')?.textContent).toBe('3');
    const described = button.getAttribute('aria-describedby') ?? '';
    expect(described.length).toBeGreaterThan(0);
  });
});
