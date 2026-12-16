import { SiteSettings } from '@features/settings/models';

/** State of the settings slice. */
export interface SettingsState {
  data: SiteSettings | null;
  loading: boolean;
  error: string | null;
}

/** Feature key for the settings slice. */
export const SETTINGS_FEATURE_KEY = 'settings';

/** Initial state of the settings slice. */
export const initialSettingsState: SettingsState = { data: null, loading: false, error: null };
