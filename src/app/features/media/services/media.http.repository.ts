import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { MediaItem } from '@features/media/models';
import { MediaRepository } from './media.repository';

/** HTTP implementation against the endpoints documented in `.ai/API_CONTRACT.md`. */
@Injectable()
export class MediaHttpRepository extends HttpCollectionRepository<MediaItem> implements MediaRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'media');
  }

  getMedia(): Observable<MediaItem[]> {
    return this.getAll();
  }

  getMediaItem(id: string): Observable<MediaItem> {
    return this.getById(id);
  }

  uploadMedia(item: MediaItem): Observable<MediaItem> {
    return this.http.post<MediaItem>(this.baseUrl, item); // TODO: multipart upload
  }

  upload(file: File): Observable<MediaItem> {
    const formData = new FormData();
    formData.set('file', file, file.name);
    return this.http.post<MediaItem>(this.endpoints.media.upload, formData); // multipart/form-data
  }

  updateMedia(item: MediaItem): Observable<MediaItem> {
    return this.update(item);
  }

  deleteMedia(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
