/** Frontend environment configuration. */
export const environment = {
  production: false,
  /** Base URL used by HTTP repositories when `useMockApi` is false. */
  apiUrl: '/api',
  /** Base path for seeded JSON datasets used by mock repositories. */
  mockAssetPath: 'assets/mock',
  /** Set to false only when the REST API described in `.ai/API_CONTRACT.md` is live. */
  useMockApi: true,
} as const;
