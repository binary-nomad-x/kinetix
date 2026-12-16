import { Routes } from '@angular/router';
import { AuthGuard, guestGuard, RoleGuard, unsavedChangesGuard } from '@core/guards';
import { AdminLayoutComponent } from './layout';
import {
  AdminCategoriesPage,
  AdminCommentsPage,
  AdminDashboardPage,
  AdminLoginPage,
  AdminMediaPage,
  AdminPostEditorPage,
  AdminPostsPage,
  AdminProfilePage,
  AdminSettingsPage,
  AdminTagsPage,
  AdminUsersPage,
} from './pages';

/** Lazy-loaded admin routes; everything except login requires authentication. */
export const ADMIN_ROUTES: Routes = [
  { path: 'login', loadComponent: () => import('./pages').then((m) => m.AdminLoginPage), canActivate: [guestGuard], title: 'Admin — Sign in' },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', loadComponent: () => import('./pages').then((m) => m.AdminDashboardPage), title: 'Admin — Dashboard' },
      { path: 'posts', loadComponent: () => import('./pages').then((m) => m.AdminPostsPage), title: 'Admin — Posts' },
      { path: 'posts/new', loadComponent: () => import('./pages').then((m) => m.AdminPostEditorPage), canDeactivate: [unsavedChangesGuard], title: 'Admin — New post' },
      { path: 'posts/edit/:id', loadComponent: () => import('./pages').then((m) => m.AdminPostEditorPage), canDeactivate: [unsavedChangesGuard], title: 'Admin — Edit post' },
      { path: 'categories', loadComponent: () => import('./pages').then((m) => m.AdminCategoriesPage), title: 'Admin — Categories' },
      { path: 'tags', loadComponent: () => import('./pages').then((m) => m.AdminTagsPage), title: 'Admin — Tags' },
      { path: 'comments', loadComponent: () => import('./pages').then((m) => m.AdminCommentsPage), title: 'Admin — Comments' },
      { path: 'media', loadComponent: () => import('./pages').then((m) => m.AdminMediaPage), title: 'Admin — Media' },
      {
        path: 'users',
        loadComponent: () => import('./pages').then((m) => m.AdminUsersPage),
        canActivate: [RoleGuard],
        data: { roles: ['admin', 'editor'] },
        title: 'Admin — Users',
      },
      { path: 'settings', loadComponent: () => import('./pages').then((m) => m.AdminSettingsPage), title: 'Admin — Settings' },
      { path: 'activity', loadComponent: () => import('./pages').then((m) => m.AdminActivityPage), title: 'Admin — Activity log' },
      { path: 'profile', loadComponent: () => import('./pages').then((m) => m.AdminProfilePage), title: 'Admin — Profile' },
    ],
  },
];
