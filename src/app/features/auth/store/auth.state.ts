import { User } from '@features/users';

/** State of the auth slice. */
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

/** Key under which the auth slice is registered. */
export const AUTH_FEATURE_KEY = 'auth';

/** Initial state of the auth slice. */
export const initialAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};
