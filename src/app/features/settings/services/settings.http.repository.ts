import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConfigService } from '@core/services';
import { SiteSettings } from '@features/settings/models';
import { SettingsRepository } from './settings.repository';

/** HTTP implementation against the endpoints documented in `.ai/API_CONTRACT.md`. */
@Injectable()
export class SettingsHttpRepository implements SettingsRepository {
  private readonly url: string;

  constructor(private readonly http: HttpClient, config: ApiConfigService) {
    this.url = `${config.apiUrl}/settings`;
  }

  getSettings(): Observable<SiteSettings> {
    return this.http.get<SiteSettings>(this.url);
  }

  updateSettings(settings: SiteSettings): Observable<SiteSettings> {
    return this.http.put<SiteSettings>(this.url, settings);
  }
}
