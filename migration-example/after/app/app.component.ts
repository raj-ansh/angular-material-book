import {
  Component,
  ElementRef,
  OnInit,
  inject,
  viewChild,
} from '@angular/core';
import { Plant, PlantService } from './plant.service';
import { PlantItemComponent } from './plant-item.component';

@Component({
  selector: 'app-root',
  template: `
    <h1 #heading>Plants</h1>
    @if (plants.length > 0) {
      <ul>
        @for (plant of plants; track byId($index, plant)) {
          <li>
            <app-plant-item [plant]="plant" (water)="onWater($event)" />
          </li>
        }
      </ul>
    } @else {
      <p>No plants yet.</p>
    }
  `,
  imports: [PlantItemComponent],
})
export class AppComponent implements OnInit {
  private plantService = inject(PlantService);

  readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  plants: Plant[] = [];

  ngOnInit(): void {
    this.plantService.getPlants().subscribe((p) => (this.plants = p));
  }

  byId(_: number, plant: Plant): number {
    return plant.id;
  }

  onWater(id: number): void {
    console.log('watered', id);
  }
}
