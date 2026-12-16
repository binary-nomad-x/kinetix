import { inject, Injectable, InjectionToken } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from '@shared/components';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

/** Token identifying one form registered with the pending-changes tracker. */
export const PENDING_CHANGES = new InjectionToken<PendingChangesService>('PendingChangesService');

/** Tracks dirty forms so `unsavedChangesGuard` can warn before navigation. */
@Injectable({ providedIn: 'root' })
export class PendingChangesService {
  private readonly dirty = new Set<string>();

  /** Registers or clears the dirty state of one form. */
  setDirty(key: string, isDirty: boolean): void {
    if (isDirty) {
      this.dirty.add(key);
    } else {
      this.dirty.delete(key);
    }
  }

  /** True when any tracked form has unsaved edits. */
  hasPendingChanges(): boolean {
    return this.dirty.size > 0;
  }
}

/** Warns before leaving a route with unsaved form edits. */
export const unsavedChangesGuard = (): Observable<boolean> => {
  const pending = inject(PendingChangesService);
  const dialog = inject(MatDialog);
  if (!pending.hasPendingChanges()) {
    return of(true);
  }
  const ref = dialog.open(ConfirmDialogComponent, {
    data: {
      title: 'Unsaved changes',
      message: 'You have unsaved changes. Leave without saving?',
      confirmLabel: 'Leave',
    } satisfies ConfirmDialogData,
  });
  return ref.afterClosed().pipe(map((confirmed: boolean | undefined) => confirmed === true));
};
