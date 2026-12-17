import { Injectable, inject } from '@angular/core';
import { Observable, defer, map, throwError, timer } from 'rxjs';
import { CORE_CONFIG } from '@core/core.config';
import { environment } from '@env/environment';
import { UserRepository } from '@features/users/services/user.repository';
import { User } from '@features/users/models';
import { AuthResponse, LoginRequest, RegisterRequest, ResetPasswordRequest } from './auth.models';
import { AuthRepository } from './auth.repository';

const DELAY = environment.mockDelayMs || 150;

/** Encodes a deterministic mock JWT (`sub`, `email`, `role`, `exp`). */
export function encodeMockJwt(user: User, expiresInMinutes = 60): string {
  const encode = (value: object): string => btoa(JSON.stringify(value)).replace(/=+$/, '');
  const header = { alg: 'none', typ: 'JWT' };
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + expiresInMinutes * 60,
  };
  return `${encode(header)}.${encode(payload)}.mock-signature`;
}

/** Decodes the payload of a mock JWT, or null when malformed. */
export function decodeMockJwt(token: string): { sub?: string; exp?: number } | null {
  try {
    return JSON.parse(atob(token.split('.')[1] ?? '')) as { sub?: string; exp?: number };
  } catch {
    return null;
  }
}

/** Mock auth implementation backed by the seeded users repository. */
@Injectable({ providedIn: 'root' })
export class AuthMockRepository implements AuthRepository {
  private readonly users = inject(UserRepository);

  login(payload: LoginRequest): Observable<AuthResponse> {
    return defer(() =>
      this.users.getUsers().pipe(
        map((users) => {
          const email = payload.email.trim().toLowerCase();
          const user = users.find((candidate) => candidate.email.toLowerCase() === email);
          const expected = user ? CORE_CONFIG.mockCredentials[user.id] : undefined;
          if (!user || expected !== payload.password || user.status !== 'active') {
            throw new Error('Invalid credentials');
          }
          return {
            access_token: encodeMockJwt(user),
            token_type: 'Bearer' as const,
            expires_in: 3600,
            user,
          } satisfies AuthResponse;
        }),
      ),
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    const now = new Date().toISOString();
    const user: User = {
      id: `user-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      slug: payload.name.toLowerCase().replace(/\s+/g, '-'),
      role: 'author',
      avatar: '',
      bio: '',
      status: 'active',
      created_at: now,
    };
    const response: AuthResponse = {
      access_token: encodeMockJwt(user),
      token_type: 'Bearer',
      expires_in: 3600,
      user,
    };
    return timer(DELAY).pipe(map(() => response));
  }

  logout(): Observable<void> {
    return timer(DELAY).pipe(map(() => undefined));
  }

  refreshToken(): Observable<AuthResponse> {
    // Mock mode has no persisted refresh token; the real repository handles it.
    return throwError(() => new Error('Token refresh is available only with the REST API.'));
  }

  me(): Observable<User> {
    // AuthService resolves the mock profile from storage and never calls `me`.
    return throwError(() => new Error('Mock sessions are hydrated from the stored user profile.'));
  }

  forgotPassword(_email: string): Observable<void> {
    return timer(DELAY).pipe(map(() => undefined));
  }

  resetPassword(_payload: ResetPasswordRequest): Observable<void> {
    return timer(DELAY).pipe(map(() => undefined));
  }
}
