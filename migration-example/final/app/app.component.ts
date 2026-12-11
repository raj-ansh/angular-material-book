import {
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { PlantService } from './plant.service';
import { PlantItemComponent } from './plant-item.component';

@Component({
  selector: 'app-root',
  template: `
    <h1 #heading>Plants</h1>
    @if (plants().length > 0) {
      <ul>
        @for (plant of plants(); track plant.id) {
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
export class AppComponent {
  readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  protected readonly plants = toSignal(
    inject(PlantService).getPlants(),
    {
      initialValue: [],
    },
  );

  onWater(id: number): void {
    console.log('watered', id);
  }
}
