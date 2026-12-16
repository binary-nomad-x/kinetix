import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Post } from '@features/posts/models';
import { PostRepository } from './post.repository';

/** Reads seeded posts JSON and keeps CRUD changes in memory. */
@Injectable()
export class PostMockRepository extends MockCollectionRepository<Post> implements PostRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'posts');
  }

  getPosts(): Observable<Post[]> {
    return this.getAll();
  }

  getPublishedPosts(): Observable<Post[]> {
    return this.filter((post) => post.is_published && post.status === 'published');
  }

  getPost(id: string): Observable<Post | undefined> {
    return this.getById(id);
  }

  getPostBySlug(slug: string): Observable<Post | undefined> {
    return this.findOne((post) => post.slug === slug);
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
}
