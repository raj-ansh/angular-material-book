import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Plant } from './plant.service';

@Component({
  selector: 'app-plant-item',
  template: `
    <span [class.thirsty]="plant.thirsty">{{ plant.name }}</span>
    <button *ngIf="plant.thirsty" (click)="water.emit(plant.id)">
      Water
    </button>
  `,
  standalone: false,
})
export class PlantItemComponent {
  @Input() plant!: Plant;
  @Output() water = new EventEmitter<number>();
}
