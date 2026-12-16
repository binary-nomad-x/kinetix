import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { ToastType } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);

  /** Shows a toast with the requested visual variant. */
  showToast(
    message: string,
    type: ToastType = 'success',
    action: string = '',
    config: Partial<MatSnackBarConfig> = {},
  ): void {
    const defaultConfig: MatSnackBarConfig = {
      duration: 3500,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['custom-toast', `toast-${type}`],
      politeness: 'polite',
    };

    this.snackBar.open(message, action, { ...defaultConfig, ...config });
  }

  /** Shows a success toast. */
  success(message: string, action?: string): void {
    this.showToast(message, 'success', action ?? '');
  }

  /** Shows an error toast. */
  error(message: string, action?: string): void {
    this.showToast(message, 'error', action ?? 'Dismiss');
  }

  /** Shows a warning toast. */
  warning(message: string, action?: string): void {
    this.showToast(message, 'warning', action ?? '');
  }
}
