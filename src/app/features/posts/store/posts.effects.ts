import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { PostRepository } from '@features/posts/services';
import { PostsActions } from './posts.actions';

/** Effects that call the posts repository and emit result actions. */
@Injectable()
export class PostsEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(PostRepository);

  /** Loads the collection. */
  readonly loadPosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.loadPosts),
      switchMap(() =>
        this.repository.getPosts().pipe(
          map((items) => PostsActions.loadPostsSuccess({ items })),
          catchError((error: unknown) =>
            of(PostsActions.loadPostsFailure({ error: toErrorMessage(error, 'Failed to load posts') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createPosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.createPosts),
      switchMap(({ item }) =>
        this.repository.createPost(item).pipe(
          map((created) => PostsActions.createPostsSuccess({ item: created })),
          catchError((error: unknown) =>
            of(PostsActions.createPostsFailure({ error: toErrorMessage(error, 'Failed to create posts') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updatePosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.updatePosts),
      switchMap(({ item }) =>
        this.repository.updatePost(item).pipe(
          map((updated) => PostsActions.updatePostsSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(PostsActions.updatePostsFailure({ error: toErrorMessage(error, 'Failed to update posts') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deletePosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.deletePosts),
      switchMap(({ id }) =>
        this.repository.deletePost(id).pipe(
          map(() => PostsActions.deletePostsSuccess({ id })),
          catchError((error: unknown) =>
            of(PostsActions.deletePostsFailure({ error: toErrorMessage(error, 'Failed to delete posts') })),
          ),
        ),
      ),
    ),
  );
}
