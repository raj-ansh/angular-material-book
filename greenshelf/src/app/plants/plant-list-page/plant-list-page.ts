// src/app/plants/plant-list-page/plant-list-page.ts — Exercises 6-3,
// 7-1, 7-2, 7-4, 12-4, 13-2, 18-1, 20-2
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { describeHttpError } from '../../api/problem';
import { CLOCK } from '../../core/clock';
import { PinnedStore } from '../../core/pinned-store';
import { Reminders } from '../reminders';
import { CareTips } from '../care-tips';
import { PlantCard } from '../plant-card/plant-card';
import { filterPlants, PlantSort, sortPlants } from '../plant-filter';
import {
  INDOOR_LOCATIONS,
  LOCATION_LABELS,
  OUTDOOR_LOCATIONS,
  Plant,
  PlantLocation,
} from '../plant.model';
import { PlantStore } from '../plant-store';

const ALL_LOCATIONS: readonly string[] = [
  ...INDOOR_LOCATIONS,
  ...OUTDOOR_LOCATIONS,
];

@Component({
  selector: 'app-plant-list-page',
  imports: [
    CareTips,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSlideToggleModule,
    PlantCard,
    RouterLink,
  ],
  templateUrl: './plant-list-page.html',
  styleUrl: './plant-list-page.scss',
})
export class PlantListPage {
  protected readonly store = inject(PlantStore);
  protected readonly pinned = inject(PinnedStore);
  protected readonly reminders = inject(Reminders);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly announcer = inject(LiveAnnouncer);
  protected readonly today = inject(CLOCK)();

  // Query parameters, bound by withComponentInputBinding (Exercise 13-2).
  readonly q = input<string>();
  readonly needs = input<string>();
  readonly loc = input<string>();

  /** Filters start from the URL and can be changed by the user. */
  protected readonly query = linkedSignal(() => this.q() ?? '');
  protected readonly needsWaterOnly = linkedSignal(
    () => this.needs() === 'true',
  );
  protected readonly locations = linkedSignal<PlantLocation[]>(() =>
    (this.loc() ?? '')
      .split(',')
      .filter((l): l is PlantLocation => ALL_LOCATIONS.includes(l)),
  );
  protected readonly sortBy = linkedSignal<PlantSort>(
    () => 'nextWatering',
  );

  protected readonly locationOptions = ALL_LOCATIONS.map((value) => ({
    value: value as PlantLocation,
    label: LOCATION_LABELS[value as PlantLocation],
  }));

  protected readonly visiblePlants = computed(() =>
    sortPlants(
      filterPlants(
        this.store.plants(),
        {
          query: this.query(),
          needsWaterOnly: this.needsWaterOnly(),
          locations: this.locations(),
        },
        this.today,
      ),
      this.sortBy(),
      this.today,
    ),
  );

  protected readonly filtering = computed(
    () =>
      this.query() !== '' ||
      this.needsWaterOnly() ||
      this.locations().length > 0,
  );

  constructor() {
    // Keep the URL in step with the filters, replacing the history entry.
    effect(() => {
      const queryParams = {
        q: this.query() || null,
        needs: this.needsWaterOnly() ? 'true' : null,
        loc: this.locations().join(',') || null,
      };
      void this.router.navigate([], {
        queryParams,
        replaceUrl: true,
      });
    });
  }

  protected async water(plant: Plant): Promise<void> {
    try {
      await this.store.water(plant);
      void this.announcer.announce(`Watered ${plant.name}`);
    } catch (error) {
      this.snackBar.open(
        `Couldn’t record the watering. ${describeHttpError(error)}`,
        'OK',
      );
    }
  }
}
