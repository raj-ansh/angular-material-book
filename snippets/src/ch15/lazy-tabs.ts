// src/ch15/lazy-tabs.ts — in-page tabs with lazily rendered content
import { Component, signal } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';

let reportRenders = 0;
export const reportRenderCount = () => reportRenders;

@Component({ selector: 'app-heavy-report', template: `<p class="report">Report</p>` })
export class HeavyReport {
  constructor() {
    reportRenders++;
  }
}

@Component({
  selector: 'app-lazy-tabs',
  imports: [MatTabsModule, HeavyReport],
  template: `
    <mat-tab-group [(selectedIndex)]="selected" dynamicHeight>
      <mat-tab label="Summary"><p class="summary">Always rendered</p></mat-tab>
      <mat-tab label="Report">
        <ng-template matTabContent><app-heavy-report /></ng-template>
      </mat-tab>
    </mat-tab-group>
  `,
})
export class LazyTabs {
  readonly selected = signal(0);
}
