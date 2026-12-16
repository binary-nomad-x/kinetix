import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, ResetPasswordRequest } from './auth.models';
import { User } from './auth.models';

/** Auth data access contract; implementations live in this folder. */
export abstract class AuthRepository {
  /** Exchanges credentials for a JWT pair and the user profile. */
  abstract login(payload: LoginRequest): Observable<AuthResponse>;
  /** Creates a new account and signs in. */
  abstract register(payload: RegisterRequest): Observable<AuthResponse>;
  /** Invalidates the current session server-side. */
  abstract logout(): Observable<void>;
  /** Exchanges the refresh token for a new pair. */
  abstract refreshToken(): Observable<AuthResponse>;
  /** Hydrates the current user from the stored token. */
  abstract me(): Observable<User>;
  /** Sends a password reset email. */
  abstract forgotPassword(email: string): Observable<void>;
  /** Completes a password reset. */
  abstract resetPassword(payload: ResetPasswordRequest): Observable<void>;
}
