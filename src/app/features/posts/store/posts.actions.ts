import { createAction, props } from '@ngrx/store';
import { Post, PostError } from '@features/posts/models';
import { POSTS_ACTION_TYPES } from '../posts.constants';

/** Requests the full post list. */
export const loadPosts = createAction(POSTS_ACTION_TYPES.loadPosts);
/** Signals a successful post list load. */
export const loadPostsSuccess = createAction(POSTS_ACTION_TYPES.loadPostsSuccess, props<{ posts: Post[] }>());
/** Signals a failed post list load. */
export const loadPostsFailure = createAction(POSTS_ACTION_TYPES.loadPostsFailure, props<{ error: PostError }>());

/** Requests creation of a post. */
export const addPost = createAction(POSTS_ACTION_TYPES.addPost, props<{ post: Post }>());
/** Signals a successful post creation. */
export const addPostSuccess = createAction(POSTS_ACTION_TYPES.addPostSuccess, props<{ post: Post }>());
/** Signals a failed post creation. */
export const addPostFailure = createAction(POSTS_ACTION_TYPES.addPostFailure, props<{ error: PostError }>());

/** Requests an update of an existing post. */
export const updatePost = createAction(POSTS_ACTION_TYPES.updatePost, props<{ post: Post }>());
/** Signals a successful post update. */
export const updatePostSuccess = createAction(POSTS_ACTION_TYPES.updatePostSuccess, props<{ post: Post }>());
/** Signals a failed post update. */
export const updatePostFailure = createAction(POSTS_ACTION_TYPES.updatePostFailure, props<{ error: PostError }>());

/** Requests deletion of a post. */
export const deletePost = createAction(POSTS_ACTION_TYPES.deletePost, props<{ id: number | string }>());
/** Signals a successful post deletion. */
export const deletePostSuccess = createAction(POSTS_ACTION_TYPES.deletePostSuccess, props<{ id: number | string }>());
/** Signals a failed post deletion. */
export const deletePostFailure = createAction(POSTS_ACTION_TYPES.deletePostFailure, props<{ error: PostError }>());
