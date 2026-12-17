import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { EmptyStateComponent, LoadingSpinnerComponent } from '@shared/components';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { SettingsActions } from '@features/settings';
import { NewsletterFormComponent, PostCardComponent, PostListComponent, PostMetaComponent } from '../../components';
import { BlogPostView } from '../../models';
import { BlogDataService } from '../../services';

/** Public home page with a featured story, recent posts and newsletter sign-up. */
@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ImageFallbackDirective,
    NewsletterFormComponent,
    PostCardComponent,
    PostListComponent,
    PostMetaComponent,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
})
export class HomePage {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly data = inject(BlogDataService);
  /** Full published feed, sorted newest first. */
  readonly posts$ = this.data.publishedPosts$;
  /** Hero story selected from the published feed. */
  readonly featured$ = this.data.featuredPost$;
  /** Most-read posts for the trending strip. */
  readonly trending$ = this.data.trendingPosts$;

  /** Returns posts after the featured one for the latest grid. */
  latest(posts: BlogPostView[]): BlogPostView[] {
    return posts.slice(1, 7);
  }

  /** Navigates to the full blog listing. */
  browse(): void {
    void this.router.navigate(['/blog']);
  }

  constructor() {
    this.store.dispatch(SettingsActions.loadSettings());
  }
}
