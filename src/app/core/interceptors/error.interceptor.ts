import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '@env/environment';
import { normalizeApiError } from '@core/api';
import { NotificationService } from '@core/services';
import { catchError, throwError } from 'rxjs';

/**
 * Normalises every HTTP failure to `ApiError` and surfaces non-validation
 * failures (500/network/403/404) via the snackbar. 422 is left for forms.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (environment.useMockApi) {
        return throwError(() => error); // mock layer reports its own errors
      }
      const apiError = normalizeApiError(error);
      if (apiError.status !== 422) {
        notify.error(apiError.message);
      }
      return throwError(() => apiError);
    }),
  );
};
