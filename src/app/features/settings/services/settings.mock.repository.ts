import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ApiConfigService } from '@core/services';
import { SiteSettings } from '@features/settings/models';
import { SettingsRepository } from './settings.repository';

/** Fallback used until the seeded settings JSON has loaded. */
export const DEFAULT_SETTINGS: SiteSettings = {
  site_title: 'Kinetix',
  tagline: 'Angular insights, patterns and practical guides.',
  logo_url: '',
  social_links: { twitter: '', facebook: '', instagram: '', youtube: '', linkedin: '', github: '' },
  seo_defaults: { meta_title: 'Kinetix', meta_description: '', og_image: '' },
  posts_per_page: 9,
  comments_enabled: true,
};

/** Reads seeded settings JSON and keeps edits in memory. */
@Injectable()
export class SettingsMockRepository implements SettingsRepository {
  private readonly subject = new BehaviorSubject<SiteSettings>(DEFAULT_SETTINGS);

  constructor(http: HttpClient, config: ApiConfigService) {
    http
      .get<SiteSettings>(`${config.mockAssetPath}/settings.json`)
      .subscribe((settings) => this.subject.next(settings));
  }

  getSettings(): Observable<SiteSettings> {
    return this.subject.asObservable().pipe(delay(150));
  }

  updateSettings(settings: SiteSettings): Observable<SiteSettings> {
    this.subject.next(settings);
    return of(settings).pipe(delay(150));
  }
}
