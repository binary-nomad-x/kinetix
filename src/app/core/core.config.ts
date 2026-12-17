import { environment } from '@env/environment';
import { User, UserRole } from '@features/users';

/** App-wide singleton configuration and mock-only constants. */
export const CORE_CONFIG = {
  apiUrl: environment.apiUrl,
  mockAssetPath: environment.mockAssetPath,
  appName: environment.appName,
  mockDelayMs: environment.mockDelayMs,
  /** Storage keys come from the environment — never hardcode them. */
  authStorageKey: environment.tokenStorageKey,
  refreshTokenStorageKey: environment.refreshTokenStorageKey,
  currentUserStorageKey: environment.currentUserStorageKey,
  /** Demo credentials — remove when real authentication is available. */
  mockCredentials: {
    'user-01': 'admin123',
    'user-02': 'editor123',
    'user-03': 'author123',
    'user-04': 'author123',
    'user-05': 'editor123',
    'user-06': 'author123',
  } as Record<string, string>,
  roleRank: { author: 1, editor: 2, admin: 3 } as Record<UserRole, number>,
} as const;

/** Convenience type re-export for auth consumers. */
export type { User };
