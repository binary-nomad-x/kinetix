import { Post, PostError } from '@features/posts/models';
import { POSTS_FEATURE_KEY } from '../posts.constants';

/** State shape of the posts slice. */
export interface PostsState {
  posts: Post[];
  error: PostError | null;
}

/** Initial state of the posts slice. */
export const initialPostsState: PostsState = {
  posts: [],
  error: null,
};

/** Key under which the posts slice is registered in the root store. */
export const postsFeatureKey = POSTS_FEATURE_KEY;
