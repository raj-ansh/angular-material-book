// src/app/events/event-new-page/confirm-discard.ts
import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { CONFIRM } from '../../core/confirm';

/** Implemented by pages that can hold unsaved work. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** Asks before leaving a page with unsaved changes. */
export const confirmDiscardChanges: CanDeactivateFn<HasUnsavedChanges> = (page) =>
  !page.hasUnsavedChanges() ||
  inject(CONFIRM)({
    title: 'Discard this event?',
    message: 'You have unsaved changes. If you leave now, they will be lost.',
    confirmLabel: 'Discard',
    cancelLabel: 'Keep editing',
    destructive: true,
  });
