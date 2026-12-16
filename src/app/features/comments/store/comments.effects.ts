import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { CommentRepository } from '@features/comments/services';
import { CommentsActions } from './comments.actions';

/** Effects that call the comments repository and emit result actions. */
@Injectable()
export class CommentsEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(CommentRepository);

  /** Loads the collection. */
  readonly loadComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentsActions.loadComments),
      switchMap(() =>
        this.repository.getComments().pipe(
          map((items) => CommentsActions.loadCommentsSuccess({ items })),
          catchError((error: unknown) =>
            of(CommentsActions.loadCommentsFailure({ error: toErrorMessage(error, 'Failed to load comments') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentsActions.createComments),
      switchMap(({ item }) =>
        this.repository.createComment(item).pipe(
          map((created) => CommentsActions.createCommentsSuccess({ item: created })),
          catchError((error: unknown) =>
            of(CommentsActions.createCommentsFailure({ error: toErrorMessage(error, 'Failed to create comments') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updateComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentsActions.updateComments),
      switchMap(({ item }) =>
        this.repository.updateComment(item).pipe(
          map((updated) => CommentsActions.updateCommentsSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(CommentsActions.updateCommentsFailure({ error: toErrorMessage(error, 'Failed to update comments') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deleteComments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommentsActions.deleteComments),
      switchMap(({ id }) =>
        this.repository.deleteComment(id).pipe(
          map(() => CommentsActions.deleteCommentsSuccess({ id })),
          catchError((error: unknown) =>
            of(CommentsActions.deleteCommentsFailure({ error: toErrorMessage(error, 'Failed to delete comments') })),
          ),
        ),
      ),
    ),
  );
}
