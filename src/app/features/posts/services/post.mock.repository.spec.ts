import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Post } from '@features/posts/models';
import { PostMockRepository } from './post.mock.repository';

const post = (id: string, published: boolean): Post => ({
  id,
  title: `Post ${id}`,
  slug: `post-${id}`,
  excerpt: 'Excerpt',
  description: 'Description',
  featured_image: null,
  category_id: 'cat-01',
  tag_ids: ['tag-01'],
  author_id: 'user-01',
  is_published: published,
  status: published ? 'published' : 'draft',
  published_at: published ? '2025-01-01T09:00:00.000Z' : null,
  created_at: '2025-01-01T09:00:00.000Z',
  updated_at: '2025-01-01T09:00:00.000Z',
  reading_time: 5,
  views: 10,
});

describe('PostMockRepository', () => {
  let repository: PostMockRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PostMockRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(PostMockRepository);
    http.expectOne('assets/mock/posts.json').flush([post('a', true), post('b', false)]);
  });

  afterEach(() => http.verify());

  it('returns only published posts to the client', fakeAsync(() => {
    let result: Post[] = [];
    repository.getPublishedPosts().subscribe((posts) => (result = posts));
    tick(200);
    expect(result.length).toBe(1);
    expect(result[0]?.id).toBe('a');
  }));

  it('looks up a post by id', fakeAsync(() => {
    let result: Post | undefined;
    repository.getPost('b').subscribe((found) => (result = found));
    tick(200);
    expect(result?.id).toBe('b');
  }));
});
