import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Tag } from '@features/tags/models';
import { TagRepository } from './tag.repository';

/** HTTP implementation. TODO: enable when `/api/tags` exists. */
@Injectable()
export class TagHttpRepository extends HttpCollectionRepository<Tag> implements TagRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'tags');
  }

  getTags(): Observable<Tag[]> {
    return this.getAll();
  }

  getTag(id: string): Observable<Tag> {
    return this.getById(id);
  }

  getTagBySlug(slug: string): Observable<Tag> {
    return this.http.get<Tag>(`${this.baseUrl}/slug/${slug}`); // TODO: GET /api/tags/slug/:slug
  }

  createTag(tag: Tag): Observable<Tag> {
    return this.create(tag);
  }

  updateTag(tag: Tag): Observable<Tag> {
    return this.update(tag);
  }

  deleteTag(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
