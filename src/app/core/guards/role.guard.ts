import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { UserRole } from '@features/users';
import { AuthService } from '@core/services';

/** Allows activation only for users with one of the route's `roles` data values. */
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): true | UrlTree {
    const required = (route.data['roles'] as UserRole[] | undefined) ?? ['admin'];
    return this.auth.hasRole(required) ? true : this.router.createUrlTree(['/admin']);
  }
}
