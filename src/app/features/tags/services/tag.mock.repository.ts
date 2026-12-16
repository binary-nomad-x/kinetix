import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { Tag } from '@features/tags/models';
import { TagRepository } from './tag.repository';

/** Reads seeded tags JSON and keeps CRUD changes in memory. */
@Injectable()
export class TagMockRepository extends MockCollectionRepository<Tag> implements TagRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'tags');
  }

  getTags(): Observable<Tag[]> {
    return this.getAll();
  }

  getTag(id: string): Observable<Tag | undefined> {
    return this.getById(id);
  }

  getTagBySlug(slug: string): Observable<Tag | undefined> {
    return this.findOne((tag) => tag.slug === slug);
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
