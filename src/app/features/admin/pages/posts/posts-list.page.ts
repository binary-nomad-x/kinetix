import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { ConfirmDialogComponent, EmptyStateComponent, PageHeaderComponent, SearchInputComponent, StatusBadgeComponent } from '@shared/components';
import { Post } from '@features/posts';
import { PostsActions, selectAllPosts, selectPostsLoading } from '@features/posts';

/** Admin post list with search and guarded deletion. */
@Component({
  selector: 'app-admin-posts-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, RouterLink, MatButtonModule, MatIconModule, EmptyStateComponent, PageHeaderComponent, SearchInputComponent, StatusBadgeComponent],
  templateUrl: './posts-list.page.html',
  styles: [
    `
      table { width: 100%; border-collapse: collapse; }
      th, td { text-align: left; padding: .6rem .75rem; border-bottom: 1px solid #e5e7eb; }
      th { font-size: .8rem; text-transform: uppercase; color: #6b7280; }
      .toolbar { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; }
      app-search-input { flex: 1; }
    `,
  ],
})
export class AdminPostsPage {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);
  /** All posts from the entity slice. */
  readonly posts$ = this.store.select(selectAllPosts);
  /** Loading flag from the entity slice. */
  readonly loading$ = this.store.select(selectPostsLoading);
  /** Debounced search term. */
  term = '';

  constructor() {
    this.store.dispatch(PostsActions.loadPosts());
  }

  /** Updates the local search term. */
  onSearch(term: string): void {
    this.term = term.toLowerCase();
  }

  /** Row predicate honouring the search term. */
  matches(post: Post): boolean {
    return `${post.title} ${post.slug}`.toLowerCase().includes(this.term);
  }

  /** Opens a confirm dialog and dispatches deletion when accepted. */
  confirmDelete(post: Post): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete post',
        message: `Delete “${post.title}”? This cannot be undone in the mock store.`,
        confirmLabel: 'Delete',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.store.dispatch(PostsActions.deletePosts({ id: post.id }));
      this.notify.success('Post deleted');
    });
  }
}
