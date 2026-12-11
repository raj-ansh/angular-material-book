// src/ch13/ch13.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ROUTES, Session } from './organizer-guard';

describe('chapter 13: guards and parameters', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter(ROUTES, withComponentInputBinding())] }),
  );

  it('redirects people who are not organizers', async () => {
    const harness = await RouterTestingHarness.create('/reports');
    expect(TestBed.inject(Router).url).toBe('/events?denied=%2Freports');
    expect(harness.routeNativeElement?.textContent).toBe('Events');
  });

  it('lets organizers in', async () => {
    TestBed.inject(Session).roles.set(['organizer']);
    const harness = await RouterTestingHarness.create('/reports');
    expect(harness.routeNativeElement?.textContent).toBe('Reports');
  });

  it('delivers route parameters as inputs or through ActivatedRoute', async () => {
    const harness = await RouterTestingHarness.create('/attendees/42');
    expect(harness.routeNativeElement?.querySelector('.input')?.textContent).toBe('42');
    await harness.navigateByUrl('/legacy/attendees/7');
    expect(harness.routeNativeElement?.querySelector('.observable')?.textContent).toBe('7');
    await harness.navigateByUrl('/legacy/attendees/8'); // same component, new parameter
    expect(harness.routeNativeElement?.querySelector('.observable')?.textContent).toBe('8');
  });
});
