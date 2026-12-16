import { createFeatureSelector, createSelector } from '@ngrx/store';
import { tagsAdapter, TagsState } from './tags.state';
import { TAGS_FEATURE_KEY } from '../tags.constants';

/** Feature selector for the tags slice. */
export const selectTagsState = createFeatureSelector<TagsState>(TAGS_FEATURE_KEY);

/** Entity selectors for tags. */
export const {
  selectAll: selectAllTags,
  selectEntities: selectTagsEntities,
  selectIds: selectTagsIds,
  selectTotal: selectTagsTotal,
} = tagsAdapter.getSelectors(selectTagsState);

/** True while a tags request is in flight. */
export const selectTagsLoading = createSelector(selectTagsState, (state) => state.loading);
/** Latest tags error message. */
export const selectTagsError = createSelector(selectTagsState, (state) => state.error);
/** Current tags filters. */
export const selectTagsFilters = createSelector(selectTagsState, (state) => state.filters);
/** Current tags pagination. */
export const selectTagsPagination = createSelector(selectTagsState, (state) => state.pagination);
/** Currently selected tags id. */
export const selectSelectedTagsId = createSelector(selectTagsState, (state) => state.selectedId);
/** One Tag by id. */
export const selectTagById = (id: string) =>
  createSelector(selectTagsEntities, (entities) => entities[id]);
