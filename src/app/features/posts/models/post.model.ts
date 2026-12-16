/** Blog post entity managed by the posts feature. */
export interface Post {
  id: number | string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  is_published: boolean;
  created_at: Date;
  updated_at: Date;
}

/** Normalised error message surfaced by posts effects and state. */
export type PostError = string;
