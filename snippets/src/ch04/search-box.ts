// src/ch04/search-box.ts
import { afterNextRender, Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-search-box',
  template: `
    <label for="q">Search events</label>
    <input id="q" #query type="search" />
  `,
})
export class SearchBox {
  private readonly query = viewChild.required<ElementRef<HTMLInputElement>>('query');

  constructor() {
    // Runs once, after the component has rendered in the browser.
    afterNextRender(() => this.query().nativeElement.focus());
  }

  clear(): void {
    this.query().nativeElement.value = '';
  }
}
