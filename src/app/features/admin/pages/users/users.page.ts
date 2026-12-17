import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, filter, map } from 'rxjs';
import { NotificationService } from '@core/services';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  EmptyStateComponent,
  PageHeaderComponent,
  PaginationComponent,
  SearchInputComponent,
  StatusBadgeComponent,
} from '@shared/components';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { User, UserStatus } from '@features/users';
import {
  UsersActions,
  selectAllUsers,
  selectUsersError,
  selectUsersFilters,
  selectUsersLoading,
  selectUsersPagination,
} from '@features/users';

/** Admin user directory with search, filters, and status management. */
@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule,
    EmptyStateComponent,
    ImageFallbackDirective,
    PageHeaderComponent,
    PaginationComponent,
    SearchInputComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './users.page.html',
  styleUrl: './users.page.css',
})
export class AdminUsersPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);

  /** Users from the entity slice. */
  readonly users$ = this.store.select(selectAllUsers);
  /** Loading flag. */
  readonly loading$ = this.store.select(selectUsersLoading);
  /** Error message. */
  readonly error$ = this.store.select(selectUsersError);
  /** Current filters. */
  readonly filters$ = this.store.select(selectUsersFilters);
  /** Pagination metadata. */
  readonly pagination$ = this.store.select(selectUsersPagination);

  /** Filter controls. */
  readonly statusControl = new FormControl<string | null>(null);
  readonly roleControl = new FormControl<string | null>(null);

  /** Table columns. */
  readonly displayedColumns = ['name', 'email', 'role', 'status', 'joined', 'actions'];

  /** User ids with an in-flight mutation. */
  readonly workingIds = new Set<string>();

  /** Current search term for the search input. */
  searchTerm = '';

  /** Filtered users derived from store data and filters. */
  readonly filteredUsers$ = combineLatest([this.users$, this.filters$]).pipe(
    map(([users, filters]) => this.applyFilters(users, filters)),
  );

  /** Summary counts for the filtered set. */
  readonly summary$ = this.filteredUsers$.pipe(
    map((users) => ({
      total: users.length,
      active: users.filter((u) => u.status === 'active').length,
      suspended: users.filter((u) => u.status === 'suspended').length,
      admins: users.filter((u) => u.role === 'admin').length,
      editors: users.filter((u) => u.role === 'editor').length,
      authors: users.filter((u) => u.role === 'author').length,
    })),
  );

  /** Paged users for display. */
  readonly pagedUsers$ = combineLatest([this.filteredUsers$, this.pagination$]).pipe(
    map(([users, pagination]) => {
      const start = (pagination.page - 1) * pagination.pageSize;
      return users.slice(start, start + pagination.pageSize);
    }),
  );

  constructor() {
    this.store.dispatch(UsersActions.loadUsers());

    this.filters$.pipe(takeUntilDestroyed()).subscribe((filters) => {
      this.searchTerm = filters.search ?? '';
      this.statusControl.setValue(filters.status ?? null, { emitEvent: false });
      // role is stored in categoryId slot isn't right; but UsersFilters has no role field.
      // We keep role in local control and filter client-side; store filter for status/search.
      this.roleControl.setValue((filters as { role?: string | null }).role ?? null, { emitEvent: false });
    });

    this.actions$
      .pipe(
        ofType(
          UsersActions.updateUsersSuccess,
          UsersActions.updateUsersFailure,
          UsersActions.deleteUsersSuccess,
          UsersActions.deleteUsersFailure,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((action) => {
        if ('item' in action) {
          this.workingIds.delete(action.item.id);
        }
        if ('id' in action) {
          this.workingIds.delete(action.id);
        }
        if ('error' in action && action.error) {
          this.notify.error(action.error);
        }
      });
  }

  /** Applies search/status/role filters client-side. */
  private applyFilters(
    users: User[],
    filters: { search: string; status: string | null; categoryId: string | null; tagId: string | null },
  ): User[] {
    const search = (filters.search ?? '').trim().toLowerCase();
    // We piggyback role on tagId if set via our UI (see onRoleChange) to keep store consistent.
    const role = filters.tagId;
    return users.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.slug.toLowerCase().includes(search);
      const matchesStatus = !filters.status || user.status === filters.status;
      const matchesRole = !role || user.role === role;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }

  /** Updates search filter. */
  onSearch(term: string): void {
    this.store.dispatch(UsersActions.setUsersFilters({ filters: { search: term } }));
    this.resetPage();
  }

  /** Updates status filter. */
  onStatusChange(value: string | null): void {
    this.store.dispatch(UsersActions.setUsersFilters({ filters: { status: value } }));
    this.resetPage();
  }

  /** Updates role filter (stored in tagId slot to avoid changing shared state shape). */
  onRoleChange(value: string | null): void {
    this.store.dispatch(UsersActions.setUsersFilters({ filters: { tagId: value } }));
    this.resetPage();
  }

  /** Clears filters. */
  clearFilters(): void {
    this.store.dispatch(UsersActions.setUsersFilters({ filters: { search: '', status: null, tagId: null, categoryId: null } }));
    this.resetPage();
  }

  /** Resets to first page. */
  private resetPage(): void {
    this.store.dispatch(UsersActions.setUsersPage({ page: 1, pageSize: 9, total: 0 }));
  }

  /** Handles page change. */
  onPageChange(page: number, pageSize: number, total: number): void {
    this.store.dispatch(UsersActions.setUsersPage({ page, pageSize, total }));
  }

  /** Handles page size change. */
  onPageSizeChange(pageSize: number, total: number): void {
    this.store.dispatch(UsersActions.setUsersPage({ page: 1, pageSize, total }));
  }

  /** True when a user row is busy. */
  isWorking(id: string): boolean {
    return this.workingIds.has(id);
  }

  /** Toggles a user's status between active and suspended. */
  toggleStatus(user: User): void {
    if (this.isWorking(user.id)) return;
    const nextStatus: UserStatus = user.status === 'active' ? 'suspended' : 'active';
    const actionLabel = nextStatus === 'suspended' ? 'Suspend' : 'Activate';

    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data: {
        title: `${actionLabel} user`,
        message: `${actionLabel} ${user.name}?`,
        detail:
          nextStatus === 'suspended'
            ? 'The user will be marked as suspended. You can activate them again later.'
            : 'The user will regain active status.',
        confirmLabel: actionLabel,
        tone: nextStatus === 'suspended' ? 'warning' : 'primary',
        icon: nextStatus === 'suspended' ? 'pause_circle' : 'check_circle',
      },
    });

    ref
      .afterClosed()
      .pipe(filter((confirmed): confirmed is boolean => confirmed === true), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.workingIds.add(user.id);
        this.store.dispatch(UsersActions.updateUsers({ item: { ...user, status: nextStatus } }));
        this.notify.success(`${user.name} ${nextStatus === 'suspended' ? 'suspended' : 'activated'}.`);
      });
  }

  /** Deletes a user after confirmation. */
  deleteUser(user: User): void {
    if (this.isWorking(user.id)) return;
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data: {
        title: 'Delete user',
        message: `Delete ${user.name}?`,
        detail: 'This removes the user from the list. This action cannot be undone.',
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: 'delete',
      },
    });

    ref
      .afterClosed()
      .pipe(filter((confirmed): confirmed is boolean => confirmed === true), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.workingIds.add(user.id);
        this.store.dispatch(UsersActions.deleteUsers({ id: user.id }));
        this.notify.info(`Deletion requested for ${user.name}.`);
      });
  }

  /** Reloads users. */
  reload(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  /** TrackBy for users. */
  trackById(_index: number, user: User): string {
    return user.id;
  }

  /** Returns a friendly label for the status toggle. */
  statusActionLabel(user: User): string {
    return user.status === 'active' ? 'Suspend' : 'Activate';
  }

  /** Returns an icon for the status toggle. */
  statusActionIcon(user: User): string {
    return user.status === 'active' ? 'pause_circle' : 'play_circle';
  }
}
