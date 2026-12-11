// src/ch07/legacy-list.ts — the older structural directives, for comparison
import { NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-legacy-list',
  imports: [NgIf, NgFor],
  template: `
    <ul *ngIf="names.length > 0; else none">
      <li *ngFor="let name of names; let i = index; trackBy: byName">{{ i + 1 }}. {{ name }}</li>
    </ul>
    <ng-template #none><p>No names.</p></ng-template>
  `,
})
export class LegacyList {
  names = ['Ana', 'Bo'];
  byName = (_: number, name: string) => name;
}
