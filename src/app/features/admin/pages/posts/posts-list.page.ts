import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, map, shareReplay } from 'rxjs';
import { QueryParams } from '@core/api';
import { applyQuery, paginateItems } from '@core/data';
import { NotificationService } from '@core/services';
import {
  ConfirmDialogComponent,
  EmptyStateComponent,
  LoadingSpinnerComponent,
  PageHeaderComponent,
  PaginationComponent,
  SearchInputComponent,
  StatusBadgeComponent,
} from '@shared/components';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { toErrorMessage } from '@shared/utils';
import { Category, selectAllCategories } from '@features/categories';
import {
  Post,
  PostsActions,
  selectAllPosts,
  selectPostsError,
  selectPostsFilters,
  selectPostsLoading,
  selectPostsPagination,
} from '@features/posts';

/** One paginated, filtered view of the posts table. */
interface PostsView {
  categories: Category[];
  rows: Post[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  status: string;
  categoryId: string;
  allCount: number;
  publishedCount: number;
}

/** Admin post list with API-compatible filters, paging and guarded bulk actions. */
@Component({
  selector: 'app-admin-posts-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    EmptyStateComponent,
    ImageFallbackDirective,
    LoadingSpinnerComponent,
    PageHeaderComponent,
    PaginationComponent,
    SearchInputComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './posts-list.page.html',
  styleUrl: './posts-list.page.css',
})
export class AdminPostsPage {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);

