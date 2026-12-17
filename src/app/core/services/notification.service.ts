import { inject, Injectable } from '@angular/core';
import { ToastOptions } from '@shared/models';
import { ToastService } from './toast.service';

/**
 * Backwards-compatible notification facade over the unified `ToastService`.
 * New code can inject either service; both render the same toast UI.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly toast = inject(ToastService);

  /** Shows a success notification. */
  success(message: string, options?: ToastOptions): void {
    this.toast.success(message, options);
  }

  /** Shows an error notification. */
  error(message: string, options?: ToastOptions): void {
    this.toast.error(message, options);
  }

  /** Shows a warning notification. */
  warning(message: string, options?: ToastOptions): void {
    this.toast.warning(message, options);
  }

  /** Shows an informational notification. */
  info(message: string, options?: ToastOptions): void {
    this.toast.info(message, options);
  }
}
