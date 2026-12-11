import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { Plant, PlantService } from './plant.service';

@Component({
  selector: 'app-root',
  template: `
    <h1 #heading>Plants</h1>
    <ul *ngIf="plants.length > 0; else empty">
      <li *ngFor="let plant of plants; trackBy: byId">
        <app-plant-item [plant]="plant" (water)="onWater($event)" />
      </li>
    </ul>
    <ng-template #empty><p>No plants yet.</p></ng-template>
  `,
  standalone: false,
})
export class AppComponent implements OnInit {
  @ViewChild('heading') heading?: ElementRef<HTMLElement>;
  plants: Plant[] = [];

  constructor(private plantService: PlantService) {}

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
