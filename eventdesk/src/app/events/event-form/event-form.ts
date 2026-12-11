// src/app/events/event-form/event-form.ts
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { TextFieldModule } from '@angular/cdk/text-field';
import { Component, computed, inject, output, signal } from '@angular/core';
import {
  apply, FieldTree, form, FormField, FormRoot, TreeValidationResult,
} from '@angular/forms/signals';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { describeHttpError, hasStatus } from '../../api/problem';
import { CLOCK } from '../../core/clock';
import { EventCategory } from '../event.model';
import { EventStore } from '../event-store';
import {
  EventDraft, eventDraftSchema, emptyDraft, isWeekend, schedulingSchema, startOfDay, TITLE_MAX,
  toNewEvent,
} from '../event-draft';
import { DUPLICATE_TITLE_MESSAGE, validateUniqueTitle } from '../unique-title';
import { KNOWN_VENUES, matchVenues } from '../venues';

/**
 * Material's date and time inputs add their own validation errors (without
 * messages) when the text cannot be parsed or breaks a min/max/filter limit.
 */
const MATERIAL_CONTROL_MESSAGES: Record<string, string> = {
  matDatepickerParse: 'Enter a date such as 5/3/2027.',
  matDatepickerMin: 'Choose today or a later date.',
  matDatepickerFilter: 'Events run on weekdays only.',
  matTimepickerParse: 'Enter a time such as 9:30 AM.',
  matTimepickerMin: 'Start at 8:00 AM or later.',
  matTimepickerMax: 'Start by 6:00 PM.',
};

interface CategoryGroup {
  label: string;
  options: { value: EventCategory; label: string }[];
}

@Component({
  selector: 'app-event-form',
  imports: [
    FormField,
    FormRoot,
    TextFieldModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatTimepickerModule,
  ],
  templateUrl: './event-form.html',
  styleUrl: './event-form.scss',
})
export class EventForm {
  private readonly store = inject(EventStore);
  private readonly clock = inject(CLOCK);

  /** Emitted with the new event's id after a successful save. */
  readonly saved = output<number>();
  /** Emitted when the user leaves the form without saving. */
  readonly closed = output<void>();

  protected readonly titleMax = TITLE_MAX;
  protected readonly separatorKeys = [ENTER, COMMA] as const;
  protected readonly categoryGroups: readonly CategoryGroup[] = [
    {
      label: 'Learning',
      options: [
        { value: 'workshop', label: 'Workshop' },
        { value: 'talk', label: 'Talk' },
        { value: 'training', label: 'Training' },
      ],
    },
    { label: 'Community', options: [{ value: 'social', label: 'Social' }] },
  ];

  /** The earliest date the picker offers. */
  protected readonly today = startOfDay(this.clock());

  /** The single source of truth for the form's data. */
  protected readonly model = signal<EventDraft>(emptyDraft());

  protected readonly eventForm = form(
    this.model,
    (draft) => {
      apply(draft, eventDraftSchema);
      apply(draft, schedulingSchema(this.today));
      validateUniqueTitle(draft.title);
    },
    {
    submission: {
      action: (f) => this.persist(f),
      onInvalid: (f) => f().errorSummary()[0]?.fieldTree().focusBoundControl(),
    },
  },
  );

  /** The picker grays out weekends; the schema also rejects them. */
  protected readonly isWeekday = (date: Date | null): boolean => !date || !isWeekend(date);

  /** Slider label, e.g. 90 → "1 h 30 min". An arrow function, because
   *  mat-slider calls displayWith without `this`. */
  protected readonly formatDuration = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
  };

  /** Why the last save failed, when the problem was not with a field. */
  protected readonly saveError = signal('');

  /** True once the user has changed any field. */
  readonly isDirty = computed(() => this.eventForm().dirty());

  protected readonly venueOptions = computed(() =>
    matchVenues(KNOWN_VENUES, this.model().venue),
  );

  /** The first error message for a field, for <mat-error>. */
  protected errorText(field: FieldTree<unknown>): string {
    const errors = field().errors();
    // A control's own error (e.g. text it could not parse) explains the problem
    // best, so it wins over our schema messages such as "Choose a date."
    return (
      errors.map((e) => MATERIAL_CONTROL_MESSAGES[e.kind]).find(Boolean) ??
      errors.find((e) => e.message)?.message ??
      ''
    );
  }

  addTag(event: MatChipInputEvent): void {
    const tag = event.value.trim().toLowerCase();
    if (tag && !this.model().tags.includes(tag)) {
      this.eventForm.tags().value.update((tags) => [...tags, tag]);
    }
    this.eventForm.tags().markAsTouched();
    event.chipInput.clear();
  }

  removeTag(tag: string): void {
    this.eventForm.tags().value.update((tags) => tags.filter((t) => t !== tag));
  }

  private async persist(f: FieldTree<EventDraft>): Promise<TreeValidationResult> {
    this.saveError.set('');
    try {
      const created = await this.store.create(toNewEvent(f().value()));
      this.saved.emit(created.id);
      return undefined;
    } catch (error) {
      // The server has the final say on unique titles: the check while
      // typing may not have finished, or someone else may have just saved.
      if (hasStatus(error, 409)) {
        return { fieldTree: f.title, kind: 'duplicateTitle', message: DUPLICATE_TITLE_MESSAGE };
      }
      this.saveError.set(`Couldn’t save the event. ${describeHttpError(error)}`);
      return undefined;
    }
  }
}
