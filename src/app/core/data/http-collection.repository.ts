import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiConfigService } from '@core/services';

/** Base for HTTP repositories. TODO: align endpoints with `.ai/API_CONTRACT.md` when the API is live. */
export abstract class HttpCollectionRepository<T extends { id: string }> {
  protected constructor(
    protected readonly http: HttpClient,
    protected readonly config: ApiConfigService,
    protected readonly resource: string,
  ) {}

  /** Root URL of this resource. */
  protected get baseUrl(): string {
    return `${this.config.apiUrl}/${this.resource}`;
  }

  /** GET /api/<resource> */
  protected getAll(): Observable<T[]> {
    return this.http.get<T[]>(this.baseUrl);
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
}
