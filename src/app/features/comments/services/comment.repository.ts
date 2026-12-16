import { Observable } from 'rxjs';
import { Comment, CommentStatus } from '@features/comments/models';

/** Data access contract for the comments domain. */
export abstract class CommentRepository {
  /** All comments. */
  abstract getComments(): Observable<Comment[]>;
  /** Approved comments for one post (public view). */
  abstract getApprovedComments(postId: string): Observable<Comment[]>;
  /** One comment by id. */
  abstract getComment(id: string): Observable<Comment | undefined>;
  /** Creates a comment; new comments start as pending. */
  abstract createComment(comment: Comment): Observable<Comment>;
  /** Updates a comment, including its moderation status. */
  abstract updateComment(comment: Comment): Observable<Comment>;
  /** Sets a comment's moderation status. */
  abstract setStatus(id: string, status: CommentStatus): Observable<Comment | undefined>;
  /** Deletes a comment by id. */
  abstract deleteComment(id: string): Observable<boolean>;
}
