import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UserRole } from '@features/users';
import { AUTH_FEATURE_KEY, AuthState } from './auth.state';

/** Feature selector for the auth slice. */
export const selectAuthState = createFeatureSelector<AuthState>(AUTH_FEATURE_KEY);
/** Currently authenticated user. */
export const selectCurrentUser = createSelector(selectAuthState, (state) => state.user);
/** Authentication flag. */
export const selectIsAuthenticated = createSelector(selectAuthState, (state) => state.isAuthenticated);
/** Auth request loading flag. */
export const selectAuthLoading = createSelector(selectAuthState, (state) => state.loading);
/** Latest auth error. */
export const selectAuthError = createSelector(selectAuthState, (state) => state.error);
/** Current user's role, or null. */
export const selectCurrentUserRole = createSelector(selectCurrentUser, (user): UserRole | null => user?.role ?? null);
