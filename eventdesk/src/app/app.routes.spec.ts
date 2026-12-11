// src/app/app.routes.spec.ts — routes, titles, resolver and guard
import { OverlayContainer } from '@angular/cdk/overlay';
import { formatDate, Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appTestProviders } from './testing/test-providers';

async function harnessAt(url: string, confirm?: () => boolean, outage = false) {
  TestBed.configureTestingModule({
    providers: appTestProviders({ confirm, api: { outage: () => outage } }),
  });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable(); // wait for HTTP data
  return { harness, router: TestBed.inject(Router), title: TestBed.inject(Title) };
}

describe('routes', () => {
  beforeEach(() => localStorage.clear());

  it('redirects the empty path to the event list', async () => {
    const { harness, router, title } = await harnessAt('/');
    expect(router.url).toBe('/events');
    expect(harness.routeNativeElement?.querySelectorAll('app-event-card')).toHaveLength(3);
    expect(title.getTitle()).toBe('Events · EventDesk');
  });

  it('shows an event, resolved from the URL, with its title in the tab', async () => {
    const { harness, title } = await harnessAt('/events/2');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Intro to signals');
    expect(title.getTitle()).toBe('Intro to signals · EventDesk');
  });

  it('shows "not found" for an unknown event but keeps the URL', async () => {
    const { harness, router, title } = await harnessAt('/events');
    await harness.navigateByUrl('/events/999'); // e.g. an in-app link to a deleted event
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
    // The address bar shows what was asked for (after the tab redirect);
    // the router's own state is /not-found.
    expect(TestBed.inject(Location).path()).toBe('/events/999/overview');
    expect(router.url).toBe('/not-found');
    expect(title.getTitle()).toBe('Page not found · EventDesk');
  });

  it('goes to the event list with a message when the event cannot load', async () => {
    const { harness, router } = await harnessAt('/events/2', undefined, true);
    expect(router.url).toBe('/events');
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    expect(overlay.querySelector('mat-snack-bar-container')?.textContent).toContain(
      'Couldn’t open the event. Can’t reach the server.',
    );
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')).not.toBeNull();
    TestBed.inject(OverlayContainer).ngOnDestroy();
  });

  it('opens an event on its Overview tab', async () => {
    const { harness, router } = await harnessAt('/events/2');
    await harness.fixture.whenStable(); // let routerLinkActive mark the active tab
    expect(router.url).toBe('/events/2/overview');
    const page = harness.routeNativeElement!;
    // With [tabPanel], tab links follow the ARIA tabs pattern: role="tab", aria-selected.
    expect(page.querySelector('a[mat-tab-link]')?.getAttribute('role')).toBe('tab');
    expect(page.querySelector('a[mat-tab-link][aria-selected="true"]')?.textContent?.trim()).toBe('Overview');
    expect(page.querySelector('.description')?.textContent).toContain('What signals are');
  });

  it('shows the agenda tab with the first item expanded and a tab-specific title', async () => {
    const { harness, title } = await harnessAt('/events/1/agenda');
    const page = harness.routeNativeElement!;
    const panels = [...page.querySelectorAll('mat-expansion-panel')];
    expect(panels).toHaveLength(3);
    expect(panels.map((p) => p.classList.contains('mat-expanded'))).toEqual([true, false, false]);
    // Agenda times are computed from the event's start, in the viewer's time zone.
    const first = formatDate(new Date('2027-02-11T15:00:00Z'), 'h:mm a', 'en-US');
    expect(page.querySelector('mat-panel-title')?.textContent?.trim()).toBe(`${first} · Why forms fail`);
    expect(title.getTitle()).toBe('Agenda – Accessible forms in practice · EventDesk');
  });

  it('explains when an event has no agenda', async () => {
    const { harness } = await harnessAt('/events/2/agenda');
    expect(harness.routeNativeElement?.querySelector('.empty')?.textContent).toContain('not published');
  });

  it('switches tabs with the tab links', async () => {
    const { harness, router } = await harnessAt('/events/1');
    const attendees = [...harness.routeNativeElement!.querySelectorAll<HTMLAnchorElement>('a[mat-tab-link]')]
      .find((a) => a.textContent?.includes('Attendees'))!;
    attendees.click();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/events/1/attendees');
    expect(harness.routeNativeElement?.querySelector('table[aria-label="Attendees"]')).not.toBeNull();
  });

  it('shows "not found" for unknown paths', async () => {
    const { harness } = await harnessAt('/no/such/page');
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
  });
});

describe('leaving the New event page', () => {
  beforeEach(() => localStorage.clear());

  async function dirtyForm(confirm: () => boolean) {
    const ctx = await harnessAt('/events/new', confirm);
    const input = ctx.harness.routeNativeElement!.querySelector<HTMLInputElement>('input[matinput]:not([type])')!;
    input.value = 'Half-finished idea';
    input.dispatchEvent(new Event('input'));
    await ctx.harness.fixture.whenStable();
    return ctx;
  }

  it('stays when the user declines to discard changes', async () => {
    let asked = 0;
    const { router } = await dirtyForm(() => (asked++, false));
    await router.navigateByUrl('/events');
    expect(asked).toBe(1);
    expect(router.url).toBe('/events/new');
  });

  it('leaves when the user agrees', async () => {
    const { router } = await dirtyForm(() => true);
    await router.navigateByUrl('/events');
    expect(router.url).toBe('/events');
  });

  it('does not ask when nothing was changed', async () => {
    let asked = 0;
    const { router } = await harnessAt('/events/new', () => (asked++, false));
    await router.navigateByUrl('/events');
    expect(asked).toBe(0);
    expect(router.url).toBe('/events');
  });
});
