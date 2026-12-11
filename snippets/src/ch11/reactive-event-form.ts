// src/ch11/reactive-event-form.ts — the same rules with typed reactive forms
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { map } from 'rxjs';

type Category = 'workshop' | 'talk' | 'social' | 'training';

/** Control-level validator: at most `max` items in an array value. */
export function maxItems(max: number): ValidatorFn {
  return (control: AbstractControl<string[]>): ValidationErrors | null =>
    control.value.length > max ? { maxItems: { max, actual: control.value.length } } : null;
}

/** Group-level validator: training sessions need a description. */
export const trainingNeedsDescription: ValidatorFn = (group) => {
  const category = group.get('category')?.value;
  const description = (group.get('description')?.value ?? '').trim();
  return category === 'training' && !description ? { descriptionRequired: true } : null;
};

@Component({
  selector: 'app-reactive-event-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-form-field>
        <mat-label>Title</mat-label>
        <input matInput formControlName="title" />
        @if (form.controls.title.hasError('required')) {
          <mat-error>Enter a title.</mat-error>
        } @else if (form.controls.title.hasError('minlength')) {
          <mat-error>Use at least 4 characters.</mat-error>
        }
      </mat-form-field>
      <mat-form-field>
        <mat-label>Category</mat-label>
        <mat-select formControlName="category">
          <mat-option value="workshop">Workshop</mat-option>
          <mat-option value="training">Training</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Description</mat-label>
        <textarea matInput formControlName="description"></textarea>
      </mat-form-field>
      @if (form.hasError('descriptionRequired') && form.touched) {
        <p class="group-error" role="alert">Training sessions need a description.</p>
      }
      <mat-form-field>
        <mat-label>Capacity</mat-label>
        <input matInput type="number" formControlName="capacity" />
      </mat-form-field>
      <button matButton="filled" type="submit">Create event</button>
      <p class="status">{{ status() }}</p>
    </form>
  `,
})
export class ReactiveEventForm {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group(
    {
      title: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(80)]],
      category: this.fb.control<Category | null>(null, Validators.required),
      description: [''],
      capacity: this.fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.max(500)]),
      tags: this.fb.control<string[]>([], maxItems(5)),
      organizerEmail: ['', [Validators.required, Validators.email]],
    },
    { validators: trainingNeedsDescription },
  );

  readonly saved: ReturnType<typeof this.form.getRawValue>[] = [];

  /** Observable-based state, turned into a signal for the template. */
  readonly status = toSignal(this.form.statusChanges.pipe(map((s) => `Form is ${s.toLowerCase()}`)), {
    initialValue: 'Form is invalid',
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.push(this.form.getRawValue());
    this.form.reset();
  }
}
