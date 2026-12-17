import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { combineLatest, map, Observable, shareReplay } from 'rxjs';
import {
  EmptyStateComponent,
  LoadingSpinnerComponent,
  PageHeaderComponent,
  StatCardComponent,
} from '@shared/components';
import { toErrorMessage } from '@shared/utils';
import { CategoriesActions, Category, selectAllCategories, selectCategoriesError, selectCategoriesLoading } from '@features/categories';
import { CommentsActions, Comment, selectAllComments, selectCommentsError, selectCommentsLoading } from '@features/comments';
import { MediaActions, selectAllMedia, selectMediaError, selectMediaLoading } from '@features/media';
import { Post, PostsActions, selectAllPosts, selectPostsError, selectPostsLoading } from '@features/posts';
import { TagsActions, selectAllTags, selectTagsError, selectTagsLoading } from '@features/tags';
import { UsersActions, selectAllUsers, selectUsersError, selectUsersLoading } from '@features/users';

/** Monthly series used by the publishing and engagement charts. */
interface MonthlySeries {
  keys: string[];
  labels: string[];
  published: number[];
  views: number[];
  comments: number[];
}

/** Derived dashboard metrics shown in the stat cards. */
interface DashboardMetrics {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalViews: number;
  totalComments: number;
  pendingComments: number;
  spamComments: number;
  approvalRate: number;
  postsThisMonth: number;
}

/** Everything the dashboard template needs, computed from the entity slices. */
interface DashboardViewModel {
  metrics: DashboardMetrics;
  series: MonthlySeries;
  publishingChart: ChartData<'bar'>;
  engagementChart: ChartData<'line'>;
  categoryChart: ChartData<'doughnut'>;
  moderationChart: ChartData<'doughnut'>;
  hasActivity: boolean;
  hasCategories: boolean;
}

/** Admin overview with headline metrics and charts derived from loaded entities. */
@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [
    AsyncPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    BaseChartDirective,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    PageHeaderComponent,
    StatCardComponent,
  ],
  providers: [provideCharts(withDefaultRegisterables())],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.css',
})
export class AdminDashboardPage {
  private readonly store = inject(Store);

  /** True while any of the dashboard data sets is loading. */
  readonly loading$ = combineLatest([
    this.store.select(selectPostsLoading),
    this.store.select(selectCommentsLoading),
    this.store.select(selectCategoriesLoading),
    this.store.select(selectTagsLoading),
    this.store.select(selectUsersLoading),
    this.store.select(selectMediaLoading),
  ]).pipe(map((flags) => flags.some(Boolean)));

  /** Aggregated error message from the contributing slices. */
  readonly error$ = combineLatest([
    this.store.select(selectPostsError),
    this.store.select(selectCommentsError),
    this.store.select(selectCategoriesError),
    this.store.select(selectTagsError),
    this.store.select(selectUsersError),
    this.store.select(selectMediaError),
  ]).pipe(
    map((errors) => {
      const first = errors.find((error): error is string => Boolean(error));
      return first ? toErrorMessage(first, 'Could not load dashboard data') : '';
    }),
  );

