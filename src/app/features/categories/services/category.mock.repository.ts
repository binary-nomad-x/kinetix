import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Category } from '@features/categories/models';
import { CategoryRepository } from './category.repository';

/** Reads seeded categories JSON and keeps CRUD changes in memory. */
@Injectable()
export class CategoryMockRepository extends MockCollectionRepository<Category> implements CategoryRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'categories');
  }

  getCategories(): Observable<Category[]> {
    return this.getAll();
  }

  getCategory(id: string): Observable<Category | undefined> {
    return this.getById(id);
  }

  getCategoryBySlug(slug: string): Observable<Category | undefined> {
    return this.findOne((category) => category.slug === slug);
  }

  createCategory(category: Category): Observable<Category> {
    return this.create(category);
  }

  updateCategory(category: Category): Observable<Category> {
    return this.update(category);
  }

  deleteCategory(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
