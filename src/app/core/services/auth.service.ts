import { inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { decodeMockJwt, AuthMockRepository, AuthRepository } from '@core/auth';
import { environment } from '@env/environment';
import { User, UserRole } from '@features/users';
import { CORE_CONFIG } from '../core.config';
import { StorageService } from './storage.service';

/**
 * Orchestrates authentication: delegates transport to `AuthRepository`
 * (mock or HTTP) and persists the JWT pair + user profile.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly injector = inject(Injector);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  private readonly currentUserSubject: BehaviorSubject<User | null>;

  /** Resolved lazily so the mock repository's HttpClient load cannot re-enter AuthService during construction. */
  private get repository(): AuthRepository {
    return this.injector.get(AuthRepository);
  }

  constructor() {
    this.currentUserSubject = new BehaviorSubject<User | null>(
      this.storage.get<User>(CORE_CONFIG.currentUserStorageKey),
    );
  }

  /** Authenticates and stores the token pair; surfaces API error messages. */
  login(email: string, password: string): Observable<User | null> {
    return this.repository.login({ email, password }).pipe(
      tap((response) => this.persistSession(response)),
      map((response) => response.user),
    );
  }

  /** Registers a new account, persists the session and returns the user. */
  register(name: string, email: string, password: string, passwordConfirmation: string): Observable<User> {
    return this.repository
      .register({ name, email, password, password_confirmation: passwordConfirmation })
      .pipe(
        tap((response) => this.persistSession(response)),
        map((response) => response.user),
      );
  }

  /** Clears the session and returns to the admin login page. */
  logout(): void {
    this.repository.logout().subscribe(() => undefined);
    this.clearSession();
    void this.router.navigate(['/admin/login']);
  }

  /** Hydrates the session on app init from the stored token. */
  init(): Observable<void> {
    const token = this.getToken();
    if (!token || !this.isTokenValid(token)) {
      this.clearSession();
      return of(undefined);
    }
    if (environment.useMockApi) {
      // Mock mode: the stored profile is the source of truth.
      const user = this.storage.get<User>(CORE_CONFIG.currentUserStorageKey);
      this.currentUserSubject.next(user);
      return of(undefined);
    }
    return this.repository.me().pipe(
      tap((user) => {
        this.storage.set(CORE_CONFIG.currentUserStorageKey, user);
        this.currentUserSubject.next(user);
      }),
      catchError(() => of(undefined)),
      map(() => undefined),
    );
  }

  /** Emits the currently authenticated user, or null. */
  getCurrentUser(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  /** Synchronous snapshot of the current user. */
  getCurrentUserSnapshot(): User | null {
    return this.currentUserSubject.value;
  }

  /** Emits the authentication state. */
  isAuthenticated(): Observable<boolean> {
    return this.currentUserSubject.pipe(map((user) => user !== null));
  }

  /** Synchronous authentication check used by guards. */
  isAuthenticatedSnapshot(): boolean {
    return this.currentUserSubject.value !== null && this.hasToken() && this.isTokenValid(this.getToken() ?? '');
  }

  /** True when the current user holds at least one of the required roles. */
  hasRole(roles: readonly UserRole[]): boolean {
    const user = this.currentUserSubject.value;
    if (!user) return false;
    return roles.some((role) => CORE_CONFIG.roleRank[user.role] >= CORE_CONFIG.roleRank[role]);
  }

  /** True when a token is stored. */
  hasToken(): boolean {
    return this.getToken() !== null;
  }

  /** Reads the access token from storage. */
  getToken(): string | null {
    return this.storage.get<string>(CORE_CONFIG.authStorageKey);
  }

  /** Persists the access token. */
  setToken(token: string): void {
    this.storage.set(CORE_CONFIG.authStorageKey, token);
  }

  /** Reads the refresh token, when the backend issued one. */
  getRefreshToken(): string | null {
    return this.storage.get<string>(CORE_CONFIG.refreshTokenStorageKey);
  }

  /** Removes every stored credential and resets the in-memory user. */
  clearSession(): void {
    this.storage.remove(CORE_CONFIG.authStorageKey);
    this.storage.remove(CORE_CONFIG.refreshTokenStorageKey);
    this.storage.remove(CORE_CONFIG.currentUserStorageKey);
    this.currentUserSubject.next(null);
  }

  /** Test-only helper that installs a user without a network round-trip. */
  setCurrentUser(user: User | null): void {
    this.currentUserSubject.next(user);
  }

  private persistSession(response: { access_token: string; refresh_token?: string; user: User }): void {
    this.storage.set(CORE_CONFIG.authStorageKey, response.access_token);
    if (response.refresh_token) {
      this.storage.set(CORE_CONFIG.refreshTokenStorageKey, response.refresh_token);
    }
    this.storage.set(CORE_CONFIG.currentUserStorageKey, response.user);
    this.currentUserSubject.next(response.user);
  }

  /** True when the token decodes and has not expired (mock JWTs carry `exp`). */
  private isTokenValid(token: string): boolean {
    if (environment.useMockApi) {
      const payload = decodeMockJwt(token);
      if (!payload?.exp) return false;
      return payload.exp > Math.floor(Date.now() / 1000);
    }
    return token.length > 0; // Real expiry is enforced server-side via 401.
  }
}

/** Re-export for consumers importing auth utilities from the service barrel. */
export { decodeMockJwt, AuthMockRepository };
