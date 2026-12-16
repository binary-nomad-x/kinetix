import { Action, createReducer, on } from '@ngrx/store';
import * as PostsActions from './posts.actions';
import { initialPostsState, PostsState } from './posts.state';

const postsReducerInternal = createReducer(
  initialPostsState,
  on(PostsActions.loadPostsSuccess, (state, { posts }): PostsState => ({ ...state, posts, error: null })),
  on(PostsActions.loadPostsFailure, (state, { error }): PostsState => ({ ...state, error })),

  on(PostsActions.addPostSuccess, (state, { post }): PostsState => ({
    ...state,
    posts: [...state.posts, post],
    error: null,
  })),
  on(PostsActions.addPostFailure, (state, { error }): PostsState => ({ ...state, error })),

  on(PostsActions.updatePostSuccess, (state, { post }): PostsState => ({
    ...state,
    posts: state.posts.map((current) => (current.id === post.id ? post : current)),
    error: null,
  })),
  on(PostsActions.updatePostFailure, (state, { error }): PostsState => ({ ...state, error })),

  on(PostsActions.deletePostSuccess, (state, { id }): PostsState => ({
    ...state,
    posts: state.posts.filter((post) => post.id !== id),
    error: null,
  })),
  on(PostsActions.deletePostFailure, (state, { error }): PostsState => ({ ...state, error })),
);

/** Reducer for the posts feature slice. */
export function postsReducer(state: PostsState | undefined, action: Action): PostsState {
  return postsReducerInternal(state, action);
}
