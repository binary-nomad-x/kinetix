import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, throwError } from 'rxjs';
import { API } from '@core/api';
import { AuthService } from '@core/services';

/** Endpoints that must never receive a Bearer header nor trigger 401 logout. */
const AUTH_PATHS: readonly string[] = [
  API.auth.login,
  API.auth.register,
  API.auth.refresh,
  API.auth.forgotPassword,
  API.auth.resetPassword,
];

/** Attaches the JWT and handles 401 responses with a single logout redirect. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isAuthCall = AUTH_PATHS.some((path) => req.url.includes(path));

  const request =
    !isAuthCall && auth.hasToken()
      ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.getToken()}` } })
      : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthCall) {
        // Expired/invalid token: clear the session once and return to login.
        auth.clearSession();
        void router.navigate(['/admin/login'], {
          queryParams: { returnUrl: router.url },
        });
        return EMPTY;
      }
      return throwError(() => error);
    }),
  );
};
