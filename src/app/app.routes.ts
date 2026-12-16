import { Routes } from '@angular/router';

/** Root routes; feature trees are loaded lazily. */
export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/blog/blog.routes').then((m) => m.BLOG_ROUTES),
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    loadComponent: () => import('./features/blog/pages').then((m) => m.NotFoundPage),
    title: 'Not found',
  },
];
