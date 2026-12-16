import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { EmptyStateComponent, PageHeaderComponent, StatusBadgeComponent } from '@shared/components';
import { UsersActions, selectAllUsers } from '@features/users';

/** Admin user directory. */
@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, EmptyStateComponent, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './users.page.html',
  styles: [
    `
      table { width: 100%; border-collapse: collapse; }
      th, td { text-align: left; padding: .6rem .75rem; border-bottom: 1px solid #e5e7eb; }
      th { font-size: .8rem; text-transform: uppercase; color: #6b7280; }
    `,
  ],
})
export class AdminUsersPage {
  private readonly store = inject(Store);
  /** Users from the entity slice. */
  readonly users$ = this.store.select(selectAllUsers);

  constructor() {
    this.store.dispatch(UsersActions.loadUsers());
  }
}
