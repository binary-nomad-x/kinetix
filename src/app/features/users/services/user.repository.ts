import { Observable } from 'rxjs';
import { User } from '@features/users/models';

/** Data access contract for the users domain. */
export abstract class UserRepository {
  /** All users. */
  abstract getUsers(): Observable<User[]>;
  /** One user by id. */
  abstract getUser(id: string): Observable<User | undefined>;
  /** One user by email (mock auth lookup). */
  abstract getUserByEmail(email: string): Observable<User | undefined>;
  /** One user by slug (author archive). */
  abstract getUserBySlug(slug: string): Observable<User | undefined>;
  /** Creates a user. */
  abstract createUser(user: User): Observable<User>;
  /** Updates a user. */
  abstract updateUser(user: User): Observable<User>;
  /** Deletes a user by id. */
  abstract deleteUser(id: string): Observable<boolean>;
}
