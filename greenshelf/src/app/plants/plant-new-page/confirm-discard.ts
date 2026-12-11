// src/app/plants/plant-new-page/confirm-discard.ts — Exercises 13-4, 17-2
import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { CONFIRM } from '../../core/confirm';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const confirmDiscardChanges: CanDeactivateFn<
  HasUnsavedChanges
> = (page) =>
  !page.hasUnsavedChanges() ||
  inject(CONFIRM)({
    title: 'Discard this plant?',
    message:
      'You have unsaved changes. If you leave now, they will be lost.',
    confirmLabel: 'Discard',
    cancelLabel: 'Keep editing',
    destructive: true,
  });
