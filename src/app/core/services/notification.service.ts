import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

/** Centralised snackbar notifications for success, error, warning, and info. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  private show(message: string, kind: string, action: string): void {
    const config: MatSnackBarConfig = {
      duration: 3500,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['custom-snackbar', `snackbar-${kind}`],
      politeness: 'polite',
    };
    this.snackBar.open(message, action, config);
  }

  /** Shows a success notification. */
  success(message: string, action = 'Close'): void {
    this.show(message, 'success', action);
  }

  /** Shows an error notification. */
  error(message: string, action = 'Dismiss'): void {
    this.show(message, 'error', action);
  }

  /** Shows a warning notification. */
  warning(message: string, action = 'Close'): void {
    this.show(message, 'warning', action);
  }

  /** Shows an informational notification. */
  info(message: string, action = 'Close'): void {
    this.show(message, 'info', action);
  }
}
