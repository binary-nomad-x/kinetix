/** Standard success envelope for single resources. */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/** Pagination metadata returned by Laravel-style list endpoints. */
export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
}

/** Laravel-style paginated list envelope. */
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links?: { first?: string; last?: string; prev?: string; next?: string };
}

/** Normalised error shape produced by `normalizeApiError`. */
export interface ApiError {
  status: number;
  message: string;
  /** Laravel-style field validation errors (422). */
  errors?: Record<string, string[]>;
  code?: string;
}

/**
 * Wire error bodies supported by `normalizeApiError`. Both the flat Laravel
 * shape (`{ message, errors }`) and the nested contract shape
 * (`{ error: { message, details } }`) are accepted.
 */
export interface ApiErrorResponse {
  message?: string;
  errors?: Record<string, string[]>;
  code?: string;
  error?: {
    message?: string;
    code?: string;
    details?: Record<string, string[]>;
    errors?: Record<string, string[]>;
  };
}

/** Query parameters accepted by list endpoints (mirrors REST query strings). */
export interface QueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  /** Alias some backends use for `search`. */
  q?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  status?: string;
  is_published?: boolean;
  slug?: string;
  category_id?: string;
  tag_id?: string;
  author_id?: string;
  post_id?: string;
  [key: string]: string | number | boolean | undefined;
}

/** Auth payload shapes used by `core/auth`. */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ResetPasswordRequest {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: 'Bearer';
  expires_in: number;
  /** The authenticated user's profile. */
  user: import('@features/users').User;
}
