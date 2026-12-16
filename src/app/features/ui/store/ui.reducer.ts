import { createReducer, on } from '@ngrx/store';
import { UiActions } from './ui.actions';
import { initialUiState, UiState } from './ui.state';

/** Reducer for the ui slice. */
export const uiReducer = createReducer(
  initialUiState,
  on(UiActions.toggleSidebar, (state): UiState => ({ ...state, sidebarOpen: !state.sidebarOpen })),
  on(UiActions.setSidebarOpen, (state, { open }): UiState => ({ ...state, sidebarOpen: open })),
  on(UiActions.toggleTheme, (state): UiState => ({ ...state, theme: state.theme === 'light' ? 'dark' : 'light' })),
  on(UiActions.setTheme, (state, { theme }): UiState => ({ ...state, theme })),
  on(UiActions.addNotification, (state, { message }): UiState => ({
    ...state,
    notifications: [...state.notifications, message],
  })),
  on(UiActions.removeNotification, (state, { message }): UiState => ({
    ...state,
    notifications: state.notifications.filter((item) => item !== message),
  })),
);
