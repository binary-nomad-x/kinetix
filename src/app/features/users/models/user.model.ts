/** Role assigned to a blog user. */
export type UserRole = 'admin' | 'editor' | 'author';

/** Account status of a blog user. */
export type UserStatus = 'active' | 'suspended';

/** Author or administrator account. */
export interface User {
  id: string;
  name: string;
  email: string;
  slug: string;
  role: UserRole;
  avatar: string;
  bio: string;
  status: UserStatus;
  created_at: string;
}
