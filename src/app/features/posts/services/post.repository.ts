import { Observable } from 'rxjs';
import { Post } from '@features/posts/models';

/** Data access contract for the posts domain. */
export abstract class PostRepository {
  /** All posts. */
  abstract getPosts(): Observable<Post[]>;
  /** Only posts visible to public visitors. */
  abstract getPublishedPosts(): Observable<Post[]>;
  /** One post by id. */
  abstract getPost(id: string): Observable<Post | undefined>;
  /** One post by slug. */
  abstract getPostBySlug(slug: string): Observable<Post | undefined>;
  /** Creates a post. */
  abstract createPost(post: Post): Observable<Post>;
  /** Updates a post. */
  abstract updatePost(post: Post): Observable<Post>;
  /** Deletes a post by id. */
  abstract deletePost(id: string): Observable<boolean>;
}
