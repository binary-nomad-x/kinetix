import { inject, Injectable } from '@angular/core';
import { combineLatest, map, Observable, shareReplay } from 'rxjs';
import { CategoryRepository } from '@features/categories/services';
import { Comment } from '@features/comments/models';
import { CommentRepository } from '@features/comments/services';
import { PostRepository } from '@features/posts/services';
import { TagRepository } from '@features/tags/services';
import { UserRepository } from '@features/users/services';
import { BlogFacetView, BlogPostView } from '../models';

/** Central read model for the public blog; only published posts are exposed. */
@Injectable({ providedIn: 'root' })
export class BlogDataService {
  private readonly posts = inject(PostRepository);
  private readonly categories = inject(CategoryRepository);
  private readonly tags = inject(TagRepository);
  private readonly users = inject(UserRepository);
  private readonly comments = inject(CommentRepository);

  /** Live view of published posts joined to their taxonomy and author. */
  readonly publishedPosts$: Observable<BlogPostView[]> = combineLatest([
    this.posts.getPublishedPosts(),
    this.categories.getCategories(),
    this.tags.getTags(),
    this.users.getUsers(),
  ]).pipe(
    map(([posts, categories, tags, users]) =>
      posts.map((post): BlogPostView => {
        const category = categories.find((item) => item.id === post.category_id);
        const author = users.find((item) => item.id === post.author_id);
        return {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          description: post.description,
          featuredImage: post.featured_image,
          categoryName: category?.name ?? 'Uncategorised',
          categorySlug: category?.slug ?? '',
          tags: post.tag_ids
            .map((id) => tags.find((tag) => tag.id === id))
            .filter((tag): tag is NonNullable<typeof tag> => tag !== undefined)
            .map((tag) => ({ name: tag.name, slug: tag.slug })),
          authorName: author?.name ?? 'Kinetix team',
          authorSlug: author?.slug ?? '',
          authorAvatar: author?.avatar ?? '',
          publishedAt: post.published_at,
          readingTime:
            post.reading_time > 0
              ? post.reading_time
              : this.estimateReadingTime(post.description),
          views: post.views,
        };
      })
        .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** First published post with an image, used as the homepage hero. */
  readonly featuredPost$: Observable<BlogPostView | undefined> = this.publishedPosts$.pipe(
    map((posts) => posts.find((post) => Boolean(post.featuredImage)) ?? posts[0]),
  );

  /** Most-viewed published posts, used for the homepage trending strip. */
  readonly trendingPosts$: Observable<BlogPostView[]> = this.publishedPosts$.pipe(
    map((posts) => [...posts].sort((a, b) => b.views - a.views).slice(0, 3)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** One published post by slug, or undefined. */
  postBySlug$(slug: string): Observable<BlogPostView | undefined> {
    return this.publishedPosts$.pipe(map((posts) => posts.find((post) => post.slug === slug)));
  }

  /** Category facets derived from published posts. */
  readonly categories$: Observable<BlogFacetView[]> = combineLatest([
    this.publishedPosts$,
    this.categories.getCategories(),
  ]).pipe(
    map(([posts, categories]) =>
      categories
        .map((category) => ({
          label: category.name,
          slug: category.slug,
          description: category.description,
          count: posts.filter((post) => post.categorySlug === category.slug).length,
        }))
        .filter((facet) => facet.count > 0),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** Tag facets derived from published posts. */
  readonly tags$: Observable<BlogFacetView[]> = combineLatest([
    this.publishedPosts$,
    this.tags.getTags(),
  ]).pipe(
    map(([posts, tags]) =>
      tags
        .map((tag) => ({
          label: tag.name,
          slug: tag.slug,
          description: '',
          count: posts.filter((post) => post.tags.some((item) => item.slug === tag.slug)).length,
        }))
        .filter((facet) => facet.count > 0),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** Author facets derived from published posts. */
  readonly authors$: Observable<BlogFacetView[]> = combineLatest([
    this.publishedPosts$,
    this.users.getUsers(),
  ]).pipe(
    map(([posts, users]) =>
      users
        .map((user) => ({
          label: user.name,
          slug: user.slug,
          description: user.bio,
          count: posts.filter((post) => post.authorSlug === user.slug).length,
        }))
        .filter((facet) => facet.count > 0),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** Year-month facets derived from publication dates. */
  readonly archives$: Observable<BlogFacetView[]> = this.publishedPosts$.pipe(
    map((posts) => {
      const counts = new Map<string, number>();
      for (const post of posts) {
        if (!post.publishedAt) continue;
        const month = post.publishedAt.slice(0, 7);
        counts.set(month, (counts.get(month) ?? 0) + 1);
      }
      return [...counts.entries()]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([slug, count]) => ({
          label: this.formatMonth(slug),
          slug,
          description: `${count} published ${count === 1 ? 'post' : 'posts'}`,
          count,
        }));
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  /** Fallback reading time for records without a stored estimate. */
  private estimateReadingTime(description: string): number {
    const words = description
      .replace(/<[^>]*>/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  private formatMonth(yyyyMm: string): string {
    const [year, month] = yyyyMm.split('-').map((value) => Number(value));
    const date = new Date(Date.UTC(year || 1970, (month || 1) - 1, 1));
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  /** Approved comments for a published post. */
  approvedComments$(postId: string): Observable<Comment[]> {
    return this.comments.getApprovedComments(postId);
  }

  /** Submits a pending comment through the repository. */
  submitComment(comment: Comment): Observable<Comment> {
    return this.comments.createComment(comment);
  }
}
