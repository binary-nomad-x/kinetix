/** Blog category, optionally nested under a parent category. */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parent_id: string | null;
  post_count: number;
  created_at: string;
  updated_at: string;
}
