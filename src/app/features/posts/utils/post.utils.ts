import { Post, PostDto, PostMockRecord } from '@features/posts/models';

/** Generates the next numeric id for posts created during the mock phase. */
export function generateNextPostId(posts: Post[]): number {
  const numericIds = posts
    .map((post) => post.id)
    .filter((id): id is number => typeof id === 'number');

  return numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
}

/** Converts an unknown error into a displayable message. */
export function toPostError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Maps a legacy mock record into the in-app Post model. */
export function fromPostMock(mock: PostMockRecord): Post {
  return {
    id: mock.id,
    title: mock.title,
    slug: mock.slug,
    excerpt: mock.excerpt,
    description: mock.description,
    is_published: mock.is_published,
    created_at: new Date(mock.created_at),
    updated_at: new Date(mock.updated_at),
  };
}

/** Maps an API DTO into the in-app Post model. */
export function fromPostDto(dto: PostDto): Post {
  return {
    ...dto,
    created_at: new Date(dto.created_at),
    updated_at: new Date(dto.updated_at),
  };
}
