import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from '@features/users';

/** Actions for the auth slice. */
export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    Login: props<{ email: string; password: string }>(),
    'Login Success': props<{ user: User; token: string }>(),
    'Login Failure': props<{ error: string }>(),
    Logout: emptyProps(),
    'Restore Session': props<{ user: User | null; token: string | null }>(),
    'Clear Error': emptyProps(),
  },
});
