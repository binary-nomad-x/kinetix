/** Route paths owned by the client blog feature. */
export const BLOG_ROUTE_PATHS = {
  home: '',
  posts: 'blog',
  detail: 'blog/post/:slug',
  category: 'blog/category/:slug',
  tag: 'blog/tag/:slug',
  author: 'blog/author/:slug',
  archive: 'blog/archive',
  search: 'blog/search',
  about: 'about',
  contact: 'contact',
  privacy: 'privacy',
  newsletter: 'newsletter',
} as const;

/** Facet names used by the client list filters. */
export type BlogFacet = 'category' | 'tag' | 'author' | 'archive' | 'search';

/** Maps a facet to the post view property it filters. */
export const BLOG_FACETS: Record<BlogFacet, string> = {
  category: 'categoryId',
  tag: 'tagId',
  author: 'authorId',
  archive: 'month',
  search: 'search',
};
