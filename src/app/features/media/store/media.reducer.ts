import { createReducer, on } from '@ngrx/store';
import { MediaActions } from './media.actions';
import { mediaAdapter, initialMediaState, MediaState } from './media.state';

/** Reducer for the media slice. */
export const mediaReducer = createReducer(
  initialMediaState,
  on(MediaActions.loadMedia, (state): MediaState => ({ ...state, loading: true, error: null })),
  on(MediaActions.loadMediaSuccess, (state, { items }): MediaState =>
    mediaAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(MediaActions.loadMediaFailure, (state, { error }): MediaState => ({ ...state, loading: false, error })),
  on(MediaActions.createMedia, (state): MediaState => ({ ...state, loading: true, error: null })),
  on(MediaActions.createMediaSuccess, (state, { item }): MediaState =>
    mediaAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(MediaActions.createMediaFailure, (state, { error }): MediaState => ({ ...state, loading: false, error })),
  on(MediaActions.updateMedia, (state): MediaState => ({ ...state, loading: true, error: null })),
  on(MediaActions.updateMediaSuccess, (state, { item }): MediaState =>
    mediaAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(MediaActions.updateMediaFailure, (state, { error }): MediaState => ({ ...state, loading: false, error })),
  on(MediaActions.deleteMedia, (state): MediaState => ({ ...state, loading: true, error: null })),
  on(MediaActions.deleteMediaSuccess, (state, { id }): MediaState => ({
    ...mediaAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(MediaActions.deleteMediaFailure, (state, { error }): MediaState => ({ ...state, loading: false, error })),
  on(MediaActions.setMediaFilters, (state, { filters }): MediaState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(MediaActions.setMediaPage, (state, { page, pageSize, total }): MediaState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(MediaActions.selectMedia, (state, { id }): MediaState => ({ ...state, selectedId: id })),
  on(MediaActions.setCurrentUser, (state, { id }): MediaState => ({ ...state, currentUserId: id })),
  on(MediaActions.resetMedia, (): MediaState => initialMediaState),
);
