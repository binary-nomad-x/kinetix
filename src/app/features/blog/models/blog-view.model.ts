/** Published post prepared for a client card or detail view. */
export interface BlogPostView {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  featuredImage: string | null;
  categoryName: string;
  categorySlug: string;
  tags: { name: string; slug: string }[];
  authorName: string;
  authorSlug: string;
  authorAvatar: string;
  publishedAt: string | null;
  readingTime: number;
  views: number;
}

/** Named facet value shown on archive pages. */
export interface BlogFacetView {
  label: string;
  slug: string;
  description: string;
  count: number;
}

/** Sort choices for published post lists. */
export type BlogSort = 'newest' | 'oldest' | 'popular';
