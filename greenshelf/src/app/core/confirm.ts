// src/app/core/confirm.ts
import { inject, InjectionToken } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ConfirmDialog, ConfirmRequest } from './confirm-dialog';

export type { ConfirmRequest } from './confirm-dialog';

export type ConfirmFn = (
  request: ConfirmRequest,
) => boolean | Promise<boolean>;

/**
 * Asks the user a yes/no question in a Material dialog and resolves to their
 * answer. Tests provide a fake through this token.
 */
export const CONFIRM = new InjectionToken<ConfirmFn>('CONFIRM', {
  providedIn: 'root',
  factory: () => {
    const dialog = inject(MatDialog);
    return (request: ConfirmRequest) =>
      firstValueFrom(
        dialog
          .open<ConfirmDialog, ConfirmRequest, boolean>(ConfirmDialog, {
            data: request,
            role: 'alertdialog',
            width: '400px',
          })
          .afterClosed(),
      ).then((answer) => answer === true);
  },
});
