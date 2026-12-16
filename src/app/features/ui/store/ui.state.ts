/** Available colour themes. */
export type Theme = 'light' | 'dark';

/** State of the ui slice. */
export interface UiState {
  sidebarOpen: boolean;
  theme: Theme;
  notifications: string[];
}

/** Feature key for the ui slice. */
export const UI_FEATURE_KEY = 'ui';

/** Initial state of the ui slice. */
export const initialUiState: UiState = {
  sidebarOpen: true,
  theme: 'light',
  notifications: [],
};
