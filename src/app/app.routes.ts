import { Routes } from '@angular/router';
import { APP_ROUTE_PATHS } from './app.constants';
import { AuthGuard } from '@core/guards';
import { AUTH_ROUTE_PATHS } from '@features/auth/auth.constants';
import { POSTS_ROUTE_PATHS } from '@features/posts/posts.constants';

export const routes: Routes = [
  {
    path: AUTH_ROUTE_PATHS.login,
    loadChildren: () => import('@features/auth').then((module) => module.AUTH_ROUTES),
  },
  {
    path: POSTS_ROUTE_PATHS.list,
    canActivate: [AuthGuard],
    loadChildren: () => import('@features/posts').then((module) => module.POSTS_ROUTES),
  },
  { path: APP_ROUTE_PATHS.wildcard, redirectTo: POSTS_ROUTE_PATHS.list },
];
