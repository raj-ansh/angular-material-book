// src/ch18/safe-html.ts — Angular escapes interpolation and sanitizes [innerHTML]
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-comment',
  template: `
    <p class="as-text">{{ body() }}</p>
    <div class="as-html" [innerHTML]="body()"></div>
  `,
})
export class CommentView {
  readonly body = input.required<string>();
}
