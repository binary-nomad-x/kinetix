import { createFeatureSelector, createSelector } from '@ngrx/store';
import { commentsAdapter, CommentsState } from './comments.state';
import { COMMENTS_FEATURE_KEY } from '../comments.constants';

/** Feature selector for the comments slice. */
export const selectCommentsState = createFeatureSelector<CommentsState>(COMMENTS_FEATURE_KEY);

/** Entity selectors for comments. */
export const {
  selectAll: selectAllComments,
  selectEntities: selectCommentsEntities,
  selectIds: selectCommentsIds,
  selectTotal: selectCommentsTotal,
} = commentsAdapter.getSelectors(selectCommentsState);

/** True while a comments request is in flight. */
export const selectCommentsLoading = createSelector(selectCommentsState, (state) => state.loading);
/** Latest comments error message. */
export const selectCommentsError = createSelector(selectCommentsState, (state) => state.error);
/** Current comments filters. */
export const selectCommentsFilters = createSelector(selectCommentsState, (state) => state.filters);
/** Current comments pagination. */
export const selectCommentsPagination = createSelector(selectCommentsState, (state) => state.pagination);
/** Currently selected comments id. */
export const selectSelectedCommentsId = createSelector(selectCommentsState, (state) => state.selectedId);
/** One Comment by id. */
export const selectCommentById = (id: string) =>
  createSelector(selectCommentsEntities, (entities) => entities[id]);
