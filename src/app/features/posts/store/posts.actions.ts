import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Post } from '@features/posts/models';
import { PostsFilters } from './posts.state';

/** Actions for the posts slice. */
export const PostsActions = createActionGroup({
  source: 'Posts',
  events: {
    'Load Posts': emptyProps(),
    'Load Posts Success': props<{ items: Post[] }>(),
    'Load Posts Failure': props<{ error: string }>(),
    'Create Posts': props<{ item: Post }>(),
    'Create Posts Success': props<{ item: Post }>(),
    'Create Posts Failure': props<{ error: string }>(),
    'Update Posts': props<{ item: Post }>(),
    'Update Posts Success': props<{ item: Post }>(),
    'Update Posts Failure': props<{ error: string }>(),
    'Delete Posts': props<{ id: string }>(),
    'Delete Posts Success': props<{ id: string }>(),
    'Delete Posts Failure': props<{ error: string }>(),
    'Set Posts Filters': props<{ filters: Partial<PostsFilters> }>(),
    'Set Posts Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Posts': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Posts': emptyProps(),
  },
});
