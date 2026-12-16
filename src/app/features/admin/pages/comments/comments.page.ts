import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { EmptyStateComponent, PageHeaderComponent, StatusBadgeComponent } from '@shared/components';
import { Comment, CommentStatus } from '@features/comments';
import { CommentsActions, selectAllComments } from '@features/comments';

/** Comment moderation queue with approve/reject/spam actions. */
@Component({
  selector: 'app-admin-comments-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, MatButtonModule, MatIconModule, EmptyStateComponent, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './comments.page.html',
  styles: [
    `
      .comment { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; margin-bottom: .75rem; }
      .head { display: flex; align-items: center; gap: .75rem; }
      time { color: #6b7280; font-size: .8rem; }
      .actions { display: flex; gap: .5rem; margin-top: .5rem; }
    `,
  ],
})
export class AdminCommentsPage {
  private readonly store = inject(Store);
  private readonly notify = inject(NotificationService);
  /** All comments from the entity slice. */
  readonly comments$ = this.store.select(selectAllComments);

  constructor() {
    this.store.dispatch(CommentsActions.loadComments());
  }

  /** Sets a moderation status through the slice. */
  moderate(comment: Comment, status: CommentStatus): void {
    this.store.dispatch(CommentsActions.updateComments({ item: { ...comment, status } }));
    this.notify.success(`Comment marked ${status}`);
  }
}
