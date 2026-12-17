import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute } from '@angular/router';
import {
  EmptyStateComponent,
  PageHeaderComponent,
  PaginationComponent,
  SearchInputComponent,
} from '@shared/components';
import { PostListComponent } from '../../components';
import { BlogFacet } from '../../blog.constants';
import { BlogPageService } from '../../services';

/** Client post list with search, sorting and pagination. */
@Component({
  selector: 'app-blog-list-page',
  standalone: true,
  imports: [
    AsyncPipe,
    MatButtonModule,
    EmptyStateComponent,
    PageHeaderComponent,
    PaginationComponent,
    SearchInputComponent,
    PostListComponent,
  ],
  templateUrl: './post-list.page.html',
  styleUrl: './post-list.page.css',
})
export class PostListPage {
  /** Public facade used by the template for page callbacks. */
  readonly pages = inject(BlogPageService);
  private readonly route = inject(ActivatedRoute);
  /** Current filtered page view. */
  readonly page$ = this.pages.page$;

  constructor() {
    const facet = this.route.snapshot.data['facet'] as BlogFacet | undefined;
    const value = this.route.snapshot.paramMap.get(facet ?? '') ?? '';
    if (facet && value) {
      this.pages.setFacet(facet, value);
    } else {
      this.pages.reset();
    }
  }

  /** Applies a search term from the debounced input. */
  onSearch(term: string): void {
    this.pages.setTerm(term);
  }

  /** Applies a sort order. */
  onSort(event: Event): void {
    const sort = (event.target as HTMLSelectElement).value as 'newest' | 'oldest' | 'popular';
    this.pages.setSort(sort);
  }
}
