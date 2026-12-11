// src/app/events/event-new-page/event-new-page.ts
import { Component, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EventForm } from '../event-form/event-form';
import { HasUnsavedChanges } from './confirm-discard';

@Component({
  selector: 'app-event-new-page',
  imports: [EventForm],
  template: `<app-event-form (saved)="onSaved($event)" (closed)="cancel()" />`,
})
export class EventNewPage implements HasUnsavedChanges {
  private readonly router = inject(Router);
  private readonly form = viewChild.required(EventForm);
  private saved = false;

  hasUnsavedChanges(): boolean {
    return !this.saved && this.form().isDirty();
  }

  protected onSaved(eventId: number): void {
    this.saved = true;
    void this.router.navigate(['/events', eventId]);
  }

  protected cancel(): void {
    void this.router.navigate(['/events']);
  }
}
