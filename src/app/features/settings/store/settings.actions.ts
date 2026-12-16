import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SiteSettings } from '@features/settings/models';

/** Actions for the settings slice. */
export const SettingsActions = createActionGroup({
  source: 'Settings',
  events: {
    'Load Settings': emptyProps(),
    'Load Settings Success': props<{ settings: SiteSettings }>(),
    'Load Settings Failure': props<{ error: string }>(),
    'Update Settings': props<{ settings: SiteSettings }>(),
    'Update Settings Success': props<{ settings: SiteSettings }>(),
    'Update Settings Failure': props<{ error: string }>(),
  },
});
