import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Category } from '@features/categories/models';
import { CategoriesFilters } from './categories.state';

/** Actions for the categories slice. */
export const CategoriesActions = createActionGroup({
  source: 'Categories',
  events: {
    'Load Categories': emptyProps(),
    'Load Categories Success': props<{ items: Category[] }>(),
    'Load Categories Failure': props<{ error: string }>(),
    'Create Categories': props<{ item: Category }>(),
    'Create Categories Success': props<{ item: Category }>(),
    'Create Categories Failure': props<{ error: string }>(),
    'Update Categories': props<{ item: Category }>(),
    'Update Categories Success': props<{ item: Category }>(),
    'Update Categories Failure': props<{ error: string }>(),
    'Delete Categories': props<{ id: string }>(),
    'Delete Categories Success': props<{ id: string }>(),
    'Delete Categories Failure': props<{ error: string }>(),
    'Set Categories Filters': props<{ filters: Partial<CategoriesFilters> }>(),
    'Set Categories Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Categories': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Categories': emptyProps(),
  },
});
