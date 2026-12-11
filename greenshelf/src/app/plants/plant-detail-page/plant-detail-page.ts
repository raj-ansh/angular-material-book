// src/app/plants/plant-detail-page/plant-detail-page.ts — Exercises 15-1,
// 15-2, 17-1, 17-3, 20-2
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  Component,
  computed,
  inject,
  Injector,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { describeHttpError } from '../../api/problem';
import { CLOCK } from '../../core/clock';
import { CONFIRM } from '../../core/confirm';
import {
  daysUntilWatering,
  LOCATION_LABELS,
  Plant,
} from '../plant.model';
import { PlantStore } from '../plant-store';
import { WateringLabelPipe } from '../watering-label-pipe';
import {
  WateringDialog,
  WateringDialogData,
  WateringEntry,
} from './watering-dialog';

@Component({
  selector: 'app-plant-detail-page',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTabsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    WateringLabelPipe,
  ],
  templateUrl: './plant-detail-page.html',
  styleUrl: './plant-detail-page.scss',
})
export class PlantDetailPage {
  /** Resolved by plantResolver; bound by withComponentInputBinding. */
  readonly plant = input.required<Plant>();

  private readonly store = inject(PlantStore);
  private readonly confirm = inject(CONFIRM);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly injector = inject(Injector);
  private readonly today = inject(CLOCK)();

  protected readonly tabs = [
    { path: 'care', label: 'Care' },
    { path: 'history', label: 'History' },
  ];

  protected readonly location = computed(
    () => LOCATION_LABELS[this.plant().location],
  );
  /** The resolved plant, updated after watering. */
  protected readonly current = computed(
    () =>
      this.store.plants().find((p) => p.id === this.plant().id) ??
      this.plant(),
  );
  protected readonly daysLeft = computed(() =>
    daysUntilWatering(this.current(), this.today),
  );

  protected async water(): Promise<void> {
    const plant = this.current();
    const entry = await firstValueFrom(
      this.dialog
        .open<WateringDialog, WateringDialogData, WateringEntry>(
          WateringDialog,
          {
            data: { plantName: plant.name, today: this.today },
            width: '360px',
            // The route's injector provides the date adapter.
            injector: this.injector,
          },
        )
        .afterClosed(),
    );
    if (!entry) {
      return; // canceled
    }
    try {
      await this.store.water(plant, entry.amountMl, entry.wateredAt);
      void this.announcer.announce(`Watered ${plant.name}`);
    } catch (error) {
      this.snackBar.open(
        `Couldn’t record the watering. ${describeHttpError(error)}`,
        'OK',
      );
    }
  }

  protected async delete(): Promise<void> {
    const plant = this.current();
    const ok = await this.confirm({
      title: `Delete ${plant.name}?`,
      message: 'Its watering history will be deleted too.',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!ok) {
      return;
    }
    try {
      await this.store.remove(plant.id);
    } catch (error) {
      this.snackBar.open(
        `Couldn’t delete the plant. ${describeHttpError(error)}`,
        'OK',
      );
      return;
    }
    void this.router.navigate(['/plants']);
    this.snackBar
      .open(`Deleted ${plant.name}.`, 'Undo', { duration: 8000 })
      .onAction()
      .subscribe(() => void this.undo(plant));
  }

  private async undo(plant: Plant): Promise<void> {
    try {
      await this.store.restore(plant);
      this.snackBar.open(`${plant.name} is back.`, undefined, {
        duration: 4000,
      });
    } catch (error) {
      this.snackBar.open(
        `Couldn’t restore the plant. ${describeHttpError(error)}`,
        'OK',
      );
    }
  }
}
