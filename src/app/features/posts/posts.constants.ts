/** Route paths owned by the posts feature. */
export const POSTS_ROUTE_PATHS = {
  list: '',
  detail: 'post/:id',
  create: 'create',
  edit: 'edit/:id',
  multiStepCreate: 'multi-step-create',
  wildcard: '**',
} as const;

/** RouterLink targets used by posts pages. */
export const POSTS_ROUTE_LINKS = {
  list: '/',
  create: `/${POSTS_ROUTE_PATHS.create}`,
  detail: (id: number | string) => ['/post', id],
  edit: (id: number | string) => ['/edit', id],
} as const;

/** REST paths planned for the posts resource. */
export const POSTS_API_PATHS = {
  collection: '/api/posts',
  item: (id: number | string) => `/api/posts/${id}`,
  legacyMockFile: 'assets/posts.json',
} as const;

/** Action type strings for the posts NgRx slice. */
export const POSTS_ACTION_TYPES = {
  loadPosts: '[Posts] Load Posts',
  loadPostsSuccess: '[Posts] Load Posts Success',
  loadPostsFailure: '[Posts] Load Posts Failure',
  addPost: '[Posts] Add Post',
  addPostSuccess: '[Posts] Add Post Success',
  addPostFailure: '[Posts] Add Post Failure',
  updatePost: '[Posts] Update Post',
  updatePostSuccess: '[Posts] Update Post Success',
  updatePostFailure: '[Posts] Update Post Failure',
  deletePost: '[Posts] Delete Post',
  deletePostSuccess: '[Posts] Delete Post Success',
  deletePostFailure: '[Posts] Delete Post Failure',
} as const;

/** State key used to register the posts slice. */
export const POSTS_FEATURE_KEY = 'posts';
