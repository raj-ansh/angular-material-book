import { Component, output, input } from '@angular/core';
import { Plant } from './plant.service';

@Component({
  selector: 'app-plant-item',
  template: `
    <span [class.thirsty]="plant().thirsty">{{ plant().name }}</span>
    @if (plant().thirsty) {
      <button (click)="water.emit(plant().id)">Water</button>
    }
  `,
})
export class PlantItemComponent {
  readonly plant = input.required<Plant>();
  readonly water = output<number>();
}
