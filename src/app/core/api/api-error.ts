import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, ApiErrorResponse } from './api.types';

/** Default messages per status bucket; the backend body always wins when present. */
const DEFAULT_MESSAGES: Record<number, string> = {
  400: 'Bad request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not found',
  408: 'Request timed out',
  409: 'Conflict',
  422: 'Validation failed',
  429: 'Too many requests',
  500: 'Server error',
  502: 'Bad gateway',
  503: 'Service unavailable',
  504: 'Gateway timed out',
};

/** Partial error fields extracted from an arbitrary error body. */
type ErrorFields = {
  message?: string;
  errors?: Record<string, string[]>;
  code?: string;
};

/** Picks `message` / `errors` / `code` from either supported wire error shape. */
function readErrorBody(body: ApiErrorResponse | null | undefined): ErrorFields {
  if (!body || typeof body !== 'object') return {};
  const nested = body.error;
  const isFieldErrors = (value: unknown): value is Record<string, string[]> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
  const rawErrors = body.errors ?? nested?.details ?? nested?.errors;
  const message = body.message ?? nested?.message;
  const code = body.code ?? nested?.code;
  return {
    message: typeof message === 'string' && message.trim() ? message : undefined,
    errors: isFieldErrors(rawErrors) ? rawErrors : undefined,
    code: typeof code === 'string' && code ? code : undefined,
  };
}

/** Normalises any thrown HTTP/domain failure into the app-wide `ApiError` shape. */
export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    const parsed = readErrorBody(error.error as ApiErrorResponse | null | undefined);
    const status = error.status ?? 0;
    const fallback =
      status === 0 ? 'Network error' : DEFAULT_MESSAGES[status] ?? `Request failed (${status})`;
    return {
      status,
      message: parsed.message ?? fallback,
      errors: parsed.errors,
      code: parsed.code,
    };
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const candidate = error as Partial<ApiError>;
    return {
      status: typeof candidate.status === 'number' ? candidate.status : 0,
      message: String(candidate.message || 'Request failed'),
      errors: candidate.errors,
      code: typeof candidate.code === 'string' ? candidate.code : undefined,
    };
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message || 'Network error' };
  }
  return { status: 0, message: 'Network error' };
}
