// src/ch04/speaker-list.ts
import { Component, computed, contentChildren, input } from '@angular/core';

@Component({
  selector: 'app-speaker',
  template: `<li>{{ name() }}</li>`,
})
export class Speaker {
  readonly name = input.required<string>();
}

@Component({
  selector: 'app-speaker-list',
  template: `
    <h3>Speakers ({{ count() }})</h3>
    <ul><ng-content /></ul>
  `,
})
export class SpeakerList {
  private readonly speakers = contentChildren(Speaker);
  protected readonly count = computed(() => this.speakers().length);
  readonly names = computed(() => this.speakers().map((s) => s.name()));
}
