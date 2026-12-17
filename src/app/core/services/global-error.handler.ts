import { ErrorHandler, inject, Injectable } from '@angular/core';
import { NotificationService } from './notification.service';

/** Last-resort handler for errors outside NgRx effects and interceptors. */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly notify = inject(NotificationService);

  handleError(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[GlobalErrorHandler]', error);
    this.notify.error(message.slice(0, 120) || 'Unexpected error');
  }
}
