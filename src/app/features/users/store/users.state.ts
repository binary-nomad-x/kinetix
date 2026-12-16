import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { User } from '@features/users/models';
import { USERS_FEATURE_KEY } from '../users.constants';

/** Filters applied to the users collection. */
export interface UsersFilters {
  search: string;
  categoryId: string | null;
  tagId: string | null;
  status: string | null;
}

/** Pagination metadata for users lists. */
export interface UsersPagination {
  page: number;
  pageSize: number;
  total: number;
}

/** State shape of the users slice. */
export interface UsersState extends EntityState<User> {
  loading: boolean;
  error: string | null;
  filters: UsersFilters;
  pagination: UsersPagination;
  selectedId: string | null;
  currentUserId: string | null;
}

/** Normalising adapter for users. */
export const usersAdapter: EntityAdapter<User> = createEntityAdapter<User>({
  selectId: (item) => item.id,
});

/** Initial state of the users slice. */
export const initialUsersState: UsersState = usersAdapter.getInitialState({
  loading: false,
  error: null,
  filters: { search: '', categoryId: null, tagId: null, status: null },
  pagination: { page: 1, pageSize: 9, total: 0 },
  selectedId: null,
  currentUserId: null,
});

/** Key under which the users slice is registered. */
export const usersFeatureKey = USERS_FEATURE_KEY;
