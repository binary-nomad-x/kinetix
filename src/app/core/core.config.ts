import { environment } from '@env/environment';

/** App-wide singleton configuration. */
export const CORE_CONFIG = {
  apiBaseUrl: environment.apiBaseUrl,
  authStorageKey: 'token',
} as const;
