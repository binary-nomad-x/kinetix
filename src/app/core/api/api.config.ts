import { environment } from '@env/environment';

/** API request defaults shared by HTTP repositories and interceptors. */
export const API_CONFIG = {
  /** Base URL for every API call; comes only from the environment. */
  baseUrl: environment.apiUrl,
  /** Default request timeout in milliseconds (0 = no timeout). */
  timeoutMs: 0,
  /** Default page size for list endpoints. */
  defaultPerPage: 9,
} as const;
