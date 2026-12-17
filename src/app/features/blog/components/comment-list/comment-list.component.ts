import { DatePipe, UpperCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Comment } from '@features/comments/models';

/** Threaded list of approved reader comments. */
@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [DatePipe, UpperCasePipe],
  templateUrl: './comment-list.component.html',
  styleUrl: './comment-list.component.css',
})
export class CommentListComponent {
  /** Approved comments to display. */
  @Input() comments: Comment[] = [];

  /** Comments that are not replies. */
  get roots(): Comment[] {
    return this.comments.filter((comment) => comment.parent_id === null);
  }

  /** Replies belonging to one parent comment. */
  replies(parentId: string): Comment[] {
    return this.comments.filter((comment) => comment.parent_id === parentId);
  }
}
