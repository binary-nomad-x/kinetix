import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './api.types';

/** Default messages per status bucket; the backend body always wins when present. */
const DEFAULT_MESSAGES: Record<number, string> = {
  400: 'Bad request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not found',
  422: 'Validation failed',
  500: 'Server error',
  502: 'Bad gateway',
  503: 'Service unavailable',
};

/** Normalises any thrown HTTP failure into the app-wide `ApiError` shape. */
export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    const body = (error.error ?? {}) as { message?: string; errors?: Record<string, string[]>; code?: string };
    const status = error.status ?? 0;
    return {
      status,
      message:
        (body?.message as string | undefined) ??
        DEFAULT_MESSAGES[status] ??
        (status === 0 ? 'Network error' : `Request failed (${status})`),
      errors: body.errors,
      code: typeof body.code === 'string' ? body.code : undefined,
    };
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message || 'Network error' };
  }
  return { status: 0, message: 'Network error' };
}
