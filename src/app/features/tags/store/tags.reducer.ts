import { createReducer, on } from '@ngrx/store';
import { TagsActions } from './tags.actions';
import { tagsAdapter, initialTagsState, TagsState } from './tags.state';

/** Reducer for the tags slice. */
export const tagsReducer = createReducer(
  initialTagsState,
  on(TagsActions.loadTags, (state): TagsState => ({ ...state, loading: true, error: null })),
  on(TagsActions.loadTagsSuccess, (state, { items }): TagsState =>
    tagsAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(TagsActions.loadTagsFailure, (state, { error }): TagsState => ({ ...state, loading: false, error })),
  on(TagsActions.createTags, (state): TagsState => ({ ...state, loading: true, error: null })),
  on(TagsActions.createTagsSuccess, (state, { item }): TagsState =>
    tagsAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(TagsActions.createTagsFailure, (state, { error }): TagsState => ({ ...state, loading: false, error })),
  on(TagsActions.updateTags, (state): TagsState => ({ ...state, loading: true, error: null })),
  on(TagsActions.updateTagsSuccess, (state, { item }): TagsState =>
    tagsAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(TagsActions.updateTagsFailure, (state, { error }): TagsState => ({ ...state, loading: false, error })),
  on(TagsActions.deleteTags, (state): TagsState => ({ ...state, loading: true, error: null })),
  on(TagsActions.deleteTagsSuccess, (state, { id }): TagsState => ({
    ...tagsAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(TagsActions.deleteTagsFailure, (state, { error }): TagsState => ({ ...state, loading: false, error })),
  on(TagsActions.setTagsFilters, (state, { filters }): TagsState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(TagsActions.setTagsPage, (state, { page, pageSize, total }): TagsState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(TagsActions.selectTags, (state, { id }): TagsState => ({ ...state, selectedId: id })),
  on(TagsActions.setCurrentUser, (state, { id }): TagsState => ({ ...state, currentUserId: id })),
  on(TagsActions.resetTags, (): TagsState => initialTagsState),
);
