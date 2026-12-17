import { AsyncPipe, DatePipe, DecimalPipe, DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, Observable, of, shareReplay, startWith, switchMap } from 'rxjs';
import { Comment } from '@features/comments/models';
import { LoadingSpinnerComponent, StatusBadgeComponent } from '@shared/components';
import { ImageFallbackDirective } from '@shared/directives/image-fallback.directive';
import { prepareArticleHtml, TocHeading } from '@shared/utils';
import { CommentFormComponent, CommentListComponent, PostMetaComponent, RelatedPostsComponent } from '../../components';
import { BlogPostView } from '../../models';
import { BlogDataService, BlogPageService } from '../../services';

interface PostDetailState {
  loading: boolean;
  post: BlogPostView | undefined;
}

/** Published post detail with approved comments and a comment form. */
@Component({
  selector: 'app-post-detail-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
    ImageFallbackDirective,
    CommentFormComponent,
    CommentListComponent,
    PostMetaComponent,
    RelatedPostsComponent,
  ],
  templateUrl: './post-detail.page.html',
  styleUrl: './post-detail.page.css',
})
export class PostDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(BlogDataService);
  private readonly pages = inject(BlogPageService);
  private readonly document = inject(DOCUMENT);
  /** Post matching the route slug with loading state. */
  readonly state$: Observable<PostDetailState> = this.route.paramMap.pipe(
    switchMap((params) => {
      const slug = params.get('slug') ?? '';
      return this.data.postBySlug$(slug).pipe(
        map((post) => ({ loading: false, post })),
        startWith({ loading: true, post: undefined }),
        catchError(() => of({ loading: false, post: undefined })),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  readonly post$ = this.state$.pipe(map((state) => state.post));
  readonly loading$ = this.state$.pipe(map((state) => state.loading));
  /** Safe rendered article HTML and extracted TOC. */
  readonly article$ = this.post$.pipe(
    map((post) => (post ? prepareArticleHtml(post.description) : { html: '', toc: [] as TocHeading[] })),
  );
  /** Approved comments for the loaded post. */
  readonly comments$: Observable<Comment[]> = this.post$.pipe(
    switchMap((post) => (post ? this.data.approvedComments$(post.id) : of([]))),
    catchError(() => of([])),
  );
  /** Up to three posts in the same category, excluding the current one. */
  readonly related$ = combineLatest([this.post$, this.data.publishedPosts$]).pipe(
    map(([post, posts]) =>
      post
        ? posts
            .filter((item) => item.id !== post.id && item.categorySlug === post.categorySlug)
            .slice(0, 3)
        : [],
    ),
  );
  /** Confirmation after a pending comment is queued. */
  submitted = false;
  submittingComment = false;
  commentError = '';

  /** Queues a new pending comment for the current post. */
  addComment(
    postId: string,
    input: { authorName: string; authorEmail: string; content: string },
  ): void {
    this.submittingComment = true;
    this.commentError = '';
    this.data
      .submitComment({
        id: `comment-${Date.now()}`,
        post_id: postId,
        author_name: input.authorName,
        author_email: input.authorEmail,
        content: input.content.trim(),
        status: 'pending',
        parent_id: null,
        created_at: new Date().toISOString(),
      })
      .subscribe({
        next: () => {
          this.submitted = true;
          this.submittingComment = false;
        },
        error: () => {
          this.commentError = 'Your comment could not be submitted. Please try again.';
          this.submittingComment = false;
        },
      });
  }

  /** Copies the current post URL for sharing. */
  async copyLink(): Promise<void> {
    const url = this.document?.location?.href ?? '';
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be unavailable; the share links still work.
    }
  }

  /** Builds an external share URL. */
  shareUrl(network: 'x' | 'linkedin' | 'facebook', post: BlogPostView): string {
    const url = encodeURIComponent(this.document?.location?.href ?? '');
    const text = encodeURIComponent(post.title);
    if (network === 'x') return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    if (network === 'linkedin') return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  }

  /** Restores the unfiltered list when leaving detail. */
  clearFilters(): void {
    this.pages.setFacet(null, '');
  }
}
