import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest, map, Observable, of, switchMap } from 'rxjs';
import { Comment } from '@features/comments/models';
import { LoadingSpinnerComponent } from '@shared/components';
import { CommentFormComponent, CommentListComponent, PostMetaComponent, RelatedPostsComponent } from '../../components';
import { BlogDataService, BlogPageService } from '../../services';

/** Published post detail with approved comments and a comment form. */
@Component({
  selector: 'app-post-detail-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    LoadingSpinnerComponent,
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
  /** Post matching the route slug. */
  readonly post$ = this.route.paramMap.pipe(
    switchMap((params) => this.data.postBySlug$(params.get('slug') ?? '')),
  );
  /** Approved comments for the loaded post. */
  readonly comments$: Observable<Comment[]> = this.post$.pipe(
    switchMap((post) => (post ? this.data.approvedComments$(post.id) : of([]))),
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

  /** Queues a new pending comment for the current post. */
  addComment(
    postId: string,
    input: { authorName: string; authorEmail: string; content: string },
  ): void {
    this.data
      .submitComment({
        id: `comment-${Date.now()}`,
        post_id: postId,
        author_name: input.authorName,
        author_email: input.authorEmail,
        content: input.content,
        status: 'pending',
        parent_id: null,
        created_at: new Date().toISOString(),
      })
      .subscribe(() => (this.submitted = true));
  }

  /** Restores the unfiltered list when leaving detail. */
  clearFilters(): void {
    this.pages.setFacet(null, '');
  }
}
