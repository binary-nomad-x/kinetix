import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, delay, filter, map } from 'rxjs/operators';
import { ApiConfigService } from '@core/services';

/**
 * Base for mock repositories backed by a seeded JSON array with in-memory CRUD.
 * The collection only emits once the seed file has loaded, preventing pages
 * from flashing an empty state during the initial fetch.
 */
export abstract class MockCollectionRepository<T extends { id: string }> {
  protected readonly subject = new BehaviorSubject<T[] | null>(null);
  private readonly latency = 150;

  protected constructor(http: HttpClient, config: ApiConfigService, resource: string) {
    http
      .get<T[]>(`${config.mockAssetPath}/${resource}.json`)
      .pipe(catchError(() => of([] as T[])))
      .subscribe((items) => {
        if (this.subject.value === null) this.subject.next(items);
      });
  }

  /** Current in-memory snapshot (empty until loaded). */
  protected get snapshot(): T[] {
    return this.subject.value ?? [];
  }

  /** All records with a small simulated network delay once loaded. */
  protected getAll(): Observable<T[]> {
    return this.subject.asObservable().pipe(
      filter((items): items is T[] => items !== null),
      delay(this.latency),
    );
  }

  /** One record by id. */
  protected getById(id: string): Observable<T | undefined> {
    return this.getAll().pipe(map((items) => items.find((item) => item.id === id)));
  }

  /** First record matching a predicate. */
  protected findOne(predicate: (item: T) => boolean): Observable<T | undefined> {
    return this.getAll().pipe(map((items) => items.find(predicate)));
  }

  /** All records matching a predicate. */
  protected filter(predicate: (item: T) => boolean): Observable<T[]> {
    return this.getAll().pipe(map((items) => items.filter(predicate)));
  }

  /** Inserts a record into the in-memory collection. */
  protected create(item: T): Observable<T> {
    this.subject.next([...this.snapshot, item]);
    return of(item).pipe(delay(this.latency));
  }

  /** Replaces a record with the same id. */
  protected update(item: T): Observable<T> {
    this.subject.next(this.snapshot.map((current) => (current.id === item.id ? item : current)));
    return of(item).pipe(delay(this.latency));
  }

  /** Removes a record by id; emits whether anything was removed. */
  protected remove(id: string): Observable<boolean> {
    const before = this.snapshot.length;
    this.subject.next(this.snapshot.filter((item) => item.id !== id));
    return of(this.snapshot.length < before).pipe(delay(this.latency));
  }
}
