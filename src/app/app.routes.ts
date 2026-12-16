import { Routes } from '@angular/router';

/** Root routes; feature trees are loaded lazily. */
export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/blog/blog.routes').then((m) => m.BLOG_ROUTES),
  },
];
