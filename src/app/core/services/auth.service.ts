import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CORE_CONFIG } from '../core.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authenticated$ = new BehaviorSubject<boolean>(false);

  constructor(private readonly router: Router) {
    this.authenticated$.next(!!localStorage.getItem(CORE_CONFIG.authStorageKey));
  }

  /** Authenticates the demo user and stores a fake token. */
  login(username: string, password: string): Observable<boolean> {
    if (username === 'admin' && password === 'password') {
      localStorage.setItem(CORE_CONFIG.authStorageKey, 'fake-jwt-token');
      this.authenticated$.next(true);
      return of(true);
    }
    return of(false);
  }

  /** Clears the session and returns to the login page. */
  logout(): void {
    localStorage.removeItem(CORE_CONFIG.authStorageKey);
    this.authenticated$.next(false);
    this.router.navigate(['/login']);
  }

  /** Emits the current authentication state. */
  isAuthenticated(): Observable<boolean> {
    return this.authenticated$.asObservable();
  }
}
