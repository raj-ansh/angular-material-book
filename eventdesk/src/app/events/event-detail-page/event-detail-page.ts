// src/app/events/event-detail-page/event-detail-page.ts
import { DatePipe } from '@angular/common';
import { Component, computed, DOCUMENT, inject, input } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { describeHttpError } from '../../api/problem';
import { CONFIRM } from '../../core/confirm';
import { FavoritesStore } from '../../core/favorites-store';
import { availabilityLabel, EventDetail } from '../event.model';
import { EventStore } from '../event-store';
import { ShareResult, ShareSheet, ShareSheetData } from './share-sheet';

@Component({
  selector: 'app-event-detail-page',
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTabsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './event-detail-page.html',
  styleUrl: './event-detail-page.scss',
})
export class EventDetailPage {
  private readonly favorites = inject(FavoritesStore);
  private readonly store = inject(EventStore);
  private readonly router = inject(Router);
  private readonly confirm = inject(CONFIRM);
  private readonly snackBar = inject(MatSnackBar);
  private readonly bottomSheet = inject(MatBottomSheet);
  private readonly document = inject(DOCUMENT);

  /** Provided by the route's resolver through component input binding. */
  readonly event = input.required<EventDetail>();

  protected readonly tabs = [
    { path: 'overview', label: 'Overview' },
    { path: 'agenda', label: 'Agenda' },
    { path: 'attendees', label: 'Attendees' },
  ] as const;

  protected readonly availability = computed(() => availabilityLabel(this.event()));
  protected readonly favorite = computed(() => this.favorites.has(this.event().id));

  protected toggleFavorite(): void {
    this.favorites.toggle(this.event().id);
  }

  protected share(): void {
    const event = this.event();
    const url = new URL(`/events/${event.id}`, this.document.baseURI).href;
    this.bottomSheet
      .open<ShareSheet, ShareSheetData, ShareResult>(ShareSheet, { data: { title: event.title, url } })
      .afterDismissed()
      .subscribe((result) => {
        if (result === 'copied') {
          this.snackBar.open('Link copied to the clipboard.', undefined, { duration: 4000 });
        } else if (result === 'copy-failed') {
          this.snackBar.open('Could not copy the link. Copy it from the address bar.', 'OK');
        }
      });
  }

  protected async deleteEvent(): Promise<void> {
    const event = this.event();
    const confirmed = await this.confirm({
      title: 'Delete this event?',
      message: `“${event.title}” and its ${event.registered} registrations will be removed.`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    try {
      await this.store.remove(event.id);
    } catch (error) {
      this.snackBar.open(`Couldn’t delete the event. ${describeHttpError(error)}`, 'OK');
      return;
    }
    await this.router.navigate(['/events']);
    this.snackBar
      .open(`Deleted “${event.title}”.`, 'Undo', { duration: 8000 })
      .onAction()
      .subscribe(() => void this.undoDelete(event));
  }

  private async undoDelete(event: EventDetail): Promise<void> {
    try {
      await this.store.restore(event);
    } catch (error) {
      this.snackBar.open(`Couldn’t restore the event. ${describeHttpError(error)}`, 'OK');
    }
  }
}
