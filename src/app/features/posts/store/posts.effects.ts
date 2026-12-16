import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { PostService } from '@features/posts/services';
import { toPostError } from '@features/posts/utils';
import * as PostsActions from './posts.actions';

@Injectable()
export class PostsEffects {
  /** Loads all posts through the service. */
  readonly loadPosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.loadPosts),
      mergeMap(() =>
        this.postService.getPosts().pipe(
          map((posts) => PostsActions.loadPostsSuccess({ posts })),
          catchError((error: unknown) => of(PostsActions.loadPostsFailure({ error: toPostError(error) }))),
        ),
      ),
    ),
  );

  /** Creates a post through the service. */
  readonly addPost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.addPost),
      mergeMap(({ post }) =>
        this.postService.addPost(post).pipe(
          map((created) => PostsActions.addPostSuccess({ post: created })),
          catchError((error: unknown) => of(PostsActions.addPostFailure({ error: toPostError(error) }))),
        ),
      ),
    ),
  );

  /** Updates a post through the service. */
  readonly updatePost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.updatePost),
      mergeMap(({ post }) =>
        this.postService.updatePost(post).pipe(
          map((updated) => PostsActions.updatePostSuccess({ post: updated })),
          catchError((error: unknown) => of(PostsActions.updatePostFailure({ error: toPostError(error) }))),
        ),
      ),
    ),
  );

  /** Deletes a post through the service. */
  readonly deletePost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PostsActions.deletePost),
      mergeMap(({ id }) =>
        this.postService.deletePost(id).pipe(
          map(() => PostsActions.deletePostSuccess({ id })),
          catchError((error: unknown) => of(PostsActions.deletePostFailure({ error: toPostError(error) }))),
        ),
      ),
    ),
  );

  constructor(private readonly actions$: Actions, private readonly postService: PostService) {}
}
