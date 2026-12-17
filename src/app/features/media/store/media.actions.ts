import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { MediaItem } from '@features/media/models';
import { MediaFilters } from './media.state';

/** Actions for the media slice. */
export const MediaActions = createActionGroup({
  source: 'Media',
  events: {
    'Load Media': emptyProps(),
    'Load Media Success': props<{ items: MediaItem[] }>(),
    'Load Media Failure': props<{ error: string }>(),
    'Create Media': props<{ item: MediaItem }>(),
    'Create Media Success': props<{ item: MediaItem }>(),
    'Create Media Failure': props<{ error: string }>(),
    'Upload File': props<{ file: File }>(),
    'Update Media': props<{ item: MediaItem }>(),
    'Update Media Success': props<{ item: MediaItem }>(),
    'Update Media Failure': props<{ error: string }>(),
    'Delete Media': props<{ id: string }>(),
    'Delete Media Success': props<{ id: string }>(),
    'Delete Media Failure': props<{ error: string }>(),
    'Set Media Filters': props<{ filters: Partial<MediaFilters> }>(),
    'Set Media Page': props<{ page: number; pageSize: number; total: number }>(),
    'Select Media': props<{ id: string | null }>(),
    'Set Current User': props<{ id: string | null }>(),
    'Reset Media': emptyProps(),
  },
});
