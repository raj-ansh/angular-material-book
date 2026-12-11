// src/ch07/heavy-chart.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-heavy-chart',
  template: `<figure class="chart">Chart ({{ label() }})</figure>`,
})
export class HeavyChart {
  readonly label = input('');
}
