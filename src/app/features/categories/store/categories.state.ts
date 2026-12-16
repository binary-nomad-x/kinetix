import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Category } from '@features/categories/models';
import { CATEGORIES_FEATURE_KEY } from '../categories.constants';

/** Filters applied to the categories collection. */
export interface CategoriesFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for categories lists. */
export interface CategoriesPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the categories slice. */
export interface CategoriesState extends EntityState<Category> {
  loading: boolean;
  error: string | null;
  filters: CategoriesFilters;
  pagination: CategoriesPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for categories. */
export const categoriesAdapter: EntityAdapter<Category> = createEntityAdapter<Category>({
  selectId: (item) => item.id,
});

/** Initial state of the categories slice. */
export const initialCategoriesState: CategoriesState = categoriesAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the categories slice is registered. */
export const categoriesFeatureKey = CATEGORIES_FEATURE_KEY;
