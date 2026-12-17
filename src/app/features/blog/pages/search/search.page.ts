import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EmptyStateComponent, PageHeaderComponent, PaginationComponent, SearchInputComponent } from '@shared/components';
import { PostListComponent } from '../../components';
import { BlogPageService } from '../../services';

/** Full-text search over published post content. */
@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [AsyncPipe, PageHeaderComponent, SearchInputComponent, PaginationComponent, EmptyStateComponent, PostListComponent],
  templateUrl: './search.page.html',
  styleUrl: './search.page.css',
})
export class SearchPage {
  /** Public facade used by template callbacks. */
  readonly pages = inject(BlogPageService);
  private readonly route = inject(ActivatedRoute);
  /** Current paged search results. */
  readonly page$ = this.pages.page$;
  /** Query taken from `?q=`. */
  readonly initialQuery = this.route.snapshot.queryParamMap.get('q') ?? '';

  constructor() {
    this.pages.reset();
    if (this.initialQuery) this.pages.setTerm(this.initialQuery);
  }

  /** Applies a new query to the published list. */
  onSearch(term: string): void {
    this.pages.setTerm(term);
  }
}
