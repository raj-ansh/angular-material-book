// src/app/app.routes.spec.ts — Exercises 13-1, 13-3,
// 13-4, 15-2: routes, titles, resolver and guard
import { Location } from '@angular/common';
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appTestProviders } from './testing/test-providers';

async function harnessAt(
  url: string,
  confirm?: () => boolean,
  outage = false,
) {
  TestBed.configureTestingModule({
    providers: appTestProviders({
      confirm,
      api: { outage: () => outage },
    }),
  });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  return {
    harness,
    router: TestBed.inject(Router),
    title: TestBed.inject(Title),
  };
}

describe('routes', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => TestBed.inject(OverlayContainer).ngOnDestroy());

  it('redirects the empty path to the plant list', async () => {
    const { harness, router, title } = await harnessAt('/');
    expect(router.url).toBe('/plants');
    expect(
      harness.routeNativeElement?.querySelectorAll('app-plant-card'),
    ).toHaveLength(6);
    expect(title.getTitle()).toBe('My plants · GreenShelf');
  });

  it('opens a plant on its Care tab, titled with its name', async () => {
    const { harness, router, title } = await harnessAt('/plants/1');
    expect(router.url).toBe('/plants/1/care');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toBe('Monty');
    expect(title.getTitle()).toBe('Care – Monty · GreenShelf');
  });

  it('shows "not found" for an unknown plant but keeps the URL', async () => {
    const { harness, router } = await harnessAt('/plants');
    await harness.navigateByUrl('/plants/999');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Page not found',
    );
    expect(TestBed.inject(Location).path()).toBe('/plants/999/care');
    expect(router.url).toBe('/not-found');
  });

  it('goes back to the list with a message when the plant cannot load', async () => {
    const { router } = await harnessAt('/plants/2', undefined, true);
    expect(router.url).toBe('/plants');
    const overlay =
      TestBed.inject(OverlayContainer).getContainerElement();
    expect(overlay.textContent).toContain('Couldn’t open the plant.');
  });

  it('asks before leaving a half-filled form', async () => {
    let asked = 0;
    const { harness, router } = await harnessAt('/plants/new', () => {
      asked++;
      return false;
    });
    const name = harness.routeNativeElement!.querySelector('input')!;
    name.value = 'Fig';
    name.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    await router.navigateByUrl('/plants');
    expect(asked).toBe(1);
    expect(router.url).toBe('/plants/new');
  });
});
