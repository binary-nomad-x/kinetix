import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SETTINGS_FEATURE_KEY, SettingsState } from './settings.state';

/** Feature selector for the settings slice. */
export const selectSettingsState = createFeatureSelector<SettingsState>(SETTINGS_FEATURE_KEY);
/** Site settings object, or null while loading. */
export const selectSiteSettings = createSelector(selectSettingsState, (state) => state.data);
/** Settings loading flag. */
export const selectSettingsLoading = createSelector(selectSettingsState, (state) => state.loading);
/** Latest settings error. */
export const selectSettingsError = createSelector(selectSettingsState, (state) => state.error);
