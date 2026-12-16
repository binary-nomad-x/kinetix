/** Moderation lifecycle of a comment. */
export type CommentStatus = 'pending' | 'approved' | 'rejected' | 'spam';

/** Reader comment attached to a post; comments may be threaded. */
export interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  author_email: string;
  content: string;
  status: CommentStatus;
  parent_id: string | null;
  created_at: string;
}
