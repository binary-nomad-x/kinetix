import { createReducer, on } from '@ngrx/store';
import { CategoriesActions } from './categories.actions';
import { categoriesAdapter, initialCategoriesState, CategoriesState } from './categories.state';

/** Reducer for the categories slice. */
export const categoriesReducer = createReducer(
  initialCategoriesState,
  on(CategoriesActions.loadCategories, (state): CategoriesState => ({ ...state, loading: true, error: null })),
  on(CategoriesActions.loadCategoriesSuccess, (state, { items }): CategoriesState =>
    categoriesAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(CategoriesActions.loadCategoriesFailure, (state, { error }): CategoriesState => ({ ...state, loading: false, error })),
  on(CategoriesActions.createCategories, (state): CategoriesState => ({ ...state, loading: true, error: null })),
  on(CategoriesActions.createCategoriesSuccess, (state, { item }): CategoriesState =>
    categoriesAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(CategoriesActions.createCategoriesFailure, (state, { error }): CategoriesState => ({ ...state, loading: false, error })),
  on(CategoriesActions.updateCategories, (state): CategoriesState => ({ ...state, loading: true, error: null })),
  on(CategoriesActions.updateCategoriesSuccess, (state, { item }): CategoriesState =>
    categoriesAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(CategoriesActions.updateCategoriesFailure, (state, { error }): CategoriesState => ({ ...state, loading: false, error })),
  on(CategoriesActions.deleteCategories, (state): CategoriesState => ({ ...state, loading: true, error: null })),
  on(CategoriesActions.deleteCategoriesSuccess, (state, { id }): CategoriesState => ({
    ...categoriesAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(CategoriesActions.deleteCategoriesFailure, (state, { error }): CategoriesState => ({ ...state, loading: false, error })),
  on(CategoriesActions.setCategoriesFilters, (state, { filters }): CategoriesState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(CategoriesActions.setCategoriesPage, (state, { page, pageSize, total }): CategoriesState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(CategoriesActions.selectCategories, (state, { id }): CategoriesState => ({ ...state, selectedId: id })),
  on(CategoriesActions.setCurrentUser, (state, { id }): CategoriesState => ({ ...state, currentUserId: id })),
  on(CategoriesActions.resetCategories, (): CategoriesState => initialCategoriesState),
);
