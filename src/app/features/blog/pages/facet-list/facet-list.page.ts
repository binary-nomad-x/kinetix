import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageHeaderComponent } from '@shared/components';
import { BlogFacet } from '../../blog.constants';
import { BlogFacetView } from '../../models';
import { PostListComponent } from '../../components';
import { BlogDataService, BlogPageService } from '../../services';

/** Shared list page for category, tag, author and month facets. */
@Component({
  selector: 'app-facet-list-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, MatChipsModule, PageHeaderComponent, PostListComponent],
  templateUrl: './facet-list.page.html',
  styleUrl: './facet-list.page.css',
})
export class FacetListPage {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(BlogDataService);
  private readonly pages = inject(BlogPageService);
  /** Facet handled by the active route. */
  readonly facet = this.route.snapshot.data['facet'] as BlogFacet;
  /** Facet value from the URL. */
  readonly value = this.route.snapshot.paramMap.get('slug') ?? '';
  /** Filtered page view. */
  readonly page$ = this.pages.page$;
  /** Chips for navigating between facets of the same kind. */
  readonly facets$: Observable<BlogFacetView[]> = this.facetsFor(this.facet);

  constructor() {
    this.pages.setFacet(this.facet, this.value);
  }

  /** Builds the route link for a facet chip. */
  linkFor(facetValue: string): string[] {
    const segment: Record<BlogFacet, string> = {
      category: 'category',
      tag: 'tag',
      author: 'author',
      archive: 'archive',
      search: 'search',
    };
    return ['/blog', segment[this.facet], facetValue];
  }

  private facetsFor(facet: BlogFacet): Observable<BlogFacetView[]> {
    if (facet === 'category') return this.data.categories$;
    if (facet === 'tag') return this.data.tags$;
    if (facet === 'author') return this.data.authors$;
    return this.data.archives$;
  }
}
