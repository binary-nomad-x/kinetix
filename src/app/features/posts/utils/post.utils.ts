import { Post } from '@features/posts/models';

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
