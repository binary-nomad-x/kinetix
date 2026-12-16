import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { MediaItem } from '@features/media/models';
import { MediaRepository } from './media.repository';

/** Reads seeded media JSON and simulates uploads/deletes in memory. */
@Injectable()
export class MediaMockRepository extends MockCollectionRepository<MediaItem> implements MediaRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'media');
  }

  getMedia(): Observable<MediaItem[]> {
    return this.getAll();
  }

  getMediaItem(id: string): Observable<MediaItem | undefined> {
    return this.getById(id);
  }

  uploadMedia(item: MediaItem): Observable<MediaItem> {
    return this.create(item);
  }

  updateMedia(item: MediaItem): Observable<MediaItem> {
    return this.update(item);
  }

  deleteMedia(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
