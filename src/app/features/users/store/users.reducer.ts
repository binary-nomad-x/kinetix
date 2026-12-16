import { createReducer, on } from '@ngrx/store';
import { UsersActions } from './users.actions';
import { usersAdapter, initialUsersState, UsersState } from './users.state';

/** Reducer for the users slice. */
export const usersReducer = createReducer(
  initialUsersState,
  on(UsersActions.loadUsers, (state): UsersState => ({ ...state, loading: true, error: null })),
  on(UsersActions.loadUsersSuccess, (state, { items }): UsersState =>
    usersAdapter.setAll(items, {
      ...state,
      loading: false,
      pagination: { ...state.pagination, total: items.length },
    }),
  ),
  on(UsersActions.loadUsersFailure, (state, { error }): UsersState => ({ ...state, loading: false, error })),
  on(UsersActions.createUsers, (state): UsersState => ({ ...state, loading: true, error: null })),
  on(UsersActions.createUsersSuccess, (state, { item }): UsersState =>
    usersAdapter.addOne(item, { ...state, loading: false }),
  ),
  on(UsersActions.createUsersFailure, (state, { error }): UsersState => ({ ...state, loading: false, error })),
  on(UsersActions.updateUsers, (state): UsersState => ({ ...state, loading: true, error: null })),
  on(UsersActions.updateUsersSuccess, (state, { item }): UsersState =>
    usersAdapter.upsertOne(item, { ...state, loading: false }),
  ),
  on(UsersActions.updateUsersFailure, (state, { error }): UsersState => ({ ...state, loading: false, error })),
  on(UsersActions.deleteUsers, (state): UsersState => ({ ...state, loading: true, error: null })),
  on(UsersActions.deleteUsersSuccess, (state, { id }): UsersState => ({
    ...usersAdapter.removeOne(id, state),
    loading: false,
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),
  on(UsersActions.deleteUsersFailure, (state, { error }): UsersState => ({ ...state, loading: false, error })),
  on(UsersActions.setUsersFilters, (state, { filters }): UsersState => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),
  on(UsersActions.setUsersPage, (state, { page, pageSize, total }): UsersState => ({
    ...state,
    pagination: { page, pageSize, total },
  })),
  on(UsersActions.selectUsers, (state, { id }): UsersState => ({ ...state, selectedId: id })),
  on(UsersActions.setCurrentUser, (state, { id }): UsersState => ({ ...state, currentUserId: id })),
  on(UsersActions.resetUsers, (): UsersState => initialUsersState),
);
