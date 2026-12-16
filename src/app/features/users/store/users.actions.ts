import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from '@features/users/models';
import { UsersFilters } from './users.state';

/** Actions for the users slice. */
export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': emptyProps(),
    'Load Users Success': props<{ items: User[] }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Create Users': props<{ item: User }>(),
    'Create Users Success': props<{ item: User }>(),
    'Create Users Failure': props<{ error: string }>(),
    'Update Users': props<{ item: User }>(),
    'Update Users Success': props<{ item: User }>(),
    'Update Users Failure': props<{ error: string }>(),
    'Delete Users': props<{ id: string }>(),
    'Delete Users Success': props<{ id: string }>(),
    'Delete Users Failure': props<{ error: string }>(),
    'Set Users Filters': props<{ filters: Partial<UsersFilters> }>(),
    'Set Users Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Users': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Users': emptyProps(),
  },
});
