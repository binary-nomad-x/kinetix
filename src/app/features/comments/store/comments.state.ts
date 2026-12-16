import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Comment } from '@features/comments/models';
import { COMMENTS_FEATURE_KEY } from '../comments.constants';

/** Filters applied to the comments collection. */
export interface CommentsFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for comments lists. */
export interface CommentsPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the comments slice. */
export interface CommentsState extends EntityState<Comment> {
  loading: boolean;
  error: string | null;
  filters: CommentsFilters;
  pagination: CommentsPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for comments. */
export const commentsAdapter: EntityAdapter<Comment> = createEntityAdapter<Comment>({
  selectId: (item) => item.id,
});

/** Initial state of the comments slice. */
export const initialCommentsState: CommentsState = commentsAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the comments slice is registered. */
export const commentsFeatureKey = COMMENTS_FEATURE_KEY;
