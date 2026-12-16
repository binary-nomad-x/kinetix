import { Observable } from 'rxjs';
import { Category } from '@features/categories/models';

/** Data access contract for the categories domain. */
export abstract class CategoryRepository {
  /** All categories. */
  abstract getCategories(): Observable<Category[]>;
  /** One category by id. */
  abstract getCategory(id: string): Observable<Category | undefined>;
  /** One category by slug. */
  abstract getCategoryBySlug(slug: string): Observable<Category | undefined>;
  /** Creates a category. */
  abstract createCategory(category: Category): Observable<Category>;
  /** Updates a category. */
  abstract updateCategory(category: Category): Observable<Category>;
  /** Deletes a category by id. */
  abstract deleteCategory(id: string): Observable<boolean>;
}
