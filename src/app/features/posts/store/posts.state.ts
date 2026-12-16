import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Post } from '@features/posts/models';
import { POSTS_FEATURE_KEY } from '../posts.constants';

/** Filters applied to the posts collection. */
export interface PostsFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for posts lists. */
export interface PostsPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the posts slice. */
export interface PostsState extends EntityState<Post> {
  loading: boolean;
  error: string | null;
  filters: PostsFilters;
  pagination: PostsPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for posts. */
export const postsAdapter: EntityAdapter<Post> = createEntityAdapter<Post>({
  selectId: (item) => item.id,
});

/** Initial state of the posts slice. */
export const initialPostsState: PostsState = postsAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the posts slice is registered. */
export const postsFeatureKey = POSTS_FEATURE_KEY;
