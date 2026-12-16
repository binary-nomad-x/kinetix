import { createReducer, on } from '@ngrx/store';
import { CommentsActions } from './comments.actions';
import { commentsAdapter, initialCommentsState, CommentsState } from './comments.state';

/** Reducer for the comments slice. */
export const commentsReducer = createReducer(
  initialCommentsState,
  on(CommentsActions.loadComments, (state): CommentsState => ({ ...state, loading: true, error: null })),
  on(CommentsActions.loadCommentsSuccess, (state, { items }): CommentsState =>
    commentsAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(CommentsActions.loadCommentsFailure, (state, { error }): CommentsState => ({ ...state, loading: false, error })),
  on(CommentsActions.createComments, (state): CommentsState => ({ ...state, loading: true, error: null })),
  on(CommentsActions.createCommentsSuccess, (state, { item }): CommentsState =>
    commentsAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(CommentsActions.createCommentsFailure, (state, { error }): CommentsState => ({ ...state, loading: false, error })),
  on(CommentsActions.updateComments, (state): CommentsState => ({ ...state, loading: true, error: null })),
  on(CommentsActions.updateCommentsSuccess, (state, { item }): CommentsState =>
    commentsAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(CommentsActions.updateCommentsFailure, (state, { error }): CommentsState => ({ ...state, loading: false, error })),
  on(CommentsActions.deleteComments, (state): CommentsState => ({ ...state, loading: true, error: null })),
  on(CommentsActions.deleteCommentsSuccess, (state, { id }): CommentsState => ({
    ...commentsAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(CommentsActions.deleteCommentsFailure, (state, { error }): CommentsState => ({ ...state, loading: false, error })),
  on(CommentsActions.setCommentsFilters, (state, { filters }): CommentsState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(CommentsActions.setCommentsPage, (state, { page, pageSize, total }): CommentsState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(CommentsActions.selectComments, (state, { id }): CommentsState => ({ ...state, selectedId: id })),
  on(CommentsActions.setCurrentUser, (state, { id }): CommentsState => ({ ...state, currentUserId: id })),
  on(CommentsActions.resetComments, (): CommentsState => initialCommentsState),
);
