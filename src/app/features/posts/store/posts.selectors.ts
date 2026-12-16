import { createFeatureSelector, createSelector } from '@ngrx/store';
import { POSTS_FEATURE_KEY } from '../posts.constants';
import { PostsState } from './posts.state';

/** Selects the posts feature state. */
export const selectPostsState = createFeatureSelector<PostsState>(POSTS_FEATURE_KEY);
/** Selects every post in the collection. */
export const selectAllPosts = createSelector(selectPostsState, (state) => state.posts);
/** Selects the latest posts error, if any. */
export const selectPostsError = createSelector(selectPostsState, (state) => state.error);
/** Selects a single post by id. */
export const selectPostById = (id: number | string) =>
  createSelector(selectAllPosts, (posts) => posts.find((post) => String(post.id) === String(id)));
