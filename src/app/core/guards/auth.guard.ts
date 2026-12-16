import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '@core/services';

/** Redirects unauthenticated visitors to the admin login page, preserving the target URL. */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): true | UrlTree {
    if (this.auth.isAuthenticatedSnapshot()) return true;
    return this.router.createUrlTree(['/admin/login'], {
      queryParams: { returnUrl: state.url },
    });
  }
}
