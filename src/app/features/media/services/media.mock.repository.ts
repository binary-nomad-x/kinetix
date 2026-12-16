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

  upload(file: File): Observable<MediaItem> {
    return new Observable<MediaItem>((observer) => {
      const reader = new FileReader();
      reader.onload = () => {
        const item: MediaItem = {
          id: `media-${Date.now()}`,
          url: String(reader.result),
          filename: file.name,
          alt: '',
          size: file.size,
          mime: file.type || 'image/*',
          uploaded_by: 'user-01',
          created_at: new Date().toISOString(),
        };
        this.create(item).subscribe({
          next: (created) => {
            observer.next(created);
            observer.complete();
          },
          error: (error: unknown) => observer.error(error),
        });
      };
      reader.onerror = () => observer.error(reader.error ?? new Error('File read failed'));
      reader.readAsDataURL(file);
    });
  }

  updateMedia(item: MediaItem): Observable<MediaItem> {
    return this.update(item);
  }

  deleteMedia(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
