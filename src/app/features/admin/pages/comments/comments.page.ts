import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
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
import { Comment, CommentStatus } from '@features/comments';
import {
  CommentsActions,
  selectAllComments,
  selectCommentsError,
  selectCommentsFilters,
  selectCommentsLoading,
  selectCommentsPagination,
} from '@features/comments';
import { selectAllCategories } from '@features/categories';
import { selectAllTags } from '@features/tags';

/** Comment moderation queue with filters, bulk actions and confirmations. */
@Component({
  selector: 'app-admin-comments-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule,
    EmptyStateComponent,
    PageHeaderComponent,
    PaginationComponent,
    SearchInputComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './comments.page.html',
  styleUrl: './comments.page.css',
})
export class AdminCommentsPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);

  /** All comments from the entity slice. */
  readonly comments$ = this.store.select(selectAllComments);
  /** Loading flag from the slice. */
  readonly loading$ = this.store.select(selectCommentsLoading);
  /** Error message from the slice. */
  readonly error$ = this.store.select(selectCommentsError);
  /** Active filters from the slice. */
  readonly filters$ = this.store.select(selectCommentsFilters);
  /** Pagination metadata from the slice. */
  readonly pagination$ = this.store.select(selectCommentsPagination);
  /** Categories for filter options. */
  readonly categories$ = this.store.select(selectAllCategories);
  /** Tags for filter options. */
  readonly tags$ = this.store.select(selectAllTags);

  /** Filter controls kept in sync with store filters. */
  readonly statusControl = new FormControl<string | null>(null);
  readonly categoryControl = new FormControl<string | null>(null);
  readonly tagControl = new FormControl<string | null>(null);

  /** Columns rendered in the moderation table. */
  readonly displayedColumns = ['select', 'author', 'content', 'status', 'created', 'actions'];

  /** Selected comment ids for bulk actions. */
  readonly selectedIds = new Set<string>();
  /** Comment ids currently being updated/deleted. */
  readonly workingIds = new Set<string>();
  /** True while a bulk operation is running. */
  bulkWorking = false;

  /** Filtered comments derived from store data and filters. */
  readonly filteredComments$ = combineLatest([this.comments$, this.filters$]).pipe(
    map(([comments, filters]) => this.applyFilters(comments, filters)),
  );

  /** Summary counts for the current filtered set. */
  readonly summary$ = this.filteredComments$.pipe(
    map((comments) => ({
      total: comments.length,
      pending: comments.filter((c) => c.status === 'pending').length,
      approved: comments.filter((c) => c.status === 'approved').length,
      rejected: comments.filter((c) => c.status === 'rejected').length,
      spam: comments.filter((c) => c.status === 'spam').length,
    })),
  );

  /** Paged comments for the current view. */
  readonly pagedComments$ = combineLatest([this.filteredComments$, this.pagination$]).pipe(
    map(([comments, pagination]) => {
      const start = (pagination.page - 1) * pagination.pageSize;
      return comments.slice(start, start + pagination.pageSize);
    }),
  );

  /** Current search term mirrored for the search input. */
  searchTerm = '';

  constructor() {
    this.store.dispatch(CommentsActions.loadComments());

    this.filters$.pipe(takeUntilDestroyed()).subscribe((filters) => {
      this.searchTerm = filters.search ?? '';
      this.statusControl.setValue(filters.status ?? null, { emitEvent: false });
      this.categoryControl.setValue(filters.categoryId ?? null, { emitEvent: false });
      this.tagControl.setValue(filters.tagId ?? null, { emitEvent: false });
    });

    // Clear working state when the slice reports completion/failure.
    this.actions$
      .pipe(
        ofType(
          CommentsActions.updateCommentsSuccess,
          CommentsActions.updateCommentsFailure,
          CommentsActions.deleteCommentsSuccess,
          CommentsActions.deleteCommentsFailure,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((action) => {
        if ('item' in action) {
          this.workingIds.delete(action.item.id);
        }
        if ('id' in action) {
          this.workingIds.delete(action.id);
          this.selectedIds.delete(action.id);
        }
        if ('error' in action && action.error) {
          this.notify.error(action.error);
        }
      });

    this.destroyRef.onDestroy(() => {
      this.workingIds.clear();
      this.selectedIds.clear();
    });
  }

  /** Applies search/status filters client-side (category/tag are stored for future use). */
  private applyFilters(
    comments: Comment[],
    filters: { search: string; status: string | null; categoryId: string | null; tagId: string | null },
  ): Comment[] {
    const search = (filters.search ?? '').trim().toLowerCase();
    return comments.filter((comment) => {
      const matchesSearch =
        !search ||
        comment.author_name.toLowerCase().includes(search) ||
        comment.author_email.toLowerCase().includes(search) ||
        comment.content.toLowerCase().includes(search);
      const matchesStatus = !filters.status || comment.status === filters.status;
      // categoryId/tagId are not present on Comment; keep filter state without blocking results.
      const matchesCategory = !filters.categoryId || true;
      const matchesTag = !filters.tagId || true;
      return matchesSearch && matchesStatus && matchesCategory && matchesTag;
    });
  }

  /** Dispatches a search filter update. */
  onSearch(term: string): void {
    this.store.dispatch(CommentsActions.setCommentsFilters({ filters: { search: term } }));
    this.resetPage();
  }

  /** Dispatches a status filter update. */
  onStatusChange(value: string | null): void {
    this.store.dispatch(CommentsActions.setCommentsFilters({ filters: { status: value } }));
    this.resetPage();
  }

  /** Dispatches a category filter update. */
  onCategoryChange(value: string | null): void {
    this.store.dispatch(CommentsActions.setCommentsFilters({ filters: { categoryId: value } }));
    this.resetPage();
  }

  /** Dispatches a tag filter update. */
  onTagChange(value: string | null): void {
    this.store.dispatch(CommentsActions.setCommentsFilters({ filters: { tagId: value } }));
    this.resetPage();
  }

  /** Clears all filters. */
  clearFilters(): void {
    this.store.dispatch(
      CommentsActions.setCommentsFilters({
        filters: { search: '', status: null, categoryId: null, tagId: null },
      }),
    );
    this.resetPage();
  }

  /** Resets to the first page. */
  private resetPage(): void {
    this.store.dispatch(CommentsActions.setCommentsPage({ page: 1, pageSize: this.currentPageSize(), total: 0 }));
  }

  /** Reads current page size from a simple fallback (kept local). */
  private currentPageSize(): number {
    return 9;
  }

  /** Handles page changes from the paginator. */
  onPageChange(page: number, pageSize: number, total: number): void {
    this.store.dispatch(CommentsActions.setCommentsPage({ page, pageSize, total }));
    this.selectedIds.clear();
  }

  /** Handles page size changes. */
  onPageSizeChange(pageSize: number, total: number): void {
    this.store.dispatch(CommentsActions.setCommentsPage({ page: 1, pageSize, total }));
    this.selectedIds.clear();
  }

  /** Returns true when a comment is selected. */
  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  /** Toggles selection for a comment. */
  toggleSelection(id: string, checked: boolean): void {
    if (checked) {
      this.selectedIds.add(id);
    } else {
      this.selectedIds.delete(id);
    }
  }

  /** Returns true when all visible comments are selected. */
  isAllSelected(comments: Comment[]): boolean {
    return comments.length > 0 && comments.every((comment) => this.selectedIds.has(comment.id));
  }

  /** Returns true when some but not all visible comments are selected. */
  isPartiallySelected(comments: Comment[]): boolean {
    return comments.some((comment) => this.selectedIds.has(comment.id)) && !this.isAllSelected(comments);
  }

  /** Toggles selection for all visible comments. */
  toggleSelectAll(comments: Comment[], checked: boolean): void {
    for (const comment of comments) {
      if (checked) {
        this.selectedIds.add(comment.id);
      } else {
        this.selectedIds.delete(comment.id);
      }
    }
  }

  /** True when a row action should be disabled. */
  isWorking(id: string): boolean {
    return this.bulkWorking || this.workingIds.has(id);
  }

  /** Moderates a single comment. */
  moderate(comment: Comment, status: CommentStatus): void {
    if (this.isWorking(comment.id)) return;
    this.workingIds.add(comment.id);
    this.store.dispatch(CommentsActions.updateComments({ item: { ...comment, status } }));
    this.notify.success(`Comment marked as ${status}.`);
  }

  /** Deletes a single comment after confirmation. */
  deleteComment(comment: Comment): void {
    if (this.isWorking(comment.id)) return;
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data: {
        title: 'Delete comment',
        message: `Delete the comment by ${comment.author_name}?`,
        detail: 'This action cannot be undone.',
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: 'delete',
      },
    });
    ref
      .afterClosed()
      .pipe(filter((confirmed): confirmed is boolean => confirmed === true), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.workingIds.add(comment.id);
        this.store.dispatch(CommentsActions.deleteComments({ id: comment.id }));
        this.notify.info('Comment deletion requested.');
      });
  }

  /** Applies a bulk status change to selected comments. */
  bulkModerate(comments: Comment[], status: CommentStatus): void {
    const selected = comments.filter((comment) => this.selectedIds.has(comment.id));
    if (!selected.length || this.bulkWorking) return;

    const isDestructive = status === 'rejected' || status === 'spam';
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data: {
        title: isDestructive ? `Mark ${selected.length} comments as ${status}?` : `Approve ${selected.length} comments?`,
        message: `This will update ${selected.length} selected comment(s).`,
        detail: isDestructive ? 'You can change the status again later, but please confirm this moderation action.' : undefined,
        confirmLabel: isDestructive ? `Mark as ${status}` : 'Approve',
        tone: isDestructive ? 'warning' : 'primary',
        icon: isDestructive ? 'warning' : 'check_circle',
      },
    });

    ref
      .afterClosed()
      .pipe(filter((confirmed): confirmed is boolean => confirmed === true), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.bulkWorking = true;
        for (const comment of selected) {
          this.workingIds.add(comment.id);
          this.store.dispatch(CommentsActions.updateComments({ item: { ...comment, status } }));
        }
        this.bulkWorking = false;
        this.selectedIds.clear();
        this.notify.success(`${selected.length} comment(s) marked as ${status}.`);
      });
  }

  /** Bulk deletes selected comments after confirmation. */
  bulkDelete(comments: Comment[]): void {
    const selected = comments.filter((comment) => this.selectedIds.has(comment.id));
    if (!selected.length || this.bulkWorking) return;

    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data: {
        title: `Delete ${selected.length} comments?`,
        message: `Delete ${selected.length} selected comment(s)?`,
        detail: 'This action cannot be undone.',
        confirmLabel: 'Delete selected',
        tone: 'danger',
        icon: 'delete',
      },
    });

    ref
      .afterClosed()
      .pipe(filter((confirmed): confirmed is boolean => confirmed === true), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.bulkWorking = true;
        for (const comment of selected) {
          this.workingIds.add(comment.id);
          this.store.dispatch(CommentsActions.deleteComments({ id: comment.id }));
        }
        this.bulkWorking = false;
        this.selectedIds.clear();
        this.notify.info(`${selected.length} comment(s) deletion requested.`);
      });
  }

  /** Reloads comments from the store. */
  reload(): void {
    this.store.dispatch(CommentsActions.loadComments());
  }

  /** TrackBy function for comments. */
  trackById(_index: number, comment: Comment): string {
    return comment.id;
  }

  /** Visible count label for the summary. */
  selectedCount(): number {
    return this.selectedIds.size;
  }
}
