import { createReducer, on } from '@ngrx/store';
import { SettingsActions } from './settings.actions';
import { initialSettingsState, SettingsState } from './settings.state';

/** Reducer for the settings slice. */
export const settingsReducer = createReducer(
  initialSettingsState,
  on(SettingsActions.loadSettings, SettingsActions.updateSettings, (state): SettingsState => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.loadSettingsSuccess, SettingsActions.updateSettingsSuccess, (state, { settings }): SettingsState => ({
    ...state,
    data: settings,
    loading: false,
  })),
  on(SettingsActions.loadSettingsFailure, SettingsActions.updateSettingsFailure, (state, { error }): SettingsState => ({
    ...state,
    error,
    loading: false,
  })),
);
