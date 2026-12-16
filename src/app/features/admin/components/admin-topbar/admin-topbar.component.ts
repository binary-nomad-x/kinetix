import { AsyncPipe } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Store } from '@ngrx/store';
import { AuthService } from '@core/services';
import { selectCurrentUser } from '@features/auth';

/** Admin toolbar with sidebar toggle, current user and logout. */
@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [AsyncPipe, MatButtonModule, MatIconModule, MatToolbarModule],
  template: `
    <mat-toolbar class="admin-toolbar">
      <button mat-icon-button (click)="toggle.emit()" aria-label="Toggle sidebar">
        <mat-icon>menu</mat-icon>
      </button>
      <span class="spacer"></span>
      @if (user$ | async; as user) {
        <span class="user">{{ user.name }} · {{ user.role }}</span>
        <button mat-icon-button (click)="logout()" aria-label="Log out">
          <mat-icon>logout</mat-icon>
        </button>
      }
    </mat-toolbar>
  `,
  styles: [
    `
      .admin-toolbar { display: flex; align-items: center; gap: .5rem; }
      .spacer { flex: 1; }
      .user { color: #6b7280; font-size: .85rem; margin-right: .5rem; }
    `,
  ],
})
export class AdminTopbarComponent {
  private readonly auth = inject(AuthService);
  private readonly store = inject(Store);
  /** Output channel for the sidebar toggle button. */
  @Output() readonly toggle = new EventEmitter<void>();
  /** Authenticated user shown in the toolbar. */
  readonly user$ = this.store.select(selectCurrentUser);

  /** Delegates sign-out to the auth service (redirects to login). */
  logout(): void {
    this.auth.logout();
  }
}
