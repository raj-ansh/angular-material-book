// src/app/plants/plant-form/plant-form.ts — Exercises 10-1 to 10-3,
// 11-3, 11-4, 12-1 to 12-3, 18-2, 18-3
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { TextFieldModule } from '@angular/cdk/text-field';
import {
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  apply,
  FieldTree,
  form,
  FormField,
  FormRoot,
  TreeValidationResult,
} from '@angular/forms/signals';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import {
  MatChipInputEvent,
  MatChipsModule,
} from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { describeHttpError, hasStatus } from '../../api/problem';
import { CLOCK } from '../../core/clock';
import {
  INDOOR_LOCATIONS,
  LOCATION_LABELS,
  OUTDOOR_LOCATIONS,
  startOfDay,
} from '../plant.model';
import {
  emptyDraft,
  NAME_MAX,
  PlantDraft,
  plantDraftSchema,
  toNewPlant,
  wateringDateSchema,
} from '../plant-draft';
import { PlantStore } from '../plant-store';
import { matchSpecies } from '../species';
import {
  DUPLICATE_NAME_MESSAGE,
  validateUniqueName,
} from '../unique-name';

/** Messages for errors that Material's own controls report. */
const CONTROL_MESSAGES: Record<string, string> = {
  matDatepickerParse: 'Enter a date such as 3/5/2027.',
  matDatepickerMax: 'Choose today or an earlier date.',
  matTimepickerParse: 'Enter a time such as 8:30 AM.',
  matTimepickerMin: 'Choose 7:00 AM or later.',
  matTimepickerMax: 'Choose 9:00 PM or earlier.',
};

@Component({
  selector: 'app-plant-form',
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
  templateUrl: './plant-form.html',
  styleUrl: './plant-form.scss',
})
export class PlantForm {
  private readonly store = inject(PlantStore);
  private readonly today = startOfDay(inject(CLOCK)());

  readonly saved = output<number>();
  readonly closed = output<void>();

  protected readonly nameMax = NAME_MAX;
  protected readonly separatorKeys = [ENTER, COMMA] as const;
  protected readonly locationGroups = [
    { label: 'Indoors', locations: INDOOR_LOCATIONS },
    { label: 'Outdoors', locations: OUTDOOR_LOCATIONS },
  ];
  protected readonly labels = LOCATION_LABELS;

  protected readonly model = signal<PlantDraft>(emptyDraft(this.today));

  protected readonly plantForm = form(
    this.model,
    (draft) => {
      apply(draft, plantDraftSchema);
      apply(draft, wateringDateSchema(this.today));
      validateUniqueName(draft.name, draft.location);
    },
    {
      submission: {
        action: (f) => this.persist(f),
        onInvalid: (f) =>
          f().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly saveError = signal('');
  readonly isDirty = computed(() => this.plantForm().dirty());

  protected readonly speciesOptions = computed(() =>
    matchSpecies(this.model().species),
  );

  protected readonly formatPot = (cm: number) => `${cm} cm`;

  protected errorText(field: FieldTree<unknown>): string {
    const errors = field().errors();
    return (
      errors.map((e) => CONTROL_MESSAGES[e.kind]).find(Boolean) ??
      errors.find((e) => e.message)?.message ??
      ''
    );
  }

  /** Adds a tag in lower case, once (Exercise 10-3). */
  addTag(event: MatChipInputEvent): void {
    const tag = event.value.trim().toLowerCase();
    if (tag && !this.model().tags.includes(tag)) {
      this.plantForm.tags().value.update((tags) => [...tags, tag]);
    }
    event.chipInput.clear();
  }

  removeTag(tag: string): void {
    this.plantForm
      .tags()
      .value.update((tags) => tags.filter((t) => t !== tag));
  }

  private async persist(
    f: FieldTree<PlantDraft>,
  ): Promise<TreeValidationResult> {
    this.saveError.set('');
    try {
      const created = await this.store.create(toNewPlant(f().value()));
      this.saved.emit(created.id);
      return undefined;
    } catch (error) {
      if (hasStatus(error, 409)) {
        return {
          fieldTree: f.name,
          kind: 'duplicateName',
          message: DUPLICATE_NAME_MESSAGE,
        };
      }
      // Keep the user's input; say what went wrong (Exercise 18-2).
      this.saveError.set(
        `Couldn’t save the plant. ${describeHttpError(error)}`,
      );
      return undefined;
    }
  }
}
