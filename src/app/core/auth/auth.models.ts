/** Re-exports the auth wire shapes from the shared API types. */
export type {
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  AuthResponse,
} from '@core/api';

export type { User, UserRole, UserStatus } from '@features/users';
