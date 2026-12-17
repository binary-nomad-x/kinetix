import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Category } from '@features/categories/models';
import { CategoryRepository } from './category.repository';

/** HTTP implementation against the endpoints documented in `.ai/API_CONTRACT.md`. */
@Injectable()
export class CategoryHttpRepository extends HttpCollectionRepository<Category> implements CategoryRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'categories');
  }

  getCategories(): Observable<Category[]> {
    return this.getAll();
  }

  getCategory(id: string): Observable<Category> {
    return this.getById(id);
  }

  getCategoryBySlug(slug: string): Observable<Category> {
    return this.http.get<Category>(this.endpoints.categories.bySlug(slug));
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
