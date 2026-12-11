// src/ch07/if-allowed.ts — a custom structural directive
import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';

/** Renders its template only when the user has the required permission. */
@Directive({ selector: '[appIfAllowed]' })
export class IfAllowed {
  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);

  readonly appIfAllowed = input.required<string>();
  readonly appIfAllowedFrom = input.required<readonly string[]>();

  private rendered = false;

  constructor() {
    effect(() => {
      const allowed = this.appIfAllowedFrom().includes(this.appIfAllowed());
      if (allowed && !this.rendered) {
        this.container.createEmbeddedView(this.template);
        this.rendered = true;
      } else if (!allowed && this.rendered) {
        this.container.clear();
        this.rendered = false;
      }
    });
  }
}
