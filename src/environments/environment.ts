/** Frontend environment configuration (development defaults). */
export const environment = {
  production: false,
  /** Single switch between the seeded JSON layer and the real REST API. */
  useMockApi: true,
  /** Base URL used by HTTP repositories and the base-url interceptor. */
  apiUrl: 'http://localhost:8000/api',
  /** Base path for seeded JSON datasets used by mock repositories. */
  mockAssetPath: 'assets/mock',
  /** Simulated latency for mock reads/writes. */
  mockDelayMs: 300,
  /** Application display name. */
  appName: 'Kinetix',
  /** localStorage keys — never hardcode these elsewhere. */
  tokenStorageKey: 'kinetix_token',
  refreshTokenStorageKey: 'kinetix_refresh_token',
  currentUserStorageKey: 'kinetix_user',
} as const;
