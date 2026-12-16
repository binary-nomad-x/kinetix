import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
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
  imports: [AsyncPipe, DatePipe, RouterLink, MatButtonModule, MatCheckboxModule, MatIconModule, EmptyStateComponent, PageHeaderComponent, SearchInputComponent, StatusBadgeComponent],
  templateUrl: './posts-list.page.html',
  styles: [
    `
      table { width: 100%; border-collapse: collapse; }
      th, td { text-align: left; padding: .6rem .75rem; border-bottom: 1px solid #e5e7eb; }
      th { font-size: .8rem; text-transform: uppercase; color: #6b7280; }
      .toolbar { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; }
      app-search-input { flex: 1; }
      .bulk { margin-bottom: .75rem; display: flex; align-items: center; gap: .75rem; }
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
  /** Ids of posts selected for bulk deletion. */
  selected = new Set<string>();

  /** Toggles one row's selection. */
  toggle(id: string, checked: boolean): void {
    if (checked) {
      this.selected.add(id);
    } else {
      this.selected.delete(id);
    }
  }

  /** True when every visible post is selected. */
  allSelected(posts: Post[]): boolean {
    return posts.length > 0 && posts.every((post) => this.selected.has(post.id));
  }

  /** Selects or clears every visible post. */
  toggleAll(posts: Post[], checked: boolean): void {
    for (const post of posts) {
      if (checked) {
        this.selected.add(post.id);
      } else {
        this.selected.delete(post.id);
      }
    }
  }

  /** Confirms and dispatches deletion of every selected post. */
  bulkDelete(): void {
    if (!this.selected.size) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete selected posts',
        message: `Delete ${this.selected.size} selected post(s)? This cannot be undone in the mock store.`,
        confirmLabel: 'Delete',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      for (const id of this.selected) {
        this.store.dispatch(PostsActions.deletePosts({ id }));
      }
      this.notify.success(`${this.selected.size} post(s) deleted`);
      this.selected.clear();
    });
  }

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
