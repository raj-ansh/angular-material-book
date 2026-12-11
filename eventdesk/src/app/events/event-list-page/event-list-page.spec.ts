// src/app/events/event-list-page/event-list-page.spec.ts
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { DeferBlockState } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appTestProviders } from '../../testing/test-providers';
import { EventCardHarness } from '../event-card/event-card.harness';
import { parseCategories } from './event-list-page';

async function open(url: string) {
  TestBed.configureTestingModule({ providers: appTestProviders() });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable(); // until the events have arrived
  const page = () => harness.routeNativeElement!;
  const loader = TestbedHarnessEnvironment.loader(harness.fixture);
  const titles = async () =>
    Promise.all((await loader.getAllHarnesses(EventCardHarness)).map((card) => card.getTitle()));
  return { harness, page, titles, loader, router: TestBed.inject(Router) };
}

describe('EventListPage', () => {
  beforeEach(() => localStorage.clear());

  it('starts from the filters in the URL', async () => {
    const { page, titles } = await open('/events?q=picnic');
    expect(await titles()).toEqual(['Spring team picnic']);
    expect(page().querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('picnic');
    expect(page().querySelector('.result-count')?.textContent).toContain('1 of 3 events shown');
  });

  it('writes filter changes back to the URL', async () => {
    const { harness, page, router } = await open('/events');
    const search = page().querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'signals';
    search.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(router.url).toBe('/events?q=signals');
  });

  it('filters by category toggles and the starred switch', async () => {
    localStorage.setItem('eventdesk.favorites', '[3]');
    const { harness, page, titles, router } = await open('/events');
    const toggle = (label: string) =>
      [...page().querySelectorAll<HTMLButtonElement>('mat-button-toggle button')].find((b) =>
        b.textContent?.includes(label),
      )!;
    toggle('Talks').click();
    toggle('Social').click();
    await harness.fixture.whenStable();
    expect(await titles()).toEqual(['Intro to signals', 'Spring team picnic']);
    expect(router.url).toBe('/events?category=talk,social');

    page().querySelector<HTMLButtonElement>('mat-slide-toggle button[role="switch"]')!.click();
    await harness.fixture.whenStable();
    expect(await titles()).toEqual(['Spring team picnic']);
  });

  it('shows the empty state when nothing matches', async () => {
    const { page } = await open('/events?q=nothing-matches-this');
    expect(page().querySelector('.empty')?.textContent).toContain('No events match');
  });

  it('shows an error with a retry button when the events cannot load', async () => {
    let down = true;
    TestBed.configureTestingModule({ providers: appTestProviders({ api: { outage: () => down } }) });
    const harness = await RouterTestingHarness.create('/events');
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Couldn’t load events. Can’t reach the server.',
    );
    expect(page.querySelector('app-event-stats, .stats-placeholder')).toBeNull(); // no "0 seats"

    down = false;
    page.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await harness.fixture.whenStable();
    expect(page.querySelector('[role="alert"]')).toBeNull();
    expect(page.querySelectorAll('app-event-card')).toHaveLength(3);
  });

  it('saves favorites starred from the list', async () => {
    const { loader } = await open('/events');
    const card = await loader.getHarness(EventCardHarness.with({ title: /^Accessible forms/ }));
    await card.toggleFavorite();
    expect(await card.isFavorite()).toBe(true);
    expect(localStorage.getItem('eventdesk.favorites')).toBe('[1]');
  });

  it('links each card to its detail page', async () => {
    const { page } = await open('/events');
    const links = [...page().querySelectorAll('mat-card-actions a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/events/1', '/events/2', '/events/3']);
  });

  it('renders the deferred statistics panel', async () => {
    const { harness, page } = await open('/events');
    const blocks = await harness.fixture.getDeferBlocks();
    await blocks[0].render(DeferBlockState.Complete);
    expect(page().querySelector('app-event-stats .total')?.textContent).toBe('240 seats in total');
  });
});

describe('parseCategories', () => {
  it('keeps known categories and drops the rest', () => {
    expect(parseCategories('talk,party,social,')).toEqual(['talk', 'social']);
    expect(parseCategories(undefined)).toEqual([]);
  });
});
