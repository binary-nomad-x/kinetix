import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { MediaItem } from '@features/media/models';
import { MEDIA_FEATURE_KEY } from '../media.constants';

/** Filters applied to the media collection. */
export interface MediaFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for media lists. */
export interface MediaPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the media slice. */
export interface MediaState extends EntityState<MediaItem> {
  loading: boolean;
  error: string | null;
  filters: MediaFilters;
  pagination: MediaPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for media. */
export const mediaAdapter: EntityAdapter<MediaItem> = createEntityAdapter<MediaItem>({
  selectId: (item) => item.id,
});

/** Initial state of the media slice. */
export const initialMediaState: MediaState = mediaAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the media slice is registered. */
export const mediaFeatureKey = MEDIA_FEATURE_KEY;
