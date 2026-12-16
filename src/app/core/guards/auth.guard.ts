import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '@core/services';

/** Redirects unauthenticated visitors to the admin login page. */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(): true | UrlTree {
    return this.auth.isAuthenticatedSnapshot()
      ? true
      : this.router.createUrlTree(['/admin/login']);
  }
}
