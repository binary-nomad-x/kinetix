import { createFeatureSelector, createSelector } from '@ngrx/store';
import { postsAdapter, PostsState } from './posts.state';
import { POSTS_FEATURE_KEY } from '../posts.constants';

/** Feature selector for the posts slice. */
export const selectPostsState = createFeatureSelector<PostsState>(POSTS_FEATURE_KEY);

/** Entity selectors for posts. */
export const {
  selectAll: selectAllPosts,
  selectEntities: selectPostsEntities,
  selectIds: selectPostsIds,
  selectTotal: selectPostsTotal,
} = postsAdapter.getSelectors(selectPostsState);

/** True while a posts request is in flight. */
export const selectPostsLoading = createSelector(selectPostsState, (state) => state.loading);
/** Latest posts error message. */
export const selectPostsError = createSelector(selectPostsState, (state) => state.error);
/** Current posts filters. */
export const selectPostsFilters = createSelector(selectPostsState, (state) => state.filters);
/** Current posts pagination. */
export const selectPostsPagination = createSelector(selectPostsState, (state) => state.pagination);
/** Currently selected posts id. */
export const selectSelectedPostsId = createSelector(selectPostsState, (state) => state.selectedId);
/** One Post by id. */
export const selectPostById = (id: string) =>
  createSelector(selectPostsEntities, (entities) => entities[id]);
