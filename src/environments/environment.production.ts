/** Production environment — replaced via `fileReplacements` in angular.json. */
export const environment = {
  production: true,
  /** Flip to true only while the REST API described in `.ai/API_CONTRACT.md` is unavailable. */
  useMockApi: false,
  /** Real backend base URL (placeholder until the backend phase lands). */
  apiUrl: 'https://api.kinetix.example.com/api',
  mockAssetPath: 'assets/mock',
  mockDelayMs: 0,
  appName: 'Kinetix',
  tokenStorageKey: 'kinetix_token',
  refreshTokenStorageKey: 'kinetix_refresh_token',
  currentUserStorageKey: 'kinetix_user',
} as const;
