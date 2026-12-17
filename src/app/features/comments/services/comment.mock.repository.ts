import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Comment, CommentStatus } from '@features/comments/models';
import { CommentRepository } from './comment.repository';

/** Reads seeded comments JSON and keeps moderation changes in memory. */
@Injectable()
export class CommentMockRepository
  extends MockCollectionRepository<Comment>
  implements CommentRepository
{
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'comments');
  }

  getComments(): Observable<Comment[]> {
    return this.getAll();
  }

  getApprovedComments(postId: string): Observable<Comment[]> {
    return this.filter(
      (comment) => comment.post_id === postId && comment.status === 'approved',
    );
  }

  getComment(id: string): Observable<Comment | undefined> {
    return this.getById(id);
  }

  createComment(comment: Comment): Observable<Comment> {
    return this.create({ ...comment, status: 'pending' });
  }

  updateComment(comment: Comment): Observable<Comment> {
    return this.update(comment);
  }

  setStatus(id: string, status: CommentStatus): Observable<Comment | undefined> {
    return this.getById(id).pipe(
      map((comment) => {
        if (!comment) return undefined;
        const updated: Comment = { ...comment, status };
        const current = this.subject.value ?? [];
        this.subject.next(current.map((item) => (item.id === id ? updated : item)));
        return updated;
      }),
    );
  }

  deleteComment(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
