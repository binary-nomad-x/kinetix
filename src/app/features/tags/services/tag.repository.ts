import { Observable } from 'rxjs';
import { Tag } from '@features/tags/models';

/** Data access contract for the tags domain. */
export abstract class TagRepository {
  /** All tags. */
  abstract getTags(): Observable<Tag[]>;
  /** One tag by id. */
  abstract getTag(id: string): Observable<Tag | undefined>;
  /** One tag by slug. */
  abstract getTagBySlug(slug: string): Observable<Tag | undefined>;
  /** Creates a tag. */
  abstract createTag(tag: Tag): Observable<Tag>;
  /** Updates a tag. */
  abstract updateTag(tag: Tag): Observable<Tag>;
  /** Deletes a tag by id. */
  abstract deleteTag(id: string): Observable<boolean>;
}
