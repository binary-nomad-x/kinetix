import { createFeatureSelector, createSelector } from '@ngrx/store';
import { usersAdapter, UsersState } from './users.state';
import { USERS_FEATURE_KEY } from '../users.constants';

/** Feature selector for the users slice. */
export const selectUsersState = createFeatureSelector<UsersState>(USERS_FEATURE_KEY);

/** Entity selectors for users. */
export const {
  selectAll: selectAllUsers,
  selectEntities: selectUsersEntities,
  selectIds: selectUsersIds,
  selectTotal: selectUsersTotal,
} = usersAdapter.getSelectors(selectUsersState);

/** True while a users request is in flight. */
export const selectUsersLoading = createSelector(selectUsersState, (state) => state.loading);
/** Latest users error message. */
export const selectUsersError = createSelector(selectUsersState, (state) => state.error);
/** Current users filters. */
export const selectUsersFilters = createSelector(selectUsersState, (state) => state.filters);
/** Current users pagination. */
export const selectUsersPagination = createSelector(selectUsersState, (state) => state.pagination);
/** Currently selected users id. */
export const selectSelectedUsersId = createSelector(selectUsersState, (state) => state.selectedId);
/** One User by id. */
export const selectUserById = (id: string) =>
  createSelector(selectUsersEntities, (entities) => entities[id]);
