import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { SettingsRepository } from '@features/settings/services';
import { SettingsActions } from './settings.actions';

/** Effects that call the settings repository. */
@Injectable()
export class SettingsEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(SettingsRepository);

  /** Loads site settings. */
  readonly load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.loadSettings),
      switchMap(() =>
        this.repository.getSettings().pipe(
          map((settings) => SettingsActions.loadSettingsSuccess({ settings })),
          catchError((error: unknown) =>
            of(SettingsActions.loadSettingsFailure({ error: toErrorMessage(error, 'Failed to load settings') })),
          ),
        ),
      ),
    ),
  );

  /** Persists site settings. */
  readonly update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.updateSettings),
      switchMap(({ settings }) =>
        this.repository.updateSettings(settings).pipe(
          map((updated) => SettingsActions.updateSettingsSuccess({ settings: updated })),
          catchError((error: unknown) =>
            of(SettingsActions.updateSettingsFailure({ error: toErrorMessage(error, 'Failed to save settings') })),
          ),
        ),
      ),
    ),
  );
}
