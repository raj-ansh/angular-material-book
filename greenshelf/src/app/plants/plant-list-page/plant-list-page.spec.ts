// src/app/plants/plant-list-page/plant-list-page.spec.ts — URL filters,
// watering and pinning (Exercises 7-2,
// 12-4, 13-2, 20-2)
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonToggleHarness } from '@angular/material/button-toggle/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PinnedStore } from '../../core/pinned-store';
import { PlantCardHarness } from '../plant-card/plant-card.harness';
import { appTestProviders } from '../../testing/test-providers';

async function openList(url = '/plants') {
  const announced: string[] = [];
  TestBed.configureTestingModule({
    providers: [
      ...appTestProviders(),
      {
        provide: LiveAnnouncer,
        useValue: {
          announce: (m: string) => (
            announced.push(m),
            Promise.resolve()
          ),
        },
      },
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  const loader = TestbedHarnessEnvironment.loader(harness.fixture);
  const names = async () =>
    Promise.all(
      (await loader.getAllHarnesses(PlantCardHarness)).map((c) =>
        c.getName(),
      ),
    );
  return {
    harness,
    loader,
    names,
    announced,
    router: TestBed.inject(Router),
  };
}

describe('PlantListPage', () => {
  beforeEach(() => localStorage.clear());

  it('lists plants by next watering, most urgent first', async () => {
    const { names } = await openList();
    expect(await names()).toEqual([
      'Basil',
      'Fern Gully',
      'Lemon',
      'Prickles',
      'Monty',
      'Sansa',
    ]);
  });

  it('reads its filters from the URL', async () => {
    const { names, loader } = await openList('/plants?needs=true');
    expect(await names()).toEqual(['Basil', 'Fern Gully']);
    expect(
      await (
        await loader.getHarness(MatSlideToggleHarness)
      ).isChecked(),
    ).toBe(true);
  });

  it('writes the filters back to the URL', async () => {
    const { loader, router, harness, names } = await openList();
    const outdoors = await loader.getHarness(
      MatButtonToggleHarness.with({ text: 'Balcony' }),
    );
    await outdoors.check();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/plants?loc=balcony');
    expect(await names()).toEqual(['Prickles']);
  });

  it('shows the reminder for plants due today', async () => {
    const { harness } = await openList();
    expect(harness.routeNativeElement?.textContent).toContain(
      '2 plants need water today. Daily reminder at 08:00.',
    );
  });

  it('waters a plant and announces it', async () => {
    const { loader, harness, announced } = await openList();
    const basil = await loader.getHarness(
      PlantCardHarness.with({ name: 'Basil' }),
    );
    expect(await basil.needsWater()).toBe(true);
    await basil.water();
    await harness.fixture.whenStable();
    expect(announced).toEqual(['Watered Basil']);
    expect(await basil.needsWater()).toBe(false);
  });

  it('pins a plant through the card', async () => {
    const { harness } = await openList();
    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>(
        'button[aria-label="Pin Monty"]',
      )!
      .click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(PinnedStore).has(1)).toBe(true);
  });
});