  /** Combined view model built from all loaded entities. */
  readonly vm$: Observable<DashboardViewModel> = combineLatest([
    this.store.select(selectAllPosts),
    this.store.select(selectAllComments),
    this.store.select(selectAllCategories),
    this.store.select(selectAllTags),
    this.store.select(selectAllUsers),
    this.store.select(selectAllMedia),
  ]).pipe(
    map(([posts, comments, categories, tags, users, media]) =>
      this.buildViewModel(posts, comments, categories, tags, users, media),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 350 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        callbacks: { label: (context) => ` ${context.parsed.y} post(s)` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { beginAtZero: true, ticks: { precision: 0, color: '#94a3b8' }, grid: { color: '#eef2f7' } },
    },
  };

  readonly lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 350 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true, color: '#475569' } },
      tooltip: { backgroundColor: '#0f172a', padding: 10 },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { beginAtZero: true, grid: { color: '#eef2f7' }, ticks: { color: '#94a3b8' } },
    },
  };

  readonly doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    animation: { duration: 350 },
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true, color: '#475569' } },
      tooltip: { backgroundColor: '#0f172a', padding: 10 },
    },
  };

  private static readonly COLORS = [
    '#6366f1',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#06b6d4',
    '#8b5cf6',
    '#ec4899',
    '#84cc16',
  ];

  constructor() {
    this.store.dispatch(PostsActions.loadPosts());
    this.store.dispatch(CategoriesActions.loadCategories());
    this.store.dispatch(TagsActions.loadTags());
    this.store.dispatch(CommentsActions.loadComments());
    this.store.dispatch(UsersActions.loadUsers());
    this.store.dispatch(MediaActions.loadMedia());
  }

  private buildViewModel(
    posts: Post[],
    comments: Comment[],
    categories: Category[],
    tags: unknown[],
    users: unknown[],
    media: unknown[],
  ): DashboardViewModel {
    // The last three collections are loaded so their badges stay fresh; the charts
    // derive their counts from posts and comments.
    void tags;
    void users;
    void media;

    const series = this.buildMonthlySeries(posts, comments);
    const publishedPosts = posts.filter((post) => post.is_published || post.status === 'published');
    const approvedComments = comments.filter((comment) => comment.status === 'approved').length;
    const currentMonthKey = series.keys[series.keys.length - 1] ?? '';
    const metrics: DashboardMetrics = {
      totalPosts: posts.length,
      publishedPosts: publishedPosts.length,
      draftPosts: posts.filter((post) => post.status === 'draft').length,
      scheduledPosts: posts.filter((post) => post.status === 'scheduled').length,
      totalViews: posts.reduce((sum, post) => sum + (post.views || 0), 0),
      totalComments: comments.length,
      pendingComments: comments.filter((comment) => comment.status === 'pending').length,
      spamComments: comments.filter((comment) => comment.status === 'spam').length,
      approvalRate: comments.length ? Math.round((approvedComments / comments.length) * 100) : 0,
      postsThisMonth: publishedPosts.filter((post) => (post.published_at ?? '').startsWith(currentMonthKey)).length,
    };

    const categoryCounts = new Map<string, number>();
    for (const post of publishedPosts) {
      categoryCounts.set(post.category_id, (categoryCounts.get(post.category_id) ?? 0) + 1);
    }
    const categoryLabels: string[] = [];
    const categoryValues: number[] = [];
    for (const category of categories) {
      const count = categoryCounts.get(category.id) ?? 0;
      if (!count) continue;
      categoryLabels.push(category.name);
      categoryValues.push(count);
    }
    for (const [id, count] of categoryCounts) {
      if (categories.some((category) => category.id === id)) continue;
      categoryLabels.push('Uncategorised');
      categoryValues.push(count);
    }

    const moderationCounts: Record<string, number> = {
      Approved: approvedComments,
      Pending: metrics.pendingComments,
      Spam: metrics.spamComments,
      Rejected: comments.filter((comment) => comment.status === 'rejected').length,
    };

    return {
      metrics,
      series,
      publishingChart: {
        labels: series.labels,
        datasets: [
          {
            label: 'Published posts',
            data: series.published,
            backgroundColor: '#6366f1',
            hoverBackgroundColor: '#4f46e5',
            borderRadius: 6,
            maxBarThickness: 34,
          },
        ],
      },
      engagementChart: {
        labels: series.labels,
        datasets: [
          {
            label: 'Views',
            data: series.views,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointHoverRadius: 5,
          },
          {
            label: 'Comments',
            data: series.comments,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointHoverRadius: 5,
          },
        ],
      },
      categoryChart: {
        labels: categoryLabels,
        datasets: [
          {
            data: categoryValues,
            backgroundColor: categoryLabels.map((_, index) => AdminDashboardPage.COLORS[index % AdminDashboardPage.COLORS.length]),
            borderWidth: 0,
            hoverOffset: 6,
          },
        ],
      },
      moderationChart: {
        labels: Object.keys(moderationCounts),
        datasets: [
          {
            data: Object.values(moderationCounts),
            backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#94a3b8'],
            borderWidth: 0,
            hoverOffset: 6,
          },
        ],
      },
      hasActivity: series.published.some((value) => value > 0) || series.views.some((value) => value > 0),
      hasCategories: categoryValues.length > 0,
    };
  }

  private buildMonthlySeries(posts: Post[], comments: Comment[]): MonthlySeries {
    const now = new Date();
    const keys: string[] = [];
    const labels: string[] = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - offset, 1));
      keys.push(date.toISOString().slice(0, 7));
      labels.push(date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }));
    }
    const published = new Array<number>(keys.length).fill(0);
    const views = new Array<number>(keys.length).fill(0);
    const commentCounts = new Array<number>(keys.length).fill(0);

    for (const post of posts) {
      if (!post.published_at) continue;
      const index = keys.indexOf(post.published_at.slice(0, 7));
      if (index < 0) continue;
      published[index] += 1;
      views[index] += post.views || 0;
    }
    for (const comment of comments) {
      const index = keys.indexOf(comment.created_at.slice(0, 7));
      if (index >= 0) commentCounts[index] += 1;
    }

    return { keys, labels, published, views, comments: commentCounts };
  }
}
