import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Theme } from './ui.state';

/** Actions for the ui slice. */
export const UiActions = createActionGroup({
  source: 'UI',
  events: {
    'Toggle Sidebar': emptyProps(),
    'Set Sidebar Open': props<{ open: boolean }>(),
    'Toggle Theme': emptyProps(),
    'Set Theme': props<{ theme: Theme }>(),
    'Add Notification': props<{ message: string }>(),
    'Remove Notification': props<{ message: string }>(),
  },
});
