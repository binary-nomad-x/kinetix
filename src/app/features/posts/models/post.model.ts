/** Publication lifecycle of a post. */
export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived';

/** Blog post entity owned by the posts domain. */
export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  featured_image: string | null;
  category_id: string;
  tag_ids: string[];
  author_id: string;
  is_published: boolean;
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  reading_time: number;
  views: number;
  meta_title?: string;
  meta_description?: string;
  og_image?: string;
}

/** Wire representation of a post (same shape as the domain model). */
export type PostDto = Post;

/** Payload used to create a post; server-managed fields are omitted. */
export type CreatePostRequest = Omit<
  Post,
  'id' | 'created_at' | 'updated_at' | 'views' | 'published_at'
>;

/** Payload used to update a post; partial to support PATCH-style edits. */
export type UpdatePostRequest = Partial<CreatePostRequest>;

/** Normalised error message used by the posts store. */
export type PostError = string;
