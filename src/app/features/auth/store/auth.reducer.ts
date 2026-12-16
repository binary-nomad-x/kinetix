import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { AuthState, initialAuthState } from './auth.state';

/** Reducer for the auth slice. */
export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.login, (state): AuthState => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { user, token }): AuthState => ({
    ...state,
    user,
    token,
    isAuthenticated: true,
    loading: false,
  })),
  on(AuthActions.loginFailure, (state, { error }): AuthState => ({ ...state, error, loading: false })),
  on(AuthActions.logout, (): AuthState => initialAuthState),
  on(AuthActions.restoreSession, (state, { user, token }): AuthState => ({
    ...state,
    user,
    token,
    isAuthenticated: user !== null && token !== null,
  })),
  on(AuthActions.clearError, (state): AuthState => ({ ...state, error: null })),
);
