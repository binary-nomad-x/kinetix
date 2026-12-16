import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Post } from '@features/posts/models';
import { PostRepository } from './post.repository';

/** HTTP implementation. TODO: enable when `/api/posts` exists (see `.ai/API_CONTRACT.md`). */
@Injectable()
export class PostHttpRepository extends HttpCollectionRepository<Post> implements PostRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'posts');
  }

  getPosts(): Observable<Post[]> {
    return this.getAll();
  }

  getPublishedPosts(): Observable<Post[]> {
    return this.getAll(); // TODO: GET /api/posts?is_published=true
  }

  getPost(id: string): Observable<Post> {
    return this.getById(id);
  }

  getPostBySlug(slug: string): Observable<Post> {
    return this.http.get<Post>(`${this.baseUrl}/slug/${slug}`); // TODO: GET /api/posts/slug/:slug
  }

  createPost(post: Post): Observable<Post> {
    return this.create(post);
  }

  updatePost(post: Post): Observable<Post> {
    return this.update(post);
  }

  deletePost(id: string): Observable<boolean> {
    return this.remove(id);
  }

  publishPost(id: string): Observable<Post> {
    return this.postAction(id, 'publish');
  }

  unpublishPost(id: string): Observable<Post> {
    return this.postAction(id, 'unpublish');
  }

  bulkDeletePosts(ids: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/bulk-delete`, { ids });
  }

  bulkPublishPosts(ids: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/bulk-publish`, { ids });
  }
}
