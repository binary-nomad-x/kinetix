import { AsyncPipe } from '@angular/common';
import { Component, inject, OnDestroy } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest, map, Observable, Subscription, switchMap } from 'rxjs';
import { PageHeaderComponent, PaginationComponent } from '@shared/components';
import { BlogFacet } from '../../blog.constants';
import { PostListComponent } from '../../components';
import { BlogFacetView } from '../../models';
import { BlogDataService, BlogPageService } from '../../services';

/** Shared list page for category, tag, author and month facets. */
@Component({
  selector: 'app-facet-list-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, MatChipsModule, PageHeaderComponent, PaginationComponent, PostListComponent],
  templateUrl: './facet-list.page.html',
  styleUrl: './facet-list.page.css',
})
export class FacetListPage implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(BlogDataService);
  /** Public facade used by template callbacks. */
  readonly pages = inject(BlogPageService);
  private readonly subscription: Subscription;

  /** Facet handled by the active route. */
  facet: BlogFacet = this.route.snapshot.data['facet'] as BlogFacet;
  /** Facet value from the URL. */
  value = this.route.snapshot.paramMap.get('slug') ?? '';
  /** Filtered page view. */
  readonly page$ = this.pages.page$;
  /** Chips for navigating between facets of the same kind. */
  readonly facets$: Observable<BlogFacetView[]> = this.route.data.pipe(
    switchMap((routeData) => this.facetsFor(routeData['facet'] as BlogFacet)),
  );

  constructor() {
    this.subscription = combineLatest([this.route.data, this.route.paramMap]).subscribe(
      ([data, params]) => {
        this.facet = data['facet'] as BlogFacet;
        this.value = params.get('slug') ?? '';
        this.pages.setFacet(this.facet, this.value);
      },
    );
  }

  /** Human-readable facet label for the page heading. */
  get facetLabel(): string {
    const labels: Record<BlogFacet, string> = {
      category: 'Category',
      tag: 'Tag',
      author: 'Author',
      archive: 'Archive',
      search: 'Search',
    };
    return labels[this.facet] ?? 'Collection';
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

  /** True when a chip points to the currently active facet value. */
  isActive(facetValue: string): boolean {
    return facetValue === this.value;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private facetsFor(facet: BlogFacet): Observable<BlogFacetView[]> {
    if (facet === 'category') return this.data.categories$;
    if (facet === 'tag') return this.data.tags$;
    if (facet === 'author') return this.data.authors$;
    return this.data.archives$;
  }
}
