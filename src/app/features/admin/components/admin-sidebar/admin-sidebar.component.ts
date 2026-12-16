import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Navigation list rendered inside the admin sidenav. */
@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [MatIconModule, MatListModule, RouterLink, RouterLinkActive],
  template: `
    <div class="brand">Kinetix Admin</div>
    <mat-nav-list>
      @for (link of links; track link.path) {
        <a
          mat-list-item
          [routerLink]="link.path"
          routerLinkActive="active-link"
          [routerLinkActiveOptions]="{ exact: link.exact }">
          <mat-icon matListItemIcon>{{ link.icon }}</mat-icon>
          <span matListItemTitle>{{ link.label }}</span>
        </a>
      }
    </mat-nav-list>
  `,
  styles: [
    `
      .brand { padding: 1rem 1.25rem; font-weight: 700; }
      .active-link { background: #e8eaf6; }
    `,
  ],
})
export class AdminSidebarComponent {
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
    { path: '/admin/activity', label: 'Activity log', icon: 'history', exact: false },
    { path: '/admin/profile', label: 'Profile', icon: 'person', exact: false },
  ];
}
