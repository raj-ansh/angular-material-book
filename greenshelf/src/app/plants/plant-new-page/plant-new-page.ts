// src/app/plants/plant-new-page/plant-new-page.ts
import { Component, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PlantForm } from '../plant-form/plant-form';
import { HasUnsavedChanges } from './confirm-discard';

@Component({
  selector: 'app-plant-new-page',
  imports: [PlantForm],
  template: `<app-plant-form
    (saved)="onSaved($event)"
    (closed)="cancel()"
  />`,
})
export class PlantNewPage implements HasUnsavedChanges {
  private readonly router = inject(Router);
  private readonly form = viewChild.required(PlantForm);
  private saved = false;

  hasUnsavedChanges(): boolean {
    return !this.saved && this.form().isDirty();
  }

  protected onSaved(plantId: number): void {
    this.saved = true;
    void this.router.navigate(['/plants', plantId]);
  }

  protected cancel(): void {
    void this.router.navigate(['/plants']);
  }
}
