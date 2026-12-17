import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Comment, CommentStatus } from '@features/comments/models';
import { CommentRepository } from './comment.repository';

/** HTTP implementation against the endpoints documented in `.ai/API_CONTRACT.md`. */
@Injectable()
export class CommentHttpRepository
  extends HttpCollectionRepository<Comment>
  implements CommentRepository
{
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'comments');
  }

  getComments(): Observable<Comment[]> {
    return this.getAll();
  }

  getApprovedComments(postId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.baseUrl}?post_id=${postId}&status=approved`);
  }

  getComment(id: string): Observable<Comment> {
    return this.getById(id);
  }

  createComment(comment: Comment): Observable<Comment> {
    return this.create({ ...comment, status: 'pending' });
  }

  updateComment(comment: Comment): Observable<Comment> {
    return this.update(comment);
  }

  setStatus(id: string, status: CommentStatus): Observable<Comment> {
    return this.http.patch<Comment>(`${this.baseUrl}/${id}/status`, { status });
  }

  deleteComment(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
