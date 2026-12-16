import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Comment } from '@features/comments/models';
import { CommentsFilters } from './comments.state';

/** Actions for the comments slice. */
export const CommentsActions = createActionGroup({
  source: 'Comments',
  events: {
    'Load Comments': emptyProps(),
    'Load Comments Success': props<{ items: Comment[] }>(),
    'Load Comments Failure': props<{ error: string }>(),
    'Create Comments': props<{ item: Comment }>(),
    'Create Comments Success': props<{ item: Comment }>(),
    'Create Comments Failure': props<{ error: string }>(),
    'Update Comments': props<{ item: Comment }>(),
    'Update Comments Success': props<{ item: Comment }>(),
    'Update Comments Failure': props<{ error: string }>(),
    'Delete Comments': props<{ id: string }>(),
    'Delete Comments Success': props<{ id: string }>(),
    'Delete Comments Failure': props<{ error: string }>(),
    'Set Comments Filters': props<{ filters: Partial<CommentsFilters> }>(),
    'Set Comments Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Comments': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Comments': emptyProps(),
  },
});
