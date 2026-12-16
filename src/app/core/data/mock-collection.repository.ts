import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { ApiConfigService } from '@core/services';

/** Base for mock repositories backed by a seeded JSON array with in-memory CRUD. */
export abstract class MockCollectionRepository<T extends { id: string }> {
  protected readonly subject = new BehaviorSubject<T[]>([]);

  protected constructor(http: HttpClient, config: ApiConfigService, resource: string) {
    http
      .get<T[]>(`${config.mockAssetPath}/${resource}.json`)
      .subscribe((items) => this.subject.next(items));
  }

  /** All records with a small simulated network delay. */
  protected getAll(): Observable<T[]> {
    return this.subject.asObservable().pipe(delay(150));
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
    this.subject.next([...this.subject.value, item]);
    return of(item).pipe(delay(150));
  }

  /** Replaces a record with the same id. */
  protected update(item: T): Observable<T> {
    this.subject.next(this.subject.value.map((current) => (current.id === item.id ? item : current)));
    return of(item).pipe(delay(150));
  }

  /** Removes a record by id; emits whether anything was removed. */
  protected remove(id: string): Observable<boolean> {
    const before = this.subject.value.length;
    this.subject.next(this.subject.value.filter((item) => item.id !== id));
    return of(this.subject.value.length < before).pipe(delay(150));
  }
}
