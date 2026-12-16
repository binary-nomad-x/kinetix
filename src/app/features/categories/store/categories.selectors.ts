import { createFeatureSelector, createSelector } from '@ngrx/store';
import { categoriesAdapter, CategoriesState } from './categories.state';
import { CATEGORIES_FEATURE_KEY } from '../categories.constants';

/** Feature selector for the categories slice. */
export const selectCategoriesState = createFeatureSelector<CategoriesState>(CATEGORIES_FEATURE_KEY);

/** Entity selectors for categories. */
export const {
  selectAll: selectAllCategories,
  selectEntities: selectCategoriesEntities,
  selectIds: selectCategoriesIds,
  selectTotal: selectCategoriesTotal,
} = categoriesAdapter.getSelectors(selectCategoriesState);

/** True while a categories request is in flight. */
export const selectCategoriesLoading = createSelector(selectCategoriesState, (state) => state.loading);
/** Latest categories error message. */
export const selectCategoriesError = createSelector(selectCategoriesState, (state) => state.error);
/** Current categories filters. */
export const selectCategoriesFilters = createSelector(selectCategoriesState, (state) => state.filters);
/** Current categories pagination. */
export const selectCategoriesPagination = createSelector(selectCategoriesState, (state) => state.pagination);
/** Currently selected categories id. */
export const selectSelectedCategoriesId = createSelector(selectCategoriesState, (state) => state.selectedId);
/** One Category by id. */
export const selectCategoryById = (id: string) =>
  createSelector(selectCategoriesEntities, (entities) => entities[id]);
