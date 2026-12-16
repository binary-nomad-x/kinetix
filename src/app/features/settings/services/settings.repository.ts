import { Observable } from 'rxjs';
import { SiteSettings } from '@features/settings/models';

/** Data access contract for site settings. */
export abstract class SettingsRepository {
  /** Current site settings. */
  abstract getSettings(): Observable<SiteSettings>;
  /** Persists updated settings. */
  abstract updateSettings(settings: SiteSettings): Observable<SiteSettings>;
}
