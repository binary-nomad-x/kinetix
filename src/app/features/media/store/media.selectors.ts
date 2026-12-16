import { createFeatureSelector, createSelector } from '@ngrx/store';
import { mediaAdapter, MediaState } from './media.state';
import { MEDIA_FEATURE_KEY } from '../media.constants';

/** Feature selector for the media slice. */
export const selectMediaState = createFeatureSelector<MediaState>(MEDIA_FEATURE_KEY);

/** Entity selectors for media. */
export const {
  selectAll: selectAllMedia,
  selectEntities: selectMediaEntities,
  selectIds: selectMediaIds,
  selectTotal: selectMediaTotal,
} = mediaAdapter.getSelectors(selectMediaState);

/** True while a media request is in flight. */
export const selectMediaLoading = createSelector(selectMediaState, (state) => state.loading);
/** Latest media error message. */
export const selectMediaError = createSelector(selectMediaState, (state) => state.error);
/** Current media filters. */
export const selectMediaFilters = createSelector(selectMediaState, (state) => state.filters);
/** Current media pagination. */
export const selectMediaPagination = createSelector(selectMediaState, (state) => state.pagination);
/** Currently selected media id. */
export const selectSelectedMediaId = createSelector(selectMediaState, (state) => state.selectedId);
/** One MediaItem by id. */
export const selectMediaItemById = (id: string) =>
  createSelector(selectMediaEntities, (entities) => entities[id]);
