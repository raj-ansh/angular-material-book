// src/ch05/extra.spec.ts
import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  imports: [DecimalPipe, TitleCasePipe],
  template: `<p>{{ 1234.5 | number: '1.0-0' }}</p><p>{{ 'spring team picnic' | titlecase }}</p>
    <span [attr.aria-describedby]="hint()">x</span>`,
})
class Extra { hint = signal<string | null>('help-1'); }

describe('chapter 5: extra pipe and attribute checks', () => {
  it('formats numbers, title case, and removes null attributes', async () => {
    const f = TestBed.createComponent(Extra);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const ps = el.querySelectorAll('p');
    expect(ps[0].textContent).toBe('1,235');
    expect(ps[1].textContent).toBe('Spring Team Picnic');
    expect(el.querySelector('span')?.hasAttribute('aria-describedby')).toBe(true);
    f.componentInstance.hint.set(null);
    await f.whenStable();
    expect(el.querySelector('span')?.hasAttribute('aria-describedby')).toBe(false);
  });
});
