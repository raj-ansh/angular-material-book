// src/app/events/event-detail-page/tabs/event-overview-tab.ts
import { Component, input } from '@angular/core';
import { CategoryLabelPipe } from '../../category-label-pipe';
import { EventDetail } from '../../event.model';

@Component({
  selector: 'app-event-overview-tab',
  imports: [CategoryLabelPipe],
  template: `
    <p class="description">{{ event().description }}</p>
    <dl class="facts">
      <dt>Category</dt>
      <dd>{{ event().category | categoryLabel }}</dd>
      <dt>Duration</dt>
      <dd>{{ event().durationMinutes }} minutes</dd>
      <dt>Organizer</dt>
      <dd><a [href]="'mailto:' + event().organizerEmail">{{ event().organizerEmail }}</a></dd>
      @if (event().tags.length) {
        <dt>Tags</dt>
        <dd>{{ event().tags.join(', ') }}</dd>
      }
    </dl>
  `,
  styles: `
    .description { font: var(--mat-sys-body-large); margin: 0 0 16px; }
    .facts { display: grid; grid-template-columns: max-content 1fr; gap: 8px 24px; margin: 0; }
    dt { font: var(--mat-sys-label-large); color: var(--mat-sys-on-surface-variant); }
    dd { margin: 0; }
  `,
})
export class EventOverviewTab {
  /** The parent route's resolved event, inherited by this child route. */
  readonly event = input.required<EventDetail>();
}
