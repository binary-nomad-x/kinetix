import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, of, tap } from 'rxjs';
import { environment } from '@env/environment';
import { Post, PostDto } from '@features/posts/models';
import { POSTS_API_PATHS } from '../posts.constants';
import { fromPostDto, fromPostMock, generateNextPostId } from '@features/posts/utils';
import { POST_MOCK_DATA } from './post.mock';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly postsSubject = new BehaviorSubject<Post[]>([]);

  /** Stream of all posts in the in-memory collection. */
  readonly posts: Observable<Post[]> = this.postsSubject.asObservable();

  constructor(private readonly http: HttpClient) {
    this.loadPosts().subscribe();
  }

  /** Returns all posts. */
  getPosts(): Observable<Post[]> {
    return this.posts;
  }

  /** Finds a post by id. */
  getPost(id: number | string): Observable<Post | undefined> {
    return this.posts.pipe(
      map((posts) => posts.find((post) => String(post.id) === String(id))),
    );
  }

  /** Creates a post in the in-memory collection. TODO: POST /api/posts. */
  addPost(post: Post): Observable<Post> {
    const currentPosts = this.postsSubject.value;
    const newPost: Post = {
      ...post,
      id: generateNextPostId(currentPosts),
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.postsSubject.next([...currentPosts, newPost]);
    return of(newPost);
  }

  /** Updates a post in the in-memory collection. TODO: PUT /api/posts/:id. */
  updatePost(post: Post): Observable<Post> {
    const currentPosts = this.postsSubject.value;
    const updatedPosts = currentPosts.map((current) =>
      current.id === post.id ? { ...post, updated_at: new Date() } : current,
    );
    this.postsSubject.next(updatedPosts);
    return of(post);
  }

  /** Deletes a post from the in-memory collection. TODO: DELETE /api/posts/:id. */
  deletePost(id: number | string): Observable<boolean> {
    const currentPosts = this.postsSubject.value;
    const updatedPosts = currentPosts.filter((post) => post.id !== id);
    this.postsSubject.next(updatedPosts);
    return of(updatedPosts.length < currentPosts.length);
  }

  private loadPosts(): Observable<Post[]> {
    const source$ = environment.useApi
      ? this.fetchPostsFromApi()
      : of(POST_MOCK_DATA.map(fromPostMock));

    return source$.pipe(tap((posts) => this.postsSubject.next(posts)));
  }

  private fetchPostsFromApi(): Observable<Post[]> {
    return this.http.get<PostDto[]>(POSTS_API_PATHS.collection).pipe(
      map((posts) => posts.map(fromPostDto)),
    );
  }
}
