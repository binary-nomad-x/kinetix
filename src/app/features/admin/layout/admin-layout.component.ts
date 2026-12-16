import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthService } from '@core/services';
import { UiActions } from '@features/ui';
import { selectCurrentUser, selectIsAuthenticated } from '@features/auth';
import { selectSidebarOpen } from '@features/ui';

/** Guarded admin shell with a collapsible sidenav and user menu. */
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    AsyncPipe,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  private readonly store = inject(Store);
  private readonly auth = inject(AuthService);
  /** Sidebar visibility from the ui slice. */
  readonly sidebarOpen$ = this.store.select(selectSidebarOpen);
  /** Authenticated user for the toolbar. */
  readonly user$ = this.store.select(selectCurrentUser);
  /** Authentication flag. */
  readonly authenticated$ = this.store.select(selectIsAuthenticated);

  /** Primary admin navigation entries. */
  readonly links = [
    { path: '/admin', label: 'Dashboard', icon: 'dashboard', exact: true },
    { path: '/admin/posts', label: 'Posts', icon: 'article', exact: false },
    { path: '/admin/categories', label: 'Categories', icon: 'category', exact: false },
    { path: '/admin/tags', label: 'Tags', icon: 'label', exact: false },
    { path: '/admin/comments', label: 'Comments', icon: 'comment', exact: false },
    { path: '/admin/media', label: 'Media', icon: 'image', exact: false },
    { path: '/admin/users', label: 'Users', icon: 'people', exact: false },
    { path: '/admin/settings', label: 'Settings', icon: 'settings', exact: false },
    { path: '/admin/profile', label: 'Profile', icon: 'person', exact: false },
  ];

  /** Toggles the sidenav through the ui slice. */
  toggleSidebar(): void {
    this.store.dispatch(UiActions.toggleSidebar());
  }

  /** Signs out via the auth service, which redirects to the login page. */
  logout(): void {
    this.auth.logout();
  }
}
