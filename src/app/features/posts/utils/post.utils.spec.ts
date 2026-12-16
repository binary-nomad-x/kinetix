import { Post } from '@features/posts/models';
import { generateNextPostId, toPostError } from './post.utils';

describe('post.utils', () => {
  const post = (id: number | string): Post => ({
    id,
    title: 'Title',
    slug: 'title',
    excerpt: 'Excerpt',
    description: 'Description',
    is_published: false,
    created_at: new Date(),
    updated_at: new Date(),
  });

  it('generates the next numeric id from numeric posts', () => {
    expect(generateNextPostId([post(1), post(4)])).toBe(5);
  });

  it('starts at 1 when mock posts use string ids', () => {
    expect(generateNextPostId([post('018f2a3b')])).toBe(1);
  });

  it('normalises unknown errors to messages', () => {
    expect(toPostError(new Error('boom'))).toBe('boom');
    expect(toPostError('offline')).toBe('offline');
  });
});
