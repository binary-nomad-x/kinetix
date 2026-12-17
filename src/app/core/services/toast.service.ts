import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { ToastComponent } from '@shared/components';
import { ToastData, ToastOptions, ToastType } from '@shared/models';

const TOAST_ICONS: Record<ToastType, string> = {
  success: 'check_circle',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 3200,
  info: 3800,
  warning: 4500,
  error: 5200,
};

/**
 * Unified toast notifications with consistent styling, icons, auto-dismiss and
 * duplicate suppression. `NotificationService` delegates here for backwards
 * compatibility.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly active = new Map<string, MatSnackBarRef<ToastComponent>>();

  /** Shows a toast; identical messages of the same type are not duplicated. */
  show(
    message: string,
    type: ToastType = 'success',
    options: ToastOptions = {},
  ): MatSnackBarRef<ToastComponent> | null {
    const text = message.trim();
    if (!text) return null;
    const key = `${type}:${text}`;
    const existing = this.active.get(key);
    if (existing) return existing;

    const data: ToastData = { message: text, type, icon: TOAST_ICONS[type] };
    const ref = this.snackBar.openFromComponent(ToastComponent, {
      data,
      duration: options.duration ?? DEFAULT_DURATION[type],
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['app-toast', `app-toast-${type}`],
      politeness: type === 'error' ? 'assertive' : 'polite',
    });
    this.active.set(key, ref);
    ref.afterDismissed().subscribe(() => {
      if (this.active.get(key) === ref) this.active.delete(key);
    });
    return ref;
  }

  /** Shows a success toast. */
  success(message: string, options?: ToastOptions): MatSnackBarRef<ToastComponent> | null {
    return this.show(message, 'success', options);
  }

  /** Shows an error toast. */
  error(message: string, options?: ToastOptions): MatSnackBarRef<ToastComponent> | null {
    return this.show(message, 'error', options);
  }

  /** Shows a warning toast. */
  warning(message: string, options?: ToastOptions): MatSnackBarRef<ToastComponent> | null {
    return this.show(message, 'warning', options);
  }

  /** Shows an informational toast. */
  info(message: string, options?: ToastOptions): MatSnackBarRef<ToastComponent> | null {
    return this.show(message, 'info', options);
  }

  /** Dismisses every visible toast. */
  dismissAll(): void {
    this.snackBar.dismiss();
    this.active.clear();
  }
}
