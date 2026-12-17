import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { BlogFacet } from '../blog.constants';
import { BlogPostView, BlogSort } from '../models';
import { BlogDataService } from './blog-data.service';

/** Client-side paging, sorting and faceting over published posts. */
@Injectable({ providedIn: 'root' })
export class BlogPageService {
  private readonly data = inject(BlogDataService);
  private readonly facetState$ = new BehaviorSubject<{ facet: BlogFacet | null; value: string }>({
    facet: null,
    value: '',
  });
  private readonly termState$ = new BehaviorSubject<string>('');
  private readonly sortState$ = new BehaviorSubject<BlogSort>('newest');
  private readonly pageState$ = new BehaviorSubject<number>(1);
  private readonly pageSizeState$ = new BehaviorSubject<number>(9);

  /** Sets the active facet and resets paging. */
  setFacet(facet: BlogFacet | null, value: string): void {
    this.facetState$.next({ facet, value });
    this.pageState$.next(1);
  }

  /** Clears facet + search (used when navigating to /blog). */
  reset(): void {
    this.facetState$.next({ facet: null, value: '' });
    this.termState$.next('');
    this.sortState$.next('newest');
    this.pageState$.next(1);
  }

  /** Sets the free-text query and resets paging. */
  setTerm(term: string): void {
    this.termState$.next(term);
    this.pageState$.next(1);
  }

  /** Sets the sort order. */
  setSort(sort: BlogSort): void {
    this.sortState$.next(sort);
  }

  /** Sets the current page. */
  setPage(page: number): void {
    this.pageState$.next(Math.max(1, page));
  }

  /** Sets the page size and resets paging. */
  setPageSize(size: number): void {
    this.pageSizeState$.next(size);
    this.pageState$.next(1);
  }

  /** Filtered, sorted and paged view of published posts. */
  readonly page$: Observable<{
    posts: BlogPostView[];
    total: number;
    page: number;
    pageSize: number;
  }> = combineLatest([
    this.data.publishedPosts$,
    this.facetState$,
    this.termState$,
    this.sortState$,
    this.pageState$,
    this.pageSizeState$,
  ]).pipe(
    map(([posts, facetState, term, sort, page, pageSize]) => {
      let result = posts;
      const { facet, value } = facetState;
      if (facet && value) {
        result = result.filter((post) => this.matches(post, facet, value));
      }
      const query = term.trim().toLowerCase();
      if (query) {
        result = result.filter((post) =>
          [post.title, post.excerpt, post.description, ...post.tags.map((tag) => tag.name)]
            .join(' ')
            .toLowerCase()
            .includes(query),
        );
      }
      result = [...result].sort((a, b) => {
        if (sort === 'popular') return b.views - a.views;
        const delta = (a.publishedAt ?? '').localeCompare(b.publishedAt ?? '');
        return sort === 'oldest' ? delta : -delta;
      });
      const total = result.length;
      const safePage = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
      const start = (safePage - 1) * pageSize;
      return { posts: result.slice(start, start + pageSize), total, page: safePage, pageSize };
    }),
  );

  private matches(post: BlogPostView, facet: BlogFacet, value: string): boolean {
    switch (facet) {
      case 'category':
        return post.categorySlug === value;
      case 'tag':
        return post.tags.some((tag) => tag.slug === value);
      case 'author':
        return post.authorSlug === value;
      case 'archive':
        return (post.publishedAt ?? '').startsWith(value);
      default:
        return false;
    }
  }
}
