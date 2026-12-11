// src/app/plants/plant-card/plant-card.ts — Exercises 4-1 to 4-4, 5-1, 5-2
import {
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Overdue } from '../overdue';
import {
  daysSinceWatering,
  daysUntilWatering,
  LOCATION_LABELS,
  Plant,
} from '../plant.model';
import { WateringLabelPipe } from '../watering-label-pipe';

@Component({
  selector: 'app-plant-card',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    Overdue,
    RouterLink,
    WateringLabelPipe,
  ],
  templateUrl: './plant-card.html',
  styleUrl: './plant-card.scss',
})
export class PlantCard {
  readonly plant = input.required<Plant>();
  readonly today = input.required<Date>();
  /** Two-way bindable: [(pinned)]="…". */
  readonly pinned = model(false);
  /** Emits the plant's id when "Water now" is clicked. */
  readonly watered = output<number>();

  protected readonly daysLeft = computed(() =>
    daysUntilWatering(this.plant(), this.today()),
  );
  protected readonly daysSince = computed(() =>
    Math.max(0, daysSinceWatering(this.plant(), this.today())),
  );
  protected readonly location = computed(
    () => LOCATION_LABELS[this.plant().location],
  );
}
