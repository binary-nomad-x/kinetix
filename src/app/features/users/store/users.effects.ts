import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { UserRepository } from '@features/users/services';
import { UsersActions } from './users.actions';

/** Effects that call the users repository and emit result actions. */
@Injectable()
export class UsersEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(UserRepository);

  /** Loads the collection. */
  readonly loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers),
      switchMap(() =>
        this.repository.getUsers().pipe(
          map((items) => UsersActions.loadUsersSuccess({ items })),
          catchError((error: unknown) =>
            of(UsersActions.loadUsersFailure({ error: toErrorMessage(error, 'Failed to load users') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.createUsers),
      switchMap(({ item }) =>
        this.repository.createUser(item).pipe(
          map((created) => UsersActions.createUsersSuccess({ item: created })),
          catchError((error: unknown) =>
            of(UsersActions.createUsersFailure({ error: toErrorMessage(error, 'Failed to create users') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updateUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateUsers),
      switchMap(({ item }) =>
        this.repository.updateUser(item).pipe(
          map((updated) => UsersActions.updateUsersSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(UsersActions.updateUsersFailure({ error: toErrorMessage(error, 'Failed to update users') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deleteUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.deleteUsers),
      switchMap(({ id }) =>
        this.repository.deleteUser(id).pipe(
          map(() => UsersActions.deleteUsersSuccess({ id })),
          catchError((error: unknown) =>
            of(UsersActions.deleteUsersFailure({ error: toErrorMessage(error, 'Failed to delete users') })),
          ),
        ),
      ),
    ),
  );
}
