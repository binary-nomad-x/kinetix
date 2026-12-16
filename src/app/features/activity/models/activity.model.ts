/** One recorded action in the admin activity log. */
export interface ActivityEntry {
  id: string;
  user_id: string;
  action: string;
  target: string;
  created_at: string;
}
