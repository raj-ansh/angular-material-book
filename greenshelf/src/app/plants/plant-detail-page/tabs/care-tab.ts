// src/app/plants/plant-detail-page/tabs/care-tab.ts — Exercise 15-3
import { Component, computed, input } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { isOutdoor, Plant } from '../../plant.model';

@Component({
  selector: 'app-care-tab',
  imports: [MatExpansionModule],
  template: `
    <mat-accordion>
      <mat-expansion-panel expanded>
        <mat-expansion-panel-header>
          <mat-panel-title>Watering</mat-panel-title>
          <mat-panel-description>
            Every {{ plant().waterEveryDays }} days
          </mat-panel-description>
        </mat-expansion-panel-header>
        <p>
          Water until it drains from the pot, then empty the saucer.
        </p>
      </mat-expansion-panel>
      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Light</mat-panel-title>
          <mat-panel-description>{{ light() }}</mat-panel-description>
        </mat-expansion-panel-header>
        <p>Turn the pot a quarter turn each week for even growth.</p>
      </mat-expansion-panel>
      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Notes</mat-panel-title>
          <mat-panel-description>Your own notes</mat-panel-description>
        </mat-expansion-panel-header>
        <p>{{ plant().notes || 'No care notes yet.' }}</p>
      </mat-expansion-panel>
    </mat-accordion>
  `,
  styles: `
    :host {
      display: block;
      padding-top: 16px;
    }
  `,
})
export class CareTab {
  readonly plant = input.required<Plant>();
  protected readonly light = computed(() =>
    isOutdoor(this.plant().location) ? 'Outdoors' : 'Bright, indirect',
  );
}
