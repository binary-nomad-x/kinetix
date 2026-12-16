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

/** Wire representation of a post returned by the planned REST API. */
export interface PostDto {
  id: number | string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

/** Raw shape of a record in the legacy mock dataset. */
export interface PostMockRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  category: string;
  tags: string[];
  author: { id: string; name: string; email: string; avatar: string };
  featured_image: string;
  read_time_minutes: number;
  views_count: number;
  likes_count: number;
  comments_count: number;
  is_published: boolean;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Normalised error message surfaced by posts effects and state. */
export type PostError = string;
