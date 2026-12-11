// src/app/events/event-detail-page/tabs/event-agenda-tab.ts
import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { AgendaItem, agendaItemStart, EventDetail } from '../../event.model';

@Component({
  selector: 'app-event-agenda-tab',
  imports: [DatePipe, MatExpansionModule],
  template: `
    @if (event().agenda?.length) {
      <mat-accordion>
        @for (item of event().agenda; track item.offsetMinutes; let first = $first) {
          <mat-expansion-panel [expanded]="first">
            <mat-expansion-panel-header>
              <mat-panel-title>
                {{ start(item) | date: 'h:mm a' }} · {{ item.title }}
              </mat-panel-title>
              @if (item.speaker) {
                <mat-panel-description>{{ item.speaker }}</mat-panel-description>
              }
            </mat-expansion-panel-header>
            <p>{{ item.details }}</p>
          </mat-expansion-panel>
        }
      </mat-accordion>
    } @else {
      <p class="empty">The organizer has not published an agenda yet.</p>
    }
  `,
  styles: `.empty { color: var(--mat-sys-on-surface-variant); }`,
})
export class EventAgendaTab {
  readonly event = input.required<EventDetail>();

  protected start(item: AgendaItem): Date {
    return agendaItemStart(this.event(), item);
  }
}
