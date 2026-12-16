import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Tag } from '@features/tags/models';
import { TAGS_FEATURE_KEY } from '../tags.constants';

/** Filters applied to the tags collection. */
export interface TagsFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for tags lists. */
export interface TagsPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the tags slice. */
export interface TagsState extends EntityState<Tag> {
  loading: boolean;
  error: string | null;
  filters: TagsFilters;
  pagination: TagsPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for tags. */
export const tagsAdapter: EntityAdapter<Tag> = createEntityAdapter<Tag>({
  selectId: (item) => item.id,
});

/** Initial state of the tags slice. */
export const initialTagsState: TagsState = tagsAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the tags slice is registered. */
export const tagsFeatureKey = TAGS_FEATURE_KEY;
