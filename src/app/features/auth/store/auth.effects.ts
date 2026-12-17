import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from '@core/services';
import { toErrorMessage } from '@shared/utils';
import { AuthActions } from './auth.actions';

/** Effects that delegate authentication to the core AuthService. */
@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly auth = inject(AuthService);

  /** Attempts a mock login. */
  readonly login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password }) =>
        this.auth.login(email, password).pipe(
          map((user) =>
            user
              ? AuthActions.loginSuccess({ user, token: this.auth.getToken() ?? '' })
              : AuthActions.loginFailure({ error: 'Invalid credentials.' }),
          ),
          catchError((error: unknown) =>
            of(AuthActions.loginFailure({ error: toErrorMessage(error, 'Login failed') })),
          ),
        ),
      ),
    ),
  );
}
