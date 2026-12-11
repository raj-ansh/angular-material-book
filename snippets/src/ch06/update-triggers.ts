// src/ch06/update-triggers.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-onpush-counter',
  template: `
    <p class="field">{{ fieldCount }}</p>
    <p class="signal">{{ signalCount() }}</p>
    <button type="button" (click)="incrementField()">+ field</button>
  `,
})
export class OnPushCounter {
  fieldCount = 0;
  readonly signalCount = signal(0);

  incrementField(): void {
    this.fieldCount++;
  }

  laterField(): void {
    setTimeout(() => this.fieldCount++);
  }

  laterSignal(): void {
    setTimeout(() => this.signalCount.update((n) => n + 1));
  }
}

@Component({
  selector: 'app-eager-counter',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- demo
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p class="field">{{ fieldCount }}</p>`,
})
export class EagerCounter {
  fieldCount = 0;

  laterField(): void {
    setTimeout(() => this.fieldCount++);
  }
}