  /** Filtered, paginated table view derived from the entity slice. */
  readonly view$ = combineLatest([
    this.store.select(selectAllPosts),
    this.store.select(selectAllCategories),
    this.store.select(selectPostsFilters),
    this.store.select(selectPostsPagination),
  ]).pipe(
    map(([posts, categories, filters, pagination]) =>
      this.buildView(posts, categories, filters, pagination),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** True while a posts request is in flight. */
  readonly loading$ = this.store.select(selectPostsLoading);
  /** Store error message, normalised for display. */
  readonly error$ = this.store.select(selectPostsError);

  /** Ids selected for bulk actions. */
  readonly selected = new Set<string>();
  /** True while a bulk action is being dispatched. */
  busy = false;

  constructor() {
    this.store.dispatch(PostsActions.loadPosts());

    // Drop selections that are no longer visible after filtering or paging.
    this.view$.pipe(takeUntilDestroyed()).subscribe((view) => {
      const visible = new Set(view.rows.map((post) => post.id));
      for (const id of [...this.selected]) {
        if (!visible.has(id)) this.selected.delete(id);
      }
    });

    this.actions$
      .pipe(
        ofType(
          PostsActions.deletePostsFailure,
          PostsActions.updatePostsFailure,
          PostsActions.createPostsFailure,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ error }) => {
        this.busy = false;
        this.notify.error(toErrorMessage(error, 'The action could not be completed'));
      });

    this.actions$
      .pipe(ofType(PostsActions.deletePostsSuccess, PostsActions.updatePostsSuccess), takeUntilDestroyed())
      .subscribe(() => {
        this.busy = false;
      });
  }

  /** Applies a debounced search term through the store filters. */
  onSearch(term: string): void {
    this.store.dispatch(PostsActions.setPostsFilters({ filters: { search: term } }));
    this.resetPage();
  }

  /** Applies a status filter through the store filters. */
  onStatus(status: string): void {
    this.store.dispatch(PostsActions.setPostsFilters({ filters: { status: status || null } }));
    this.resetPage();
  }

  /** Applies a category filter through the store filters. */
  onCategory(categoryId: string): void {
    this.store.dispatch(PostsActions.setPostsFilters({ filters: { categoryId: categoryId || null } }));
    this.resetPage();
  }

  /** Handles the empty-state action for both filtered and empty collections. */
  emptyAction(hasPosts: boolean): void {
    if (hasPosts) {
      this.clearFilters();
      return;
    }
    void this.router.navigate(['/admin/posts/new']);
  }

  /** Clears all filters and returns to the first page. */
  clearFilters(): void {
    this.store.dispatch(
      PostsActions.setPostsFilters({ filters: { search: '', status: null, categoryId: null } }),
    );
    this.resetPage();
  }

  /** Updates paging metadata in the store. */
  onPage(page: number, pageSize: number): void {
    this.store.dispatch(PostsActions.setPostsPage({ page, pageSize, total: pageSize }));
  }

  /** Toggles one row's selection. */
  toggle(id: string, checked: boolean): void {
    if (checked) {
      this.selected.add(id);
    } else {
      this.selected.delete(id);
    }
  }

  /** True when every visible row is selected. */
  allSelected(posts: Post[]): boolean {
    return posts.length > 0 && posts.every((post) => this.selected.has(post.id));
  }

  /** Selects or clears every visible row. */
  toggleAll(posts: Post[], checked: boolean): void {
    for (const post of posts) {
      if (checked) {
        this.selected.add(post.id);
      } else {
        this.selected.delete(post.id);
      }
    }
  }

  /** Resolves a category name for the table cell. */
  categoryName(categories: Category[], post: Post): string {
    return categories.find((category) => category.id === post.category_id)?.name ?? 'Uncategorised';
  }

  /** Confirms and publishes all selected visible posts. */
  bulkPublish(view: PostsView): void {
    const targets = this.visibleTargets(view);
    if (!targets.length || this.busy) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Publish selected posts',
        message: `Publish ${targets.length} selected post(s)? They will become visible on the public blog.`,
        confirmLabel: 'Publish',
        tone: 'primary',
        icon: 'publish',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.busy = true;
      const now = new Date().toISOString();
      for (const post of targets) {
        this.store.dispatch(
          PostsActions.updatePosts({
            item: {
              ...post,
              is_published: true,
              status: 'published',
              published_at: post.published_at ?? now,
              updated_at: now,
            },
          }),
        );
      }
      this.notify.success(`${targets.length} post(s) published`);
      this.selected.clear();
    });
  }

  /** Confirms and deletes all selected visible posts. */
  bulkDelete(view: PostsView): void {
    const targets = this.visibleTargets(view);
    if (!targets.length || this.busy) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete selected posts',
        message: `Delete ${targets.length} selected post(s)? This cannot be undone.`,
        detail: 'Related comments will remain until separately moderated.',
        confirmLabel: 'Delete',
        tone: 'danger',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.busy = true;
      for (const post of targets) {
        this.store.dispatch(PostsActions.deletePosts({ id: post.id }));
      }
      this.notify.success(`${targets.length} post(s) deleted`);
      this.selected.clear();
    });
  }

  /** Confirms and publishes or unpublishes one post. */
  togglePublish(post: Post): void {
    if (this.busy) return;
    const publishing = !post.is_published;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: publishing ? 'Publish post' : 'Unpublish post',
        message: publishing
          ? `Publish “${post.title}”? Readers will be able to find it on the blog.`
          : `Unpublish “${post.title}”? It will be removed from the public blog.`,
        confirmLabel: publishing ? 'Publish' : 'Unpublish',
        tone: publishing ? 'primary' : 'warning',
        icon: publishing ? 'publish' : 'unpublished',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.busy = true;
      const now = new Date().toISOString();
      this.store.dispatch(
        PostsActions.updatePosts({
          item: {
            ...post,
            is_published: publishing,
            status: publishing ? 'published' : 'draft',
            published_at: publishing ? (post.published_at ?? now) : null,
            updated_at: now,
          },
        }),
      );
      this.notify.success(publishing ? 'Post published' : 'Post unpublished');
    });
  }

  /** Confirms and deletes one post. */
  confirmDelete(post: Post): void {
    if (this.busy) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete post',
        message: `Delete “${post.title}”? This cannot be undone.`,
        confirmLabel: 'Delete',
        tone: 'danger',
      },
    });
    ref.afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) return;
      this.busy = true;
      this.store.dispatch(PostsActions.deletePosts({ id: post.id }));
      this.notify.success('Post deleted');
      this.selected.delete(post.id);
    });
  }

  private visibleTargets(view: PostsView): Post[] {
    return view.rows.filter((post) => this.selected.has(post.id));
  }

  private resetPage(): void {
    this.store.dispatch(PostsActions.setPostsPage({ page: 1, pageSize: 9, total: 0 }));
  }

  private buildView(
    posts: Post[],
    categories: Category[],
    filters: { search: string; status: string | null; categoryId: string | null },
    pagination: { page: number; pageSize: number },
  ): PostsView {
    const params: QueryParams = {
      search: filters.search,
      status: filters.status ?? undefined,
      category_id: filters.categoryId ?? undefined,
      sort: 'created_at',
      order: 'desc',
      page: pagination.page,
      per_page: pagination.pageSize,
    };
    const result = paginateItems(applyQuery(posts, params), params);
    return {
      categories,
      rows: result.data,
      total: result.meta.total,
      page: result.meta.current_page,
      pageSize: result.meta.per_page,
      search: filters.search,
      status: filters.status ?? '',
      categoryId: filters.categoryId ?? '',
      allCount: posts.length,
      publishedCount: posts.filter((post) => post.is_published || post.status === 'published').length,
    };
  }
}
