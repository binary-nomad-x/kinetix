import { Observable } from 'rxjs';
import { MediaItem } from '@features/media/models';

/** Data access contract for the media library. */
export abstract class MediaRepository {
  /** All media items. */
  abstract getMedia(): Observable<MediaItem[]>;
  /** One item by id. */
  abstract getMediaItem(id: string): Observable<MediaItem | undefined>;
  /** Simulated upload that adds an item. */
  abstract uploadMedia(item: MediaItem): Observable<MediaItem>;
  /** Uploads a real file (mock: data URL; HTTP: multipart). */
  abstract upload(file: File): Observable<MediaItem>;
  /** Updates metadata such as alt text. */
  abstract updateMedia(item: MediaItem): Observable<MediaItem>;
  /** Deletes an item by id. */
  abstract deleteMedia(id: string): Observable<boolean>;
}
