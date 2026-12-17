import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API } from '@core/api';
import { ApiConfigService } from '@core/services';
import { Observable } from 'rxjs';

/** Result returned by the newsletter subscribe endpoint. */
export interface NewsletterSubscription {
  id: string;
  email: string;
  status: string;
  subscribed_at: string;
}

/** Data access contract for newsletter subscriptions. */
export abstract class NewsletterRepository {
  /** Subscribes an email address through the configured API. */
  abstract subscribe(email: string): Observable<NewsletterSubscription>;
}

/** HTTP implementation, served by the mock interceptor when mock mode is on. */
@Injectable()
export class NewsletterHttpRepository implements NewsletterRepository {
  constructor(private readonly http: HttpClient, private readonly config: ApiConfigService) {}

  subscribe(email: string): Observable<NewsletterSubscription> {
    return this.http.post<NewsletterSubscription>(`${this.config.apiUrl}${API.newsletter.subscribe}`, {
      email,
    });
  }
}
