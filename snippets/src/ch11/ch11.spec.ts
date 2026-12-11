// src/ch11/ch11.spec.ts
import { TestBed } from '@angular/core/testing';
import { FeedbackForm } from './feedback-form';
import { ReactiveEventForm } from './reactive-event-form';

describe('chapter 11: typed reactive form', () => {
  it('validates controls and the group, and saves typed values', async () => {
    const f = TestBed.createComponent(ReactiveEventForm);
    await f.whenStable();
    const c = f.componentInstance;
    const form = c.form;

    // Typed: form.controls.capacity.value is number | null, title is string.
    form.controls.title.setValue('abc');
    expect(form.controls.title.errors).toEqual({ minlength: { requiredLength: 4, actualLength: 3 } });

    form.patchValue({ title: 'Onboarding training', category: 'training', capacity: 12, organizerEmail: 'ana@example.com' });
    expect(form.hasError('descriptionRequired')).toBe(true);

    form.controls.description.setValue('Tools and people you will need on day one.');
    form.controls.tags.setValue(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(form.controls.tags.errors).toEqual({ maxItems: { max: 5, actual: 6 } });

    form.controls.tags.setValue(['onboarding']);
    expect(form.valid).toBe(true);
    await f.whenStable();
    expect((f.nativeElement as HTMLElement).querySelector('.status')?.textContent).toBe('Form is valid');

    (f.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(c.saved).toHaveLength(1);
    expect(c.saved[0].capacity).toBe(12);
    // NonNullableFormBuilder: reset returns to initial values, not null.
    expect(form.controls.title.value).toBe('');
  });

  it('shows errors after a failed submit', async () => {
    const f = TestBed.createComponent(ReactiveEventForm);
    await f.whenStable();
    (f.nativeElement as HTMLElement).querySelector('button')!.click();
    await f.whenStable();
    expect((f.nativeElement as HTMLElement).querySelector('mat-error')?.textContent?.trim()).toBe('Enter a title.');
    expect(f.componentInstance.saved).toHaveLength(0);
  });
});

describe('chapter 11: template-driven form', () => {
  it('tracks state and validates through attributes', async () => {
    const f = TestBed.createComponent(FeedbackForm);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const state = () => el.querySelector('.state')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(state()).toBe('valid=false dirty=false touched=false');

    const textarea = el.querySelector('textarea')!;
    textarea.value = 'Too short';
    textarea.dispatchEvent(new Event('input'));
    textarea.dispatchEvent(new Event('blur'));
    await f.whenStable();
    expect(state()).toBe('valid=false dirty=true touched=true');
    expect(el.querySelector('mat-error')?.textContent?.trim()).toBe('Please write at least 10 characters.');
    expect(textarea.classList).toContain('ng-invalid');

    textarea.value = 'The venue was perfect.';
    textarea.dispatchEvent(new Event('input'));
    await f.whenStable();
    expect(state()).toBe('valid=true dirty=true touched=true');

    el.querySelector('button')!.click();
    await f.whenStable();
    expect(f.componentInstance.sent()).toEqual(['The venue was perfect.']);
    expect(state()).toBe('valid=false dirty=false touched=false');
  });
});
