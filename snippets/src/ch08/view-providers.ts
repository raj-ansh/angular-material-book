// src/ch08/view-providers.ts
import { Component, inject, Injectable } from '@angular/core';

@Injectable()
export class PanelTheme {
  readonly tone = 'calm';
}

@Component({
  selector: 'app-panel-label',
  template: `{{ theme?.tone ?? 'no theme' }}`,
})
export class PanelLabel {
  readonly theme = inject(PanelTheme, { optional: true });
}

/** Provides PanelTheme to its own template only, not to projected content. */
@Component({
  selector: 'app-panel',
  imports: [PanelLabel],
  viewProviders: [PanelTheme],
  template: `
    <div class="own"><app-panel-label /></div>
    <div class="projected"><ng-content /></div>
  `,
})
export class Panel {}

/** The same, with providers: projected content can see it too. */
@Component({
  selector: 'app-open-panel',
  providers: [PanelTheme],
  template: `<div class="projected"><ng-content /></div>`,
})
export class OpenPanel {}
