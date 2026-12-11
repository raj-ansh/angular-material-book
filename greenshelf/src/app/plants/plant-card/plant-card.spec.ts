// src/app/plants/plant-card/plant-card.spec.ts — Exercises 4-5, 19-2
import { Component, signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Plant } from '../plant.model';
import { PlantCard } from './plant-card';
import { PlantCardHarness } from './plant-card.harness';

const TODAY = new Date('2027-01-15T10:00:00');
const plant = (
  name: string,
  daysAgo: number,
  every: number,
): Plant => ({
  id: name.length,
  name,
  species: 'Test species',
  location: 'kitchen',
  lastWateredAt: new Date(TODAY.getTime() - daysAgo * 86_400_000),
  waterEveryDays: every,
  notes: '',
  tags: [],
});

@Component({
  imports: [PlantCard],
  template: `
    @for (p of plants; track p.id) {
      <app-plant-card
        [plant]="p"
        [today]="today"
        [(pinned)]="pinned"
        (watered)="watered.push($event)"
      >
        <p plantCardNote>Note for {{ p.name }}</p>
      </app-plant-card>
    }
  `,
})
class Host {
  readonly today = TODAY;
  readonly plants = [plant('Basil', 3, 2), plant('Monty', 2, 7)];
  readonly pinned = signal(false);
  readonly watered: number[] = [];
}

async function setup() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Host);
  const loader = TestbedHarnessEnvironment.loader(fixture);
  return { fixture, loader };
}

describe('PlantCard', () => {
  it('marks only the overdue plant', async () => {
    const { loader } = await setup();
    const basil = await loader.getHarness(
      PlantCardHarness.with({ name: 'Basil' }),
    );
    const monty = await loader.getHarness(
      PlantCardHarness.with({ name: 'Monty' }),
    );
    expect(await basil.needsWater()).toBe(true);
    expect(await monty.needsWater()).toBe(false);
  });

  it('emits the plant id when watered', async () => {
    const { fixture, loader } = await setup();
    const monty = await loader.getHarness(
      PlantCardHarness.with({ name: 'Monty' }),
    );
    await monty.water();
    expect(fixture.componentInstance.watered).toEqual([5]);
  });

  it('shows the next watering and projected notes', async () => {
    const { fixture } = await setup();
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Next watering: 1 day overdue');
    expect(text).toContain('Next watering: in 5 days');
    expect(text).toContain('Note for Monty');
  });

  it('updates the two-way pinned binding', async () => {
    const { fixture } = await setup();
    await fixture.whenStable();
    const pin = fixture.nativeElement.querySelector(
      'button[aria-label="Pin Basil"]',
    ) as HTMLButtonElement;
    expect(pin.getAttribute('aria-pressed')).toBe('false');
    pin.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.pinned()).toBe(true);
    expect(pin.getAttribute('aria-pressed')).toBe('true');
  });
});
