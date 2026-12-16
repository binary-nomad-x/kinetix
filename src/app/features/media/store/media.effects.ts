import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { MediaRepository } from '@features/media/services';
import { MediaActions } from './media.actions';

/** Effects that call the media repository and emit result actions. */
@Injectable()
export class MediaEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(MediaRepository);

  /** Loads the collection. */
  readonly loadMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MediaActions.loadMedia),
      switchMap(() =>
        this.repository.getMedia().pipe(
          map((items) => MediaActions.loadMediaSuccess({ items })),
          catchError((error: unknown) =>
            of(MediaActions.loadMediaFailure({ error: toErrorMessage(error, 'Failed to load media') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MediaActions.createMedia),
      switchMap(({ item }) =>
        this.repository.uploadMedia(item).pipe(
          map((created) => MediaActions.createMediaSuccess({ item: created })),
          catchError((error: unknown) =>
            of(MediaActions.createMediaFailure({ error: toErrorMessage(error, 'Failed to create media') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updateMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MediaActions.updateMedia),
      switchMap(({ item }) =>
        this.repository.updateMedia(item).pipe(
          map((updated) => MediaActions.updateMediaSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(MediaActions.updateMediaFailure({ error: toErrorMessage(error, 'Failed to update media') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deleteMedia$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MediaActions.deleteMedia),
      switchMap(({ id }) =>
        this.repository.deleteMedia(id).pipe(
          map(() => MediaActions.deleteMediaSuccess({ id })),
          catchError((error: unknown) =>
            of(MediaActions.deleteMediaFailure({ error: toErrorMessage(error, 'Failed to delete media') })),
          ),
        ),
      ),
    ),
  );
}
