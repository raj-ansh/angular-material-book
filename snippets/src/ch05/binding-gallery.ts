// src/ch05/binding-gallery.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-binding-gallery',
  template: `
    <!-- Interpolation: any expression that produces a value -->
    <h2>{{ title() }} ({{ seats() - taken() }} left)</h2>

    <!-- Property binding vs attribute binding -->
    <img [src]="logoUrl" [alt]="title() + ' logo'" />
    <table>
      <tr><td [attr.colspan]="columns()">Summary</td></tr>
    </table>

    <!-- Class bindings: one class, or a map of classes -->
    <p class="status" [class.warning]="almostFull()">Status</p>
    <p [class]="{ highlighted: true, muted: false }">Map of classes</p>

    <!-- Style bindings, with and without a unit suffix -->
    <div class="bar" [style.width.%]="percent()"></div>
    <div [style]="{ 'background-color': color(), padding: '4px' }">Styled</div>
  `,
})
export class BindingGallery {
  readonly title = signal('Design review');
  readonly seats = signal(20);
  readonly taken = signal(17);
  readonly columns = signal(3);
  readonly color = signal('lavender');
  readonly logoUrl = '/logo.svg';
  readonly almostFull = computed(() => this.taken() / this.seats() >= 0.8);
  readonly percent = computed(() => Math.round((this.taken() / this.seats()) * 100));
}
