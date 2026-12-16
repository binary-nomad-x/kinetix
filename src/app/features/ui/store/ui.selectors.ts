import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UI_FEATURE_KEY, UiState } from './ui.state';

/** Feature selector for the ui slice. */
export const selectUiState = createFeatureSelector<UiState>(UI_FEATURE_KEY);
/** Whether the admin sidebar is expanded. */
export const selectSidebarOpen = createSelector(selectUiState, (state) => state.sidebarOpen);
/** Active colour theme. */
export const selectTheme = createSelector(selectUiState, (state) => state.theme);
/** Queued notification messages. */
export const selectNotifications = createSelector(selectUiState, (state) => state.notifications);
