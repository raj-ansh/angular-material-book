// src/ch04/encapsulation.ts
import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-emulated-badge',
  template: `<span class="badge">Emulated</span>`,
  styles: `.badge { font-weight: 700; }`,
  // ViewEncapsulation.Emulated is the default; shown here for clarity.
  encapsulation: ViewEncapsulation.Emulated,
})
export class EmulatedBadge {}

@Component({
  selector: 'app-global-badge',
  template: `<span class="badge">None</span>`,
  styles: `.global-badge-demo .badge { font-style: italic; }`,
  encapsulation: ViewEncapsulation.None,
})
export class GlobalBadge {}
