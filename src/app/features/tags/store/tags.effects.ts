import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { TagRepository } from '@features/tags/services';
import { TagsActions } from './tags.actions';

/** Effects that call the tags repository and emit result actions. */
@Injectable()
export class TagsEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(TagRepository);

  /** Loads the collection. */
  readonly loadTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.loadTags),
      switchMap(() =>
        this.repository.getTags().pipe(
          map((items) => TagsActions.loadTagsSuccess({ items })),
          catchError((error: unknown) =>
            of(TagsActions.loadTagsFailure({ error: toErrorMessage(error, 'Failed to load tags') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.createTags),
      switchMap(({ item }) =>
        this.repository.createTag(item).pipe(
          map((created) => TagsActions.createTagsSuccess({ item: created })),
          catchError((error: unknown) =>
            of(TagsActions.createTagsFailure({ error: toErrorMessage(error, 'Failed to create tags') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updateTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.updateTags),
      switchMap(({ item }) =>
        this.repository.updateTag(item).pipe(
          map((updated) => TagsActions.updateTagsSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(TagsActions.updateTagsFailure({ error: toErrorMessage(error, 'Failed to update tags') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deleteTags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TagsActions.deleteTags),
      switchMap(({ id }) =>
        this.repository.deleteTag(id).pipe(
          map(() => TagsActions.deleteTagsSuccess({ id })),
          catchError((error: unknown) =>
            of(TagsActions.deleteTagsFailure({ error: toErrorMessage(error, 'Failed to delete tags') })),
          ),
        ),
      ),
    ),
  );
}
