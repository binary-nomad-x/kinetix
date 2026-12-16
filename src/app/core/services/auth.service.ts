import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { User, UserRepository, UserRole } from '@features/users';
import { CORE_CONFIG } from '../core.config';
import { StorageService } from './storage.service';

/** Mock authentication boundary; swap this class when a real auth API exists. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly users = inject(UserRepository);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  private readonly currentUserSubject: BehaviorSubject<User | null>;

  constructor() {
    this.currentUserSubject = new BehaviorSubject<User | null>(
      this.storage.get<User>(CORE_CONFIG.currentUserStorageKey),
    );
  }

  /** Authenticates a seeded user against the mock credential map. */
  login(email: string, password: string): Observable<User | null> {
    const expected = CORE_CONFIG.mockCredentials;
    return this.users.getUsers().pipe(
      map(
        (users) =>
          users.find(
            (user) =>
              user.email.toLowerCase() === email.trim().toLowerCase() &&
              expected[user.id] === password &&
              user.status === 'active',
          ) ?? null,
      ),
      tap((user) => {
        if (!user) return;
        this.storage.set(CORE_CONFIG.authStorageKey, 'mock-jwt-token');
        this.storage.set(CORE_CONFIG.currentUserStorageKey, user);
        this.currentUserSubject.next(user);
      }),
    );
  }

  /** Clears the session and returns to the admin login page. */
  logout(): void {
    this.storage.remove(CORE_CONFIG.authStorageKey);
    this.storage.remove(CORE_CONFIG.currentUserStorageKey);
    this.currentUserSubject.next(null);
    void this.router.navigate(['/admin/login']);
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
    return this.currentUserSubject.value !== null;
  }

  /** True when the current user holds at least one of the required roles. */
  hasRole(roles: readonly UserRole[]): boolean {
    const user = this.currentUserSubject.value;
    if (!user) return false;
    return roles.some((role) => CORE_CONFIG.roleRank[user.role] >= CORE_CONFIG.roleRank[role]);
  }

  /** True when a mock token is stored. */
  hasToken(): boolean {
    return this.storage.get<string>(CORE_CONFIG.authStorageKey) !== null;
  }

  /** Test-only helper that installs a user without a network round-trip. */
  setCurrentUser(user: User | null): void {
    this.currentUserSubject.next(user);
  }
}
