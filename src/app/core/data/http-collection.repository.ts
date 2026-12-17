import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API, PaginatedResponse, QueryParams } from '@core/api';
import { ApiConfigService } from '@core/services';

/**
 * Base for HTTP repositories. Endpoints follow `API` constants; the resource
 * name doubles as the API path segment (e.g. `posts` → `/posts`).
 * List responses may be either a plain array or a Laravel-style paginated
 * envelope (`{ data, meta }`); both are unwrapped to an array.
 */
export abstract class HttpCollectionRepository<T extends { id: string }> {
  protected constructor(
    protected readonly http: HttpClient,
    protected readonly config: ApiConfigService,
    protected readonly resource: string,
  ) {}

  /** Root URL of this resource, e.g. `…/api/posts`. */
  protected get baseUrl(): string {
    return `${this.config.apiUrl}/${this.resource}`;
  }

  /** Converts query params into `HttpParams`. */
  protected toParams(params: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    }
    return httpParams;
  }

  /** GET /api/<resource> (unwraps an array or paginated envelope). */
  protected getAll(params: QueryParams = {}): Observable<T[]> {
    const options = Object.keys(params).length ? { params: this.toParams(params) } : {};
    return this.http
      .get<T[] | PaginatedResponse<T>>(this.baseUrl, options)
      .pipe(map((response) => (Array.isArray(response) ? response : response.data)));
  }

  /** GET /api/<resource>?page=…&per_page=… (paginated envelope). */
  protected list(params: QueryParams): Observable<PaginatedResponse<T>> {
    return this.http.get<PaginatedResponse<T>>(this.baseUrl, { params: this.toParams(params) });
  }

  /** GET /api/<resource>/:id */
  protected getById(id: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${id}`);
  }

  /** POST /api/<resource> */
  protected create(item: T): Observable<T> {
    return this.http.post<T>(this.baseUrl, item);
  }

  /** PUT /api/<resource>/:id */
  protected update(item: T): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}/${item.id}`, item);
  }

  /** DELETE /api/<resource>/:id */
  protected remove(id: string): Observable<boolean> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(map(() => true));
  }

  /** POST action endpoint, e.g. publish/unpublish/approve. */
  protected postAction(id: string, action: string, payload: unknown = {}): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${id}/${action}`, payload);
  }

  /** Exposes the matching `API` segment for feature-specific endpoints. */
  protected get apiSegment(): string {
    return this.resource;
  }

  // Reference keeps `API` linked for feature repositories needing named endpoints.
  protected get endpoints(): typeof API {
    return API;
  }
}
