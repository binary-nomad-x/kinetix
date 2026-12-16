/** Standard success envelope for single resources. */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/** Laravel-style paginated list envelope. */
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number;
    to: number;
  };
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

/** Query parameters accepted by list endpoints. */
export interface QueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  status?: string;
  category_id?: string;
  tag_id?: string;
  author_id?: string;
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
