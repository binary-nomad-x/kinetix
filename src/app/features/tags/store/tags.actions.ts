import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Tag } from '@features/tags/models';
import { TagsFilters } from './tags.state';

/** Actions for the tags slice. */
export const TagsActions = createActionGroup({
  source: 'Tags',
  events: {
    'Load Tags': emptyProps(),
    'Load Tags Success': props<{ items: Tag[] }>(),
    'Load Tags Failure': props<{ error: string }>(),
    'Create Tags': props<{ item: Tag }>(),
    'Create Tags Success': props<{ item: Tag }>(),
    'Create Tags Failure': props<{ error: string }>(),
    'Update Tags': props<{ item: Tag }>(),
    'Update Tags Success': props<{ item: Tag }>(),
    'Update Tags Failure': props<{ error: string }>(),
    'Delete Tags': props<{ id: string }>(),
    'Delete Tags Success': props<{ id: string }>(),
    'Delete Tags Failure': props<{ error: string }>(),
    'Set Tags Filters': props<{ filters: Partial<TagsFilters> }>(),
    'Set Tags Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Tags': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Tags': emptyProps(),
  },
});
