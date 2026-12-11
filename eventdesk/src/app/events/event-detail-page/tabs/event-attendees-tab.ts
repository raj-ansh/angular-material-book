// src/app/events/event-detail-page/tabs/event-attendees-tab.ts
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { describeHttpError } from '../../../api/problem';
import {
  attendeesRequest, NO_ATTENDEES, parseAttendeePage,
} from '../../../attendees/attendee-api';
import { Attendee, AttendeePage } from '../../../attendees/attendee.model';
import { EventDetail } from '../../event.model';

/** Column names as a listener should hear them. */
const SORT_LABELS: Record<string, string> = {
  name: 'name',
  team: 'team',
  registeredAt: 'registration date',
  status: 'status',
};

@Component({
  selector: 'app-event-attendees-tab',
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './event-attendees-tab.html',
  styleUrl: './event-attendees-tab.scss',
})
export class EventAttendeesTab {
  readonly event = input.required<EventDetail>();

  protected readonly columns = ['select', 'name', 'team', 'registeredAt', 'status'] as const;
  protected readonly pageSizeOptions = [10, 25, 50];

  // Table state. Changing the filter or sort returns to the first page.
  protected readonly filter = signal('');
  protected readonly sort = signal<Sort>({ active: 'name', direction: 'asc' });
  protected readonly pageSize = signal(10);
  protected readonly pageIndex = linkedSignal({
    source: () => [this.filter(), this.sort(), this.pageSize()] as const,
    computation: () => 0,
  });

  /** One page of attendees from the server. A new request goes out whenever
   *  the event, filter, sort or page changes; a stale one is canceled. */
  protected readonly attendees = httpResource(
    () =>
      attendeesRequest(this.event().id, {
        filter: this.filter(),
        sort: this.sort(),
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize(),
      }),
    { parse: parseAttendeePage },
  );

  /** The rows to show: the latest page, kept on screen while the next loads. */
  protected readonly page = linkedSignal<AttendeePage | undefined, AttendeePage>({
    source: () => (this.attendees.hasValue() ? this.attendees.value() : undefined),
    computation: (latest, previous) => latest ?? previous?.value ?? NO_ATTENDEES,
  });

  protected readonly loadError = computed(() => {
    const error = this.attendees.error();
    return error ? describeHttpError(error) : '';
  });

  // Selection survives paging and filtering. The server only sends the
  // current page, so keep each selected attendee, not just its id.
  protected readonly selection = signal<ReadonlyMap<number, Attendee>>(new Map());
  protected readonly selected = computed(() => [...this.selection().values()]);
  protected readonly allOnPageSelected = computed(
    () => this.page().rows.length > 0 && this.page().rows.every((a) => this.selection().has(a.id)),
  );
  protected readonly someOnPageSelected = computed(
    () => !this.allOnPageSelected() && this.page().rows.some((a) => this.selection().has(a.id)),
  );
  protected readonly mailtoSelected = computed(
    () => `mailto:?bcc=${this.selected().map((a) => encodeURIComponent(a.email)).join(',')}`,
  );

  protected readonly trackById = (_: number, attendee: Attendee) => attendee.id;

  private readonly announcer = inject(LiveAnnouncer);

  /** Sorting changes the rows silently, so say what happened. */
  protected onSortChange(sort: Sort): void {
    this.sort.set(sort);
    const column = SORT_LABELS[sort.active] ?? sort.active;
    const order = sort.direction === 'asc' ? 'ascending' : 'descending';
    const message = sort.direction
      ? `Sorted by ${column}, ${order}`
      : 'Sorting removed';
    void this.announcer.announce(message);
  }

  protected onPage(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  protected isSelected(attendee: Attendee): boolean {
    return this.selection().has(attendee.id);
  }

  protected toggle(attendee: Attendee, checked: boolean): void {
    this.select([attendee], checked);
  }

  protected togglePage(checked: boolean): void {
    this.select(this.page().rows, checked);
  }

  protected clearSelection(): void {
    this.selection.set(new Map());
  }

  private select(attendees: readonly Attendee[], checked: boolean): void {
    this.selection.update((current) => {
      const next = new Map(current);
      for (const a of attendees) {
        if (checked) {
          next.set(a.id, a);
        } else {
          next.delete(a.id);
        }
      }
      return next;
    });
  }
}
