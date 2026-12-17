import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from '@core/api';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from './auth.models';
import { User } from './auth.models';
import { AuthRepository } from './auth.repository';

/** HTTP auth implementation calling the endpoints from `API.auth`. */
@Injectable({ providedIn: 'root' })
export class AuthHttpRepository implements AuthRepository {
  private readonly http = inject(HttpClient);

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(API.auth.login, payload);
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(API.auth.register, payload);
  }

  logout(): Observable<void> {
    // Contract: POST /auth/logout with the Bearer header and an empty body.
    return this.http.post<void>(API.auth.logout, {});
  }

  refreshToken(): Observable<AuthResponse> {
    // Contract: POST /auth/refresh with { refresh_token } in the body.
    const refreshToken = localStorage.getItem(environment.refreshTokenStorageKey) ?? '';
    return this.http.post<AuthResponse>(API.auth.refresh, { refresh_token: refreshToken });
  }

  me(): Observable<User> {
    return this.http.get<User>(API.auth.me);
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(API.auth.forgotPassword, { email });
  }

  resetPassword(payload: ResetPasswordRequest): Observable<void> {
    return this.http.post<void>(API.auth.resetPassword, payload);
  }
}
